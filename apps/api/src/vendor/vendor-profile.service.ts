import { Injectable, Logger } from '@nestjs/common';
import { VendorStatus } from '@prisma/client';
import { AuditService } from '../common/services/audit.service';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationService } from '../notifications/notification.service';
import type { AuthPrincipal } from '../auth/interfaces/auth-principal';
import type { ActiveVendorContext } from './vendor-access.service';
import { VendorProfileCompletionDto } from './dto/vendor-profile-completion.dto';
import { VendorProfileDto } from './dto/vendor-profile.dto';
import { UpdateVendorProfileDto } from './dto/update-vendor-profile.dto';

interface VendorProfileRecord {
  id: string;
  ownerUserId: string;
  businessName: string;
  status: VendorStatus;
  approvedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * VendorProfileService handles vendor self-service profile reads/updates.
 *
 * Important design choice:
 * - It does NOT accept a vendorId from the client. The caller must pass a validated
 *   `ActiveVendorContext` resolved by VendorAccessService/VendorContextGuard.
 * - This keeps cross-vendor authorization in one place and prevents IDOR bugs.
 */
@Injectable()
export class VendorProfileService {
  private readonly logger = new Logger(VendorProfileService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly notifications: NotificationService
  ) {}

  /**
   * Return the current vendor's profile.
   *
   * Flow:
   * 1. Use the validated vendor context (already ownership/approval checked).
   * 2. Read the vendor row by that vendorId.
   * 3. Map to a safe DTO (no secrets, no internal auth fields).
   */
  async getProfile(context: ActiveVendorContext): Promise<VendorProfileDto> {
    const vendor = await this.getVendorRecord(context.vendorId);
    return this.toProfileDto(context, vendor);
  }

  /**
   * Update allowed vendor profile fields.
   *
   * Allowed today (schema-backed): `businessName` only.
   * Not allowed: status, approvedAt, ownerUserId, role assignments, verification/admin/KYC fields.
   *
   * Security/consistency flow:
   * 1. Use validated vendor context (vendor ownership/approval already enforced by guard/service).
   * 2. Read current record (for safe audit diff) scoped by validated vendorId.
   * 3. Run DB update + audit write in one transaction so we don't lose audit history for a successful change.
   * 4. Update only explicitly whitelisted fields in Prisma `data` (never pass raw DTO).
   * 5. Return safe DTO.
   */
  async updateProfile(context: ActiveVendorContext, principal: AuthPrincipal, dto: UpdateVendorProfileDto): Promise<VendorProfileDto> {
    const before = await this.getVendorRecord(context.vendorId);

    const result = await this.prisma.$transaction(async (tx) => {
      // Whitelist update fields explicitly. Admin-controlled/KYC fields are never assignable here.
      const next = await tx.vendor.update({
        where: { id: context.vendorId },
        data: {
          businessName: dto.businessName
        },
        select: {
          id: true,
          ownerUserId: true,
          businessName: true,
          status: true,
          approvedAt: true,
          createdAt: true,
          updatedAt: true
        }
      });

      // Audit stores safe metadata only (field names + non-sensitive values). No secrets/KYC docs/tokens.
      const audit = await this.audit.recordWithClient(tx, {
        actorUserId: principal.userId,
        actorRoleCode: context.roleCodes[0],
        action: 'VENDOR_PROFILE_UPDATED',
        targetType: 'VENDOR',
        targetId: next.id,
        outcome: 'SUCCESS',
        metadata: {
          changedFields: this.changedFields(before, next),
          before: { businessName: before.businessName },
          after: { businessName: next.businessName }
        }
      });

      return { next, auditId: audit.id };
    });

    // Post-commit fanout to other active vendor members only (not the actor).
    // Stable dedupe key uses the committed audit log id (real event identifier), not timestamps.
    // Best-effort: profile update + audit are already committed.
    try {
      const recipients = await this.notifications.listActiveVendorRecipientUserIds(context.vendorId);
      for (const recipientUserId of recipients) {
        if (recipientUserId === principal.userId) continue;
        await this.notifications.createVendorNotification({
          vendorId: context.vendorId,
          recipientUserId,
          type: 'VENDOR_PROFILE_UPDATED',
          title: 'Vendor profile updated',
          message: 'Your vendor profile was updated by a team member.',
          dedupeKey: `vendor-profile:${context.vendorId}:${result.auditId}`,
          relatedEntityType: 'VENDOR',
          relatedEntityId: context.vendorId
        });
      }
    } catch (err) {
      this.logger.warn(`Vendor profile notification fanout failed (vendorId=${context.vendorId}, auditId=${result.auditId}).`);
    }
    return this.toProfileDto(context, result.next);
  }

  /**
   * Calculate profile completion from real schema fields only.
   *
   * Why this is conservative:
   * - Vendor model currently has only business identity/status fields.
   * - KYC/bank/tax/storefront-contact fields are not implemented in schema, so we do not
   *   pretend they are required now. We mark them as NOT_IMPLEMENTED in the response.
   */
  async getCompletion(context: ActiveVendorContext): Promise<VendorProfileCompletionDto> {
    const vendor = await this.getVendorRecord(context.vendorId);

    const items: VendorProfileCompletionDto['items'] = [
      {
        key: 'businessName',
        label: 'Business name',
        status: vendor.businessName.trim().length >= 2 ? 'COMPLETE' : 'INCOMPLETE',
        required: true,
        note: 'Required business display name (existing Vendor.businessName field).'
      },
      {
        key: 'vendorApproval',
        label: 'Vendor approval status',
        status: vendor.status === VendorStatus.APPROVED ? 'COMPLETE' : 'INCOMPLETE',
        required: true,
        note: 'Approval is controlled by admin review; vendor cannot self-approve.'
      },
      {
        key: 'storefrontProfile',
        label: 'Storefront profile details (logo/banner/policies/contact)',
        status: 'NOT_IMPLEMENTED',
        required: false,
        note: 'No schema fields/endpoints exist yet for these storefront profile fields.'
      },
      {
        key: 'kycDocuments',
        label: 'KYC/business verification documents',
        status: 'NOT_IMPLEMENTED',
        required: false,
        note: 'KYC model/workflow is not implemented in backend yet.'
      },
      {
        key: 'bankAndTax',
        label: 'Bank/tax verification details',
        status: 'NOT_IMPLEMENTED',
        required: false,
        note: 'Bank/tax model/workflow is not implemented in backend yet.'
      }
    ];

    const requiredItems = items.filter((i) => i.required);
    const completeRequired = requiredItems.filter((i) => i.status === 'COMPLETE').length;
    const completionPercent = requiredItems.length === 0 ? 100 : Math.round((completeRequired / requiredItems.length) * 100);

    return {
      vendorId: vendor.id,
      completionPercent,
      complete: completeRequired === requiredItems.length,
      items,
      summary: 'Completion is calculated only from implemented schema-backed vendor fields. KYC/bank/storefront verification workflows are not implemented yet.'
    };
  }

  /**
   * Reads the vendor row by validated vendorId.
   * This is a small helper so all profile methods use the same safe field selection.
   */
  private async getVendorRecord(vendorId: string): Promise<VendorProfileRecord> {
    return this.prisma.vendor.findUniqueOrThrow({
      where: { id: vendorId },
      select: {
        id: true,
        ownerUserId: true,
        businessName: true,
        status: true,
        approvedAt: true,
        createdAt: true,
        updatedAt: true
      }
    });
  }

  /** Maps DB record + validated context into a safe API DTO. */
  private toProfileDto(context: ActiveVendorContext, vendor: VendorProfileRecord): VendorProfileDto {
    return {
      vendorId: vendor.id,
      businessName: vendor.businessName,
      status: vendor.status,
      approvedAt: vendor.approvedAt,
      ownerUserId: vendor.ownerUserId,
      isOwner: context.isOwner,
      createdAt: vendor.createdAt,
      updatedAt: vendor.updatedAt
    };
  }

  /** Small audit helper listing changed fields (for simple operator debugging). */
  private changedFields(before: VendorProfileRecord, after: VendorProfileRecord): string[] {
    const fields: Array<keyof VendorProfileRecord> = ['businessName'];
    return fields.filter((field) => before[field] !== after[field]);
  }
}
