import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { IS_PUBLIC_KEY } from '../../common/decorators/auth.decorators';
import { handlerMetadata, requestOf } from '../../common/guards/guard-context';
import { VendorAccessService, ActiveVendorContext } from '../vendor-access.service';

export const VENDOR_CONTEXT_KEY = 'tradeorbit:vendorContext';

export interface RequestWithVendorContext extends ReturnType<typeof requestOf> {
  vendorContext?: ActiveVendorContext;
}

/**
 * VendorContextGuard resolves and validates the active vendor for a request.
 *
 * Why a guard (reusable pattern):
 * - Future vendor controllers can add `@UseGuards(VendorContextGuard)` (or module-level use)
 *   and then read the resolved context via decorator.
 * - It centralizes cross-vendor protection so every endpoint does not hand-roll checks.
 *
 * Security flow:
 * 1. Skip public routes (no vendor context expected).
 * 2. Read authenticated principal from request (set by SessionAuthGuard).
 * 3. Read optional `vendorId` route param / query param as a requested context selector.
 * 4. Delegate to VendorAccessService, which verifies vendor-scoped role + approved vendor + DB state.
 * 5. Attach safe vendor context to request for controller/service use.
 */
@Injectable()
export class VendorContextGuard implements CanActivate {
  constructor(private readonly vendorAccess: VendorAccessService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    if (handlerMetadata<boolean>(context, IS_PUBLIC_KEY)) return true;
    const request = requestOf(context) as RequestWithVendorContext;
    const requestedVendorId = this.readRequestedVendorId(request);
    request.vendorContext = await this.vendorAccess.resolveCurrentVendorContext(request.auth, requestedVendorId);
    return true;
  }

  /**
   * Accept vendorId only as an explicit selector (route param or query).
   * The value is never trusted for authorization; VendorAccessService validates it.
   */
  private readRequestedVendorId(request: { params?: Record<string, unknown>; query?: Record<string, unknown> }): string | undefined {
    const param = request.params?.vendorId;
    if (typeof param === 'string' && param.trim()) return param.trim();
    const query = request.query?.vendorId;
    if (typeof query === 'string' && query.trim()) return query.trim();
    return undefined;
  }
}
