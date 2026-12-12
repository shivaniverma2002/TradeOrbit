import { Injectable } from '@nestjs/common';
import { RoleScope, VendorStatus } from '@prisma/client';
import { AppException } from '../common/errors/app.exception';
import { ErrorCode } from '../common/errors/error-codes';
import type { AuthPrincipal } from '../auth/interfaces/auth-principal';
import { PrismaService } from '../prisma/prisma.service';
import { VendorCurrentContextDto } from './dto/vendor-current-context.dto';

export interface ActiveVendorContext {
  vendorId: string;
  businessName: string;
  status: VendorStatus;
  approvedAt: Date | null;
  ownerUserId: string;
  isOwner: boolean;
  roleCodes: string[];
  permissions: string[];
}

/**
 * VendorAccessService centralizes "which vendor is this request allowed to act on?" checks.
 *
 * Why this exists:
 * - Vendor endpoints must never trust a vendorId from the client by itself.
 * - We reuse the session identity (`request.auth`) built by existing guards, then confirm
 *   the vendor role assignment is still active, approved, and scoped to the same vendor.
 */
@Injectable()
export class VendorAccessService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Resolve and authorize the current vendor context for an authenticated principal.
   *
   * Input:
   * - principal: authenticated session identity (already validated by SessionAuthGuard/MfaGuard/etc.).
   * - requestedVendorId: optional vendor id from route/query; if omitted, we only allow a single vendor context.
   *
   * Flow (step by step):
   * 1. Reject missing auth principal (defensive; guards should normally prevent this).
   * 2. Choose candidate vendor id: explicit request value, or the only vendor id in session identity.
   * 3. Refuse ambiguous multi-vendor sessions when no explicit vendor id is provided (no guessing).
   * 4. Confirm the candidate vendor id is present in the principal's effective vendorIds.
   * 5. Load ACTIVE, non-expired, vendor-scoped role assignments for this user+vendor from DB.
   * 6. Validate vendor exists and is APPROVED (pending/rejected/suspended vendors are denied).
   * 7. Ensure role assignments really belong to this vendor and role scope is VENDOR.
   * 8. Return a safe summary (no secrets, no customer data).
   *
   * Security notes:
   * - A client-supplied vendorId is accepted only as a selector and still must pass authorization checks.
   * - DB checks are used so revoked/inactive/stale role assignments are not trusted.
   * - Approved vendor status is required before vendor portal access is granted.
   */
  async resolveCurrentVendorContext(principal: AuthPrincipal | undefined, requestedVendorId?: string): Promise<ActiveVendorContext> {
    if (!principal) {
      throw new AppException(401, ErrorCode.AUTH_SESSION_INVALID, 'Authentication is required.');
    }

    // If caller passes a vendorId, treat it as "requested context" and verify it.
    // If not passed, we only auto-select when there is exactly one vendor scope.
    const candidateVendorId = requestedVendorId ?? (principal.vendorIds.length === 1 ? principal.vendorIds[0] : undefined);
    if (!candidateVendorId) {
      // No vendor context at all, or multiple vendor contexts with no explicit selection.
      // We fail closed instead of guessing which vendor the user meant.
      throw new AppException(403, ErrorCode.AUTHZ_FORBIDDEN, 'Vendor context is not available for this account.');
    }

    // Fast fail-closed check using effective identity computed from approved vendor roles.
    if (!principal.vendorIds.includes(candidateVendorId)) {
      throw new AppException(403, ErrorCode.AUTHZ_FORBIDDEN, 'You do not have access to this vendor.');
    }

    const now = new Date();
    const assignments = await this.prisma.userRole.findMany({
      where: {
        userId: principal.userId,
        vendorId: candidateVendorId,
        status: 'ACTIVE',
        role: { status: 'ACTIVE', scope: RoleScope.VENDOR },
        OR: [{ expiresAt: null }, { expiresAt: { gt: now } }]
      },
      select: {
        vendorId: true,
        role: {
          select: {
            code: true,
            scope: true,
            permissions: { select: { permission: { select: { code: true } } } }
          }
        },
        vendor: { select: { id: true, businessName: true, status: true, approvedAt: true, ownerUserId: true } }
      }
    });

    // No active vendor-scoped assignments means role was revoked/inactive/expired (or never existed).
    if (assignments.length === 0) {
      throw new AppException(403, ErrorCode.AUTHZ_FORBIDDEN, 'Vendor access is not active.');
    }

    const first = assignments[0];
    if (!first) {
      throw new AppException(403, ErrorCode.AUTHZ_FORBIDDEN, 'Vendor access is not active.');
    }
    const vendor = first.vendor;
    if (!vendor) {
      throw new AppException(404, ErrorCode.NOT_FOUND, 'Vendor not found.');
    }
    // Vendor approval is mandatory for vendor portal access.
    if (vendor.status !== VendorStatus.APPROVED) {
      throw new AppException(403, ErrorCode.AUTHZ_FORBIDDEN, 'Vendor is not approved for portal access.');
    }

    // Defensive validation: every assignment must be vendor-scoped and point at the same vendor.
    for (const assignment of assignments) {
      if (assignment.role.scope !== RoleScope.VENDOR || assignment.vendorId !== candidateVendorId) {
        throw new AppException(403, ErrorCode.AUTHZ_FORBIDDEN, 'Vendor role scope is invalid.');
      }
    }

    const roleCodes = [...new Set(assignments.map((a) => a.role.code))];
    const permissions = [...new Set(assignments.flatMap((a) => a.role.permissions.map((p) => p.permission.code)))];

    return {
      vendorId: vendor.id,
      businessName: vendor.businessName,
      status: vendor.status,
      approvedAt: vendor.approvedAt,
      ownerUserId: vendor.ownerUserId,
      isOwner: vendor.ownerUserId === principal.userId,
      roleCodes,
      permissions
    };
  }

  /**
   * Return a safe DTO for the current vendor context endpoint.
   * This intentionally excludes secrets and unrelated user/customer fields.
   */
  toCurrentContextDto(context: ActiveVendorContext): VendorCurrentContextDto {
    return {
      vendorId: context.vendorId,
      businessName: context.businessName,
      status: context.status,
      approvedAt: context.approvedAt,
      ownerUserId: context.ownerUserId,
      isOwner: context.isOwner,
      roleCodes: context.roleCodes,
      permissions: context.permissions
    };
  }
}
