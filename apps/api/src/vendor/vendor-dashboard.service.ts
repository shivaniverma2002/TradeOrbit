import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import type { ActiveVendorContext } from './vendor-access.service';
import { VendorDashboardOverviewResponseDto } from './dto/vendor-dashboard-overview.dto';
import { VendorDashboardProductsResponseDto } from './dto/vendor-dashboard-products.dto';
import { VendorDashboardOrdersResponseDto } from './dto/vendor-dashboard-orders.dto';
import { VendorDashboardActivityQueryDto, VendorDashboardActivityResponseDto } from './dto/vendor-dashboard-activity.dto';

/**
 * VendorDashboardService computes vendor-scoped dashboard metrics.
 *
 * Security rules:
 * - Every query is scoped by the validated vendor context (vendorId from session/DB role checks).
 * - Never trust client-supplied vendorId.
 * - No customer personal data is returned in activity items.
 *
 * Data rules:
 * - Metrics use existing Prisma models only.
 * - If required tables are missing (P2021), return available:false instead of fake zeros.
 * - "Zero" means query ran successfully and count is 0.
 */
@Injectable()
export class VendorDashboardService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Overview combines product + order counts that are supported by current schema.
   *
   * Calculations:
   * - totalProducts: Product.count where vendorId=ctx.vendorId
   * - activeProducts: Product.count where vendorId and status='PUBLISHED'
   * - draftProducts: Product.count where vendorId and status='DRAFT'
   * - totalOrders: Order.count where items.some.product.vendorId=ctx.vendorId
   * - pendingPaymentOrders: same + status='PENDING_PAYMENT'
   * - confirmedOrders: same + status='CONFIRMED'
   * - cancelledOrExpiredOrders: same + status in [CANCELLED, EXPIRED]
   * Revenue/earnings/commissions/settlements are unavailable (no financial ledger records).
   */
  async overview(ctx: ActiveVendorContext): Promise<VendorDashboardOverviewResponseDto> {
    const vendorId = ctx.vendorId;
    const products = await this.safeProductsMetrics(vendorId);
    const orders = await this.safeOrdersMetrics(vendorId);

    return {
      vendorId,
      generatedAt: new Date().toISOString(),
      metrics: [
        { key: 'totalProducts', label: 'Total products', available: products.available, value: products.totalProducts, note: products.note },
        { key: 'activeProducts', label: 'Active (published) products', available: products.available, value: products.activeProducts, note: products.note },
        { key: 'draftProducts', label: 'Draft products', available: products.available, value: products.draftProducts, note: products.note },
        { key: 'outOfStockProducts', label: 'Out of stock products', available: products.available, value: products.outOfStockProducts, note: products.note },
        { key: 'totalOrders', label: 'Orders containing vendor products', available: orders.available, value: orders.totalOrders, note: orders.note },
        { key: 'pendingPaymentOrders', label: 'Pending payment orders', available: orders.available, value: orders.pendingPaymentOrders, note: orders.note },
        { key: 'confirmedOrders', label: 'Confirmed orders', available: orders.available, value: orders.confirmedOrders, note: orders.note },
        { key: 'cancelledOrExpiredOrders', label: 'Cancelled/expired orders', available: orders.available, value: orders.cancelledOrExpiredOrders, note: orders.note },
        { key: 'revenue', label: 'Revenue', available: false, value: null, note: 'Unavailable: no approved vendor revenue/settlement ledger model.' },
        { key: 'commissions', label: 'Commissions', available: false, value: null, note: 'Unavailable: no commission model/calculation configured.' }
      ]
    };
  }

  async products(ctx: ActiveVendorContext): Promise<VendorDashboardProductsResponseDto> {
    const m = await this.safeProductsMetrics(ctx.vendorId);
    return { vendorId: ctx.vendorId, ...m };
  }

  async orders(ctx: ActiveVendorContext): Promise<VendorDashboardOrdersResponseDto> {
    const m = await this.safeOrdersMetrics(ctx.vendorId);
    return { vendorId: ctx.vendorId, ...m };
  }

  /**
   * Recent vendor order activity (paginated).
   *
   * Source: Order rows where at least one item belongs to this vendor.
   * We also load only this vendor's items (items where product.vendorId=ctx.vendorId)
   * to compute vendorItemCount and vendorSubtotalAmount without exposing other vendors' totals.
   */
  async activity(ctx: ActiveVendorContext, query: VendorDashboardActivityQueryDto): Promise<VendorDashboardActivityResponseDto> {
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? 10;
    const where: Prisma.OrderWhereInput = { items: { some: { product: { vendorId: ctx.vendorId } } } };
    try {
      const [total, rows] = await this.prisma.$transaction([
        this.prisma.order.count({ where }),
        this.prisma.order.findMany({
          where,
          orderBy: [{ placedAt: 'desc' }, { id: 'desc' }],
          skip: (page - 1) * pageSize,
          take: pageSize,
          select: {
            id: true,
            orderNumber: true,
            status: true,
            paymentStatus: true,
            currency: true,
            placedAt: true,
            items: {
              where: { product: { vendorId: ctx.vendorId } },
              select: { quantity: true, lineTotal: true }
            }
          }
        })
      ]);

      const items = rows.map((o) => {
        const vendorItemCount = o.items.reduce((sum, i) => sum + i.quantity, 0);
        const vendorSubtotalAmount = o.items.reduce((sum, i) => sum.add(new Prisma.Decimal(i.lineTotal)), new Prisma.Decimal(0)).toFixed(2);
        return {
          orderId: o.id,
          orderNumber: o.orderNumber,
          status: o.status,
          paymentStatus: o.paymentStatus,
          currency: o.currency,
          vendorItemCount,
          vendorSubtotalAmount,
          placedAt: o.placedAt
        };
      });

      return { vendorId: ctx.vendorId, available: true, items, page, pageSize, total, totalPages: Math.max(1, Math.ceil(total / pageSize)) };
    } catch (err) {
      if (this.isMissingRelation(err)) {
        return { vendorId: ctx.vendorId, available: false, note: 'Order storage is unavailable in this environment.', items: [], page, pageSize, total: 0, totalPages: 1 };
      }
      throw err;
    }
  }

  private async safeProductsMetrics(vendorId: string): Promise<Omit<VendorDashboardProductsResponseDto, 'vendorId'>> {
    try {
      const [totalProducts, activeProducts, draftProducts, outOfStockProducts] = await this.prisma.$transaction([
        this.prisma.product.count({ where: { vendorId } }),
        this.prisma.product.count({ where: { vendorId, status: 'PUBLISHED' } }),
        this.prisma.product.count({ where: { vendorId, status: 'DRAFT' } }),
        this.prisma.product.count({ where: { vendorId, OR: [{ status: 'OUT_OF_STOCK' }, { availability: 'OUT_OF_STOCK' }] } })
      ]);
      return { available: true, totalProducts, activeProducts, draftProducts, outOfStockProducts };
    } catch (err) {
      if (this.isMissingRelation(err)) {
        return { available: false, note: 'Product storage is unavailable in this environment.', totalProducts: null, activeProducts: null, draftProducts: null, outOfStockProducts: null };
      }
      throw err;
    }
  }

  private async safeOrdersMetrics(vendorId: string): Promise<Omit<VendorDashboardOrdersResponseDto, 'vendorId'>> {
    const vendorOrderWhere: Prisma.OrderWhereInput = { items: { some: { product: { vendorId } } } };
    try {
      const [totalOrders, pendingPaymentOrders, confirmedOrders, cancelledOrExpiredOrders] = await this.prisma.$transaction([
        this.prisma.order.count({ where: vendorOrderWhere }),
        this.prisma.order.count({ where: { ...vendorOrderWhere, status: 'PENDING_PAYMENT' } }),
        this.prisma.order.count({ where: { ...vendorOrderWhere, status: 'CONFIRMED' } }),
        this.prisma.order.count({ where: { ...vendorOrderWhere, status: { in: ['CANCELLED', 'EXPIRED'] } } })
      ]);
      return { available: true, totalOrders, pendingPaymentOrders, confirmedOrders, cancelledOrExpiredOrders };
    } catch (err) {
      if (this.isMissingRelation(err)) {
        return { available: false, note: 'Order storage is unavailable in this environment.', totalOrders: null, pendingPaymentOrders: null, confirmedOrders: null, cancelledOrExpiredOrders: null };
      }
      throw err;
    }
  }

  private isMissingRelation(err: unknown): boolean {
    const e = err as { code?: string; message?: string };
    return e?.code === 'P2021' || (typeof e?.message === 'string' && e.message.includes('does not exist'));
  }
}
