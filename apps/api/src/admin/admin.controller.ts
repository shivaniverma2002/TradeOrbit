import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Query, Req } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRoleStatus } from '@prisma/client';
import { Permissions, RequireStepUp } from '../common/decorators/auth.decorators';
import type { RequestWithAuth } from '../common/guards/guard-context';
import { AdminService } from './admin.service';
import { AssignRoleDto } from './dto/assign-role.dto';
import { AuditQueryDto } from './dto/audit-query.dto';
import { UpdateRoleAssignmentDto } from './dto/update-role-assignment.dto';
import { UpdateUserStatusDto } from './dto/update-user-status.dto';

@ApiTags('Administration')
@Controller('admin')
export class AdminController {
  constructor(private readonly admin: AdminService) {}

  @RequireStepUp()
  @Permissions('admin.roles.manage')
  @Post('users/:id/roles')
  @ApiOperation({ summary: 'Assign a role to a user' })
  assignRole(@Req() request: RequestWithAuth, @Param('id', ParseUUIDPipe) id: string, @Body() dto: AssignRoleDto) {
    return this.admin.assignRole(this.actor(request), { ...dto, userId: id });
  }

  @RequireStepUp()
  @Permissions('admin.users.manage')
  @Patch('users/:id/status')
  @ApiOperation({ summary: 'Update account status' })
  updateStatus(
    @Req() request: RequestWithAuth,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateUserStatusDto
  ) {
    return this.admin.updateUserStatus(this.actor(request), id, dto.status);
  }

  @RequireStepUp()
  @Permissions('admin.roles.manage')
  @Patch('role-assignments/:id')
  @ApiOperation({ summary: 'Update a role assignment' })
  updateAssignment(
    @Req() request: RequestWithAuth,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateRoleAssignmentDto
  ) {
    return this.admin.updateRoleAssignment(this.actor(request), id, dto.status as UserRoleStatus);
  }

  @RequireStepUp()
  @Permissions('admin.sessions.revoke')
  @Post('users/:id/sessions/revoke')
  @ApiOperation({ summary: 'Revoke every session for a user' })
  revokeSessions(@Req() request: RequestWithAuth, @Param('id', ParseUUIDPipe) id: string) {
    return this.admin.revokeUserSessions(this.actor(request), id);
  }

  @RequireStepUp()
  @Permissions('admin.audit.read')
  @Get('audit')
  @ApiOperation({ summary: 'Read append-only audit events' })
  audit(@Query() query: AuditQueryDto) {
    return this.admin.auditEvents(query);
  }

  private actor(request: RequestWithAuth) {
    if (!request.auth) throw new Error('AUTH_SESSION_INVALID');
    return { userId: request.auth.userId, roleCodes: request.auth.roleCodes };
  }
}
