import { Injectable } from '@nestjs/common';
import { RoleScope, UserRoleStatus, UserStatus, VendorStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../common/services/audit.service';
import { SessionService } from '../auth/session.service';
import { IdentityService } from '../identity/identity.service';
import { AppException } from '../common/errors/app.exception';
import { ErrorCode } from '../common/errors/error-codes';
import { AssignRoleDto } from './dto/assign-role.dto';
import { AuditQueryDto } from './dto/audit-query.dto';

export interface AdminActor {
  userId: string;
  roleCodes: string[];
}

@Injectable()
export class AdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly identities: IdentityService,
    private readonly sessions: SessionService,
    private readonly audit: AuditService
  ) {}

  async assignRole(actor: AdminActor, dto: AssignRoleDto): Promise<{ assignmentId: string }> {
    const role = await this.prisma.role.findUnique({ where: { code: dto.roleCode } });
    if (!role) throw new AppException(404, ErrorCode.NOT_FOUND, 'Role not found.');
    if (role.code === 'SUPER_ADMIN' && !actor.roleCodes.includes('SUPER_ADMIN')) {
      throw new AppException(403, ErrorCode.AUTHZ_FORBIDDEN, 'Only SUPER_ADMIN can grant SUPER_ADMIN.');
    }
    if (role.scope === RoleScope.VENDOR) {
      if (!dto.vendorId) throw new AppException(400, ErrorCode.VALIDATION_FAILED, 'vendorId is required.');
      const vendor = await this.prisma.vendor.findUnique({ where: { id: dto.vendorId } });
      if (!vendor || vendor.status !== VendorStatus.APPROVED) {
        throw new AppException(400, ErrorCode.VALIDATION_FAILED, 'Vendor is not approved.');
      }
    }

    const scopeKey = dto.vendorId ? `VENDOR:${dto.vendorId}` : 'GLOBAL';
    const assignment = await this.prisma.userRole.upsert({
      where: {
        userId_roleId_scopeKey: {
          userId: dto.userId,
          roleId: role.id,
          scopeKey
        }
      },
      create: {
        userId: dto.userId,
        roleId: role.id,
        vendorId: dto.vendorId,
        scopeKey,
        status: UserRoleStatus.ACTIVE,
        grantedByUserId: actor.userId,
        expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : null
      },
      update: {
        vendorId: dto.vendorId,
        status: UserRoleStatus.ACTIVE,
        grantedByUserId: actor.userId,
        expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : null,
        revokedAt: null
      }
    });

    await this.identities.bumpRoleVersion(dto.userId);
    await this.sessions.revokeAllForUser(dto.userId);
    await this.audit.record({
      actorUserId: actor.userId,
      actorRoleCode: actor.roleCodes[0],
      action: 'ADMIN_ROLE_ASSIGNED',
      targetType: 'USER_ROLE',
      targetId: assignment.id,
      outcome: 'SUCCESS',
      metadata: { roleCode: role.code, targetUserId: dto.userId }
    });
    return { assignmentId: assignment.id };
  }

  async updateUserStatus(actor: AdminActor, userId: string, status: UserStatus): Promise<{ updated: true }> {
    await this.prisma.user.update({ where: { id: userId }, data: { status } });
    if (status === UserStatus.SUSPENDED || status === UserStatus.TERMINATED || status === UserStatus.REJECTED) {
      await this.sessions.revokeAllForUser(userId);
    }
    await this.audit.record({
      actorUserId: actor.userId,
      actorRoleCode: actor.roleCodes[0],
      action: 'ADMIN_USER_STATUS_UPDATED',
      targetType: 'USER',
      targetId: userId,
      outcome: 'SUCCESS',
      metadata: { status }
    });
    return { updated: true };
  }

  async updateRoleAssignment(
    actor: AdminActor,
    assignmentId: string,
    status: UserRoleStatus
  ): Promise<{ updated: true }> {
    const assignment = await this.prisma.userRole.findUnique({ where: { id: assignmentId } });
    if (!assignment) throw new AppException(404, ErrorCode.NOT_FOUND, 'Role assignment not found.');
    await this.prisma.userRole.update({
      where: { id: assignmentId },
      data: { status, revokedAt: status === UserRoleStatus.REVOKED ? new Date() : null }
    });
    await this.identities.bumpRoleVersion(assignment.userId);
    await this.sessions.revokeAllForUser(assignment.userId);
    await this.audit.record({
      actorUserId: actor.userId,
      actorRoleCode: actor.roleCodes[0],
      action: 'ADMIN_ROLE_ASSIGNMENT_UPDATED',
      targetType: 'USER_ROLE',
      targetId: assignmentId,
      outcome: 'SUCCESS',
      metadata: { status }
    });
    return { updated: true };
  }

  async revokeUserSessions(actor: AdminActor, userId: string): Promise<{ revoked: true }> {
    await this.sessions.revokeAllForUser(userId);
    await this.audit.record({
      actorUserId: actor.userId,
      actorRoleCode: actor.roleCodes[0],
      action: 'ADMIN_SESSIONS_REVOKED',
      targetType: 'USER',
      targetId: userId,
      outcome: 'SUCCESS'
    });
    return { revoked: true };
  }

  auditEvents(query: AuditQueryDto) {
    return this.prisma.auditLog.findMany({
      where: {
        action: query.action,
        actorUserId: query.actorUserId
      },
      orderBy: { occurredAt: 'desc' },
      take: 200
    });
  }
}
