import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MfaPolicy, RoleScope, User, UserStatus, VendorStatus } from '@prisma/client';
import { AppConfiguration, MfaPolicySetting } from '../config/configuration';
import { PrismaService } from '../prisma/prisma.service';

export interface EffectiveIdentity {
  user: User;
  roleCodes: string[];
  permissions: string[];
  vendorIds: string[];
  privileged: boolean;
  mfaRequired: boolean;
  status: UserStatus;
}

@Injectable()
export class IdentityService {
  private readonly deliveryMfaPolicy: MfaPolicySetting;

  constructor(
    private readonly prisma: PrismaService,
    config: ConfigService<AppConfiguration, true>
  ) {
    this.deliveryMfaPolicy = config.get('auth.deliveryMfaPolicy', { infer: true });
  }

  async findById(userId: string): Promise<User | null> {
    return this.prisma.user.findFirst({ where: { id: userId, deletedAt: null } });
  }

  async findByEmailOrPhone(identifier: string): Promise<User | null> {
    const normalized = identifier.trim();
    if (!normalized) return null;
    return this.prisma.user.findFirst({
      where: {
        deletedAt: null,
        OR: [
          { emailNormalized: normalized.toLowerCase() },
          { phone: normalized.replace(/[^+\d]/g, '') }
        ]
      }
    });
  }

  async getEffectiveIdentity(userId: string, vendorId?: string): Promise<EffectiveIdentity> {
    const user = await this.findById(userId);
    if (!user) throw new NotFoundException('User not found.');

    const now = new Date();
    const assignments = await this.prisma.userRole.findMany({
      where: {
        userId,
        status: 'ACTIVE',
        role: { status: 'ACTIVE' },
        OR: [{ expiresAt: null }, { expiresAt: { gt: now } }]
      },
      include: {
        role: {
          include: {
            permissions: { include: { permission: true } }
          }
        },
        vendor: true
      }
    });

    const effective = assignments.filter((assignment) => {
      if (assignment.role.scope === RoleScope.VENDOR) {
        if (!assignment.vendorId) return false;
        if (vendorId && assignment.vendorId !== vendorId) return false;
        return assignment.vendor?.status === VendorStatus.APPROVED;
      }
      return assignment.vendorId === null;
    });

    const roleCodes = [...new Set(effective.map((assignment) => assignment.role.code))];
    const permissions = [
      ...new Set(
        effective.flatMap((assignment) =>
          assignment.role.permissions.map((rolePermission) => rolePermission.permission.code)
        )
      )
    ];
    const vendorIds = [...new Set(effective.flatMap((assignment) => (assignment.vendorId ? [assignment.vendorId] : [])))];

    return {
      user,
      roleCodes,
      permissions,
      vendorIds,
      privileged: roleCodes.some((code) => code !== 'CUSTOMER'),
      mfaRequired: this.mfaRequired(
        effective.map((assignment) => ({ code: assignment.role.code, policy: assignment.role.mfaPolicy }))
      ),
      status: user.status
    };
  }

  async hasPermission(userId: string, permission: string, vendorId?: string): Promise<boolean> {
    const identity = await this.getEffectiveIdentity(userId, vendorId);
    return identity.permissions.includes(permission);
  }

  async canManageVendor(userId: string, vendorId: string): Promise<boolean> {
    const identity = await this.getEffectiveIdentity(userId, vendorId);
    return identity.vendorIds.includes(vendorId);
  }

  async bumpRoleVersion(userId: string): Promise<number> {
    const user = await this.prisma.user.update({
      where: { id: userId },
      data: { roleVersion: { increment: 1 } },
      select: { roleVersion: true }
    });
    return user.roleVersion;
  }

  private mfaRequired(roles: Array<{ code: string; policy: MfaPolicy }>): boolean {
    for (const role of roles) {
      if (role.policy === MfaPolicy.REQUIRED) return true;
      if (role.policy === MfaPolicy.CONFIGURABLE && role.code === 'DELIVERY_OPERATOR') {
        if (this.deliveryMfaPolicy === 'REQUIRED') return true;
      }
    }
    return false;
  }
}
