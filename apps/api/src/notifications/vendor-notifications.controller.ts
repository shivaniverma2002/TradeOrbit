import { Controller, Get, Param, ParseUUIDPipe, Patch, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Permissions } from '../common/decorators/auth.decorators';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { CurrentVendor } from '../vendor/decorators/current-vendor.decorator';
import { VendorContextGuard } from '../vendor/guards/vendor-context.guard';
import type { ActiveVendorContext } from '../vendor/vendor-access.service';
import type { AuthPrincipal } from '../auth/interfaces/auth-principal';
import { NotificationService } from './notification.service';
import { VendorNotificationQueryDto } from './dto/vendor-notification-query.dto';
import { VendorNotificationListResponseDto, VendorNotificationUnreadCountDto } from './dto/vendor-notification-response.dto';

@ApiTags('Vendor Notifications')
@Controller('vendor/notifications')
@UseGuards(VendorContextGuard)
export class VendorNotificationsController {
  constructor(private readonly notifications: NotificationService) {}

  /**
   * List notifications for the authenticated user within the validated vendor context.
   * Ownership is enforced by vendor context + recipientUserId filter in service.
   */
  @Get()
  @Permissions('vendor.notifications.read')
  @ApiOperation({ summary: 'List vendor notifications for current user' })
  @ApiResponse({ status: 200, type: VendorNotificationListResponseDto })
  list(@CurrentVendor() vendor: ActiveVendorContext, @CurrentUser() user: AuthPrincipal, @Query() query: VendorNotificationQueryDto) {
    return this.notifications.listForUser(vendor.vendorId, user.userId, query);
  }

  @Get('unread-count')
  @Permissions('vendor.notifications.read')
  @ApiOperation({ summary: 'Get unread vendor notification count for current user' })
  @ApiResponse({ status: 200, type: VendorNotificationUnreadCountDto })
  unreadCount(@CurrentVendor() vendor: ActiveVendorContext, @CurrentUser() user: AuthPrincipal) {
    return this.notifications.unreadCount(vendor.vendorId, user.userId);
  }

  /**
   * Mark a single notification as read.
   * Service filters by notification id + vendorId + recipientUserId, so users cannot affect others.
   */
  @Patch(':id/read')
  @Permissions('vendor.notifications.read')
  @ApiOperation({ summary: 'Mark one vendor notification as read' })
  markRead(@CurrentVendor() vendor: ActiveVendorContext, @CurrentUser() user: AuthPrincipal, @Param('id', ParseUUIDPipe) id: string) {
    return this.notifications.markRead(vendor.vendorId, user.userId, id);
  }

  @Patch('read-all')
  @Permissions('vendor.notifications.read')
  @ApiOperation({ summary: 'Mark all vendor notifications as read for current user' })
  markAllRead(@CurrentVendor() vendor: ActiveVendorContext, @CurrentUser() user: AuthPrincipal) {
    return this.notifications.markAllRead(vendor.vendorId, user.userId);
  }
}
