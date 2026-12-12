import { Injectable } from '@nestjs/common';
import { NotificationType, Prisma } from '@prisma/client';
import { AppException } from '../common/errors/app.exception';
import { ErrorCode } from '../common/errors/error-codes';
import { PrismaService } from '../prisma/prisma.service';
import { VendorNotificationListResponseDto, VendorNotificationUnreadCountDto } from './dto/vendor-notification-response.dto';
import { VendorNotificationQueryDto } from './dto/vendor-notification-query.dto';

type DbClient = PrismaService | Prisma.TransactionClient;

export interface CreateVendorNotificationInput {
  vendorId: string;
  recipientUserId: string;
  type: NotificationType;
  title: string;
  message: string;
  dedupeKey?: string | null;
  relatedEntityType?: string | null;
  relatedEntityId?: string | null;
}

/**
 * NotificationService manages user-specific, vendor-scoped in-app notifications.
 *
 * Security model:
 * - Caller must pass vendorId/recipientUserId from trusted server context (VendorContext/auth), never frontend input.
 * - Read/list/mark-read methods always filter by both vendorId and recipientUserId.
 * - This prevents cross-vendor and cross-user access.
 *
 * Dedupe model:
 * - Optional dedupeKey is unique per (vendorId, recipientUserId, type, dedupeKey).
 * - Retries can safely call create() with same dedupeKey without creating duplicates.
 */
@Injectable()
export class NotificationService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Create a notification for a specific vendor user.
   *
   * Flow:
   * 1. Validate recipient belongs to same vendor with an active vendor role assignment.
   * 2. Insert notification row.
   * 3. If dedupe unique constraint hits, return existing row (idempotent retry-safe behavior).
   */
  async createVendorNotification(input: CreateVendorNotificationInput, db: DbClient = this.prisma) {
    await this.assertRecipientInVendor(input.vendorId, input.recipientUserId, db);
    try {
      return await db.notification.create({
        data: {
          vendorId: input.vendorId,
          recipientUserId: input.recipientUserId,
          type: input.type,
          title: input.title,
          message: input.message,
          dedupeKey: input.dedupeKey ?? null,
          relatedEntityType: input.relatedEntityType ?? null,
          relatedEntityId: input.relatedEntityId ?? null
        }
      });
    } catch (err) {
      // P2002 = unique constraint violation (duplicate dedupe key). Safe to treat as already-created.
      if ((err as { code?: string })?.code === 'P2002' && input.dedupeKey) {
        return db.notification.findFirstOrThrow({
          where: {
            vendorId: input.vendorId,
            recipientUserId: input.recipientUserId,
            type: input.type,
            dedupeKey: input.dedupeKey
          }
        });
      }
      throw err;
    }
  }

  /**
   * Fan out the same notification to all active vendor users (owner + staff) for a vendor.
   * Used for vendor-level events where every active vendor team member should see the update.
   */
  async createForActiveVendorUsers(
    vendorId: string,
    build: (recipientUserId: string) => Omit<CreateVendorNotificationInput, 'vendorId' | 'recipientUserId'>,
    db: DbClient = this.prisma
  ) {
    const recipients = await this.listActiveVendorRecipientUserIds(vendorId, db);
    const results = [] as Array<{ id: string }>;
    for (const recipientUserId of recipients) {
      const created = await this.createVendorNotification({ vendorId, recipientUserId, ...build(recipientUserId) }, db);
      results.push({ id: created.id });
    }
    return results;
  }

  /** List active recipient user IDs for a vendor (ACTIVE vendor role assignment). */
  async listActiveVendorRecipientUserIds(vendorId: string, db: DbClient = this.prisma): Promise<string[]> {
    const rows = await db.userRole.findMany({
      where: { vendorId, status: 'ACTIVE', role: { scope: 'VENDOR', status: 'ACTIVE' } },
      select: { userId: true }
    });
    return [...new Set(rows.map((r) => r.userId))];
  }

  /**
   * List notifications for the authenticated vendor user only.
   * Pagination is capped to prevent large responses.
   */
  async listForUser(vendorId: string, recipientUserId: string, query: VendorNotificationQueryDto): Promise<VendorNotificationListResponseDto> {
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? 20;
    const where: Prisma.NotificationWhereInput = { vendorId, recipientUserId };
    const [total, items] = await this.prisma.$transaction([
      this.prisma.notification.count({ where }),
      this.prisma.notification.findMany({
        where,
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        skip: (page - 1) * pageSize,
        take: pageSize
      })
    ]);
    return {
      items: items.map((n) => ({
        id: n.id,
        vendorId: n.vendorId,
        type: n.type,
        title: n.title,
        message: n.message,
        readAt: n.readAt,
        relatedEntityType: n.relatedEntityType,
        relatedEntityId: n.relatedEntityId,
        createdAt: n.createdAt
      })),
      page,
      pageSize,
      total,
      totalPages: Math.max(1, Math.ceil(total / pageSize))
    };
  }

  /** Count unread notifications for the authenticated vendor user in the current vendor context. */
  async unreadCount(vendorId: string, recipientUserId: string): Promise<VendorNotificationUnreadCountDto> {
    const unreadCount = await this.prisma.notification.count({ where: { vendorId, recipientUserId, readAt: null } });
    return { unreadCount };
  }

  /**
   * Mark one notification as read.
   * Filters by id + vendorId + recipientUserId so a user cannot mark another user's notification.
   */
  async markRead(vendorId: string, recipientUserId: string, notificationId: string): Promise<{ updated: true }> {
    const result = await this.prisma.notification.updateMany({
      where: { id: notificationId, vendorId, recipientUserId, readAt: null },
      data: { readAt: new Date() }
    });
    if (result.count === 0) {
      // Either not found, not owned by this user/vendor, or already read. Check existence safely within same scope.
      const exists = await this.prisma.notification.findFirst({ where: { id: notificationId, vendorId, recipientUserId }, select: { id: true } });
      if (!exists) throw new AppException(404, ErrorCode.NOT_FOUND, 'Notification not found.');
    }
    return { updated: true };
  }

  /** Mark all unread notifications for this user in this vendor as read. */
  async markAllRead(vendorId: string, recipientUserId: string): Promise<{ updated: true; count: number }> {
    const result = await this.prisma.notification.updateMany({
      where: { vendorId, recipientUserId, readAt: null },
      data: { readAt: new Date() }
    });
    return { updated: true, count: result.count };
  }

  /**
   * Safety check: recipient must be an active vendor member for the vendor.
   * Prevents creating notifications for unrelated users.
   */
  private async assertRecipientInVendor(vendorId: string, recipientUserId: string, db: DbClient) {
    const assignment = await db.userRole.findFirst({
      where: { vendorId, userId: recipientUserId, status: 'ACTIVE', role: { scope: 'VENDOR', status: 'ACTIVE' } },
      select: { id: true }
    });
    if (!assignment) {
      throw new AppException(400, ErrorCode.VALIDATION_FAILED, 'Notification recipient is not an active vendor user.');
    }
  }
}
