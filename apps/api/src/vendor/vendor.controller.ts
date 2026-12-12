import { Body, Controller, Get, Patch, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Permissions } from '../common/decorators/auth.decorators';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { CurrentVendor } from './decorators/current-vendor.decorator';
import { VendorContextGuard } from './guards/vendor-context.guard';
import { VendorAccessService, type ActiveVendorContext } from './vendor-access.service';
import { VendorCurrentContextDto } from './dto/vendor-current-context.dto';
import { VendorProfileCompletionDto } from './dto/vendor-profile-completion.dto';
import { VendorProfileDto } from './dto/vendor-profile.dto';
import { UpdateVendorProfileDto } from './dto/update-vendor-profile.dto';
import { VendorProfileService } from './vendor-profile.service';
import { VendorDashboardService } from './vendor-dashboard.service';
import { VendorDashboardOverviewResponseDto } from './dto/vendor-dashboard-overview.dto';
import { VendorDashboardProductsResponseDto } from './dto/vendor-dashboard-products.dto';
import { VendorDashboardOrdersResponseDto } from './dto/vendor-dashboard-orders.dto';
import { VendorDashboardActivityQueryDto, VendorDashboardActivityResponseDto } from './dto/vendor-dashboard-activity.dto';
import type { AuthPrincipal } from '../auth/interfaces/auth-principal';

/**
 * Vendor Portal endpoints (Phase 1-3: identity/profile/dashboard).
 */
@ApiTags('Vendor')
@Controller('vendor')
@UseGuards(VendorContextGuard)
export class VendorController {
  constructor(
    private readonly vendorAccess: VendorAccessService,
    private readonly vendorProfile: VendorProfileService,
    private readonly vendorDashboard: VendorDashboardService
  ) {}

  /**
   * Returns the current authenticated vendor context.
   *
   * Security:
   * - Global guards enforce session auth, CSRF rules (GET is safe), MFA, and permission checks.
   * - VendorContextGuard resolves vendor from session identity + DB role/vendor validation.
   * - Response is a safe summary (no secrets, no MFA/session internals, no customer data).
   */
  @Get('me')
  @Permissions('vendor.profile.read')
  @ApiOperation({ summary: 'Get current vendor context for the authenticated vendor user' })
  @ApiResponse({ status: 200, description: 'Current vendor context', type: VendorCurrentContextDto })
  getCurrentVendor(@CurrentVendor() vendor: ActiveVendorContext): VendorCurrentContextDto {
    return this.vendorAccess.toCurrentContextDto(vendor);
  }

  /**
   * Read the vendor's own profile.
   * Vendor identity comes from validated context, not client input.
   */
  @Get('profile')
  @Permissions('vendor.profile.read')
  @ApiOperation({ summary: 'Get current vendor profile' })
  @ApiResponse({ status: 200, type: VendorProfileDto })
  getProfile(@CurrentVendor() vendor: ActiveVendorContext): Promise<VendorProfileDto> {
    return this.vendorProfile.getProfile(vendor);
  }

  /**
   * Update allowed profile fields for the current vendor.
   *
   * Security:
   * - Requires vendor.profile.manage (separate from read).
   * - VendorContextGuard resolves vendor from authenticated session; vendorId is never taken from body/query.
   * - DTO whitelist + global ValidationPipe reject unknown/invalid fields.
   * - CSRF is enforced globally for PATCH requests.
   */
  @Patch('profile')
  @Permissions('vendor.profile.manage')
  @ApiOperation({ summary: 'Update current vendor profile (allowed fields only)' })
  @ApiResponse({ status: 200, type: VendorProfileDto })
  updateProfile(
    @CurrentVendor() vendor: ActiveVendorContext,
    @CurrentUser() user: AuthPrincipal,
    @Body() dto: UpdateVendorProfileDto
  ): Promise<VendorProfileDto> {
    return this.vendorProfile.updateProfile(vendor, user, dto);
  }

  /**
   * Read schema-backed profile completion status.
   * This does not invent KYC/bank/tax completion rules.
   */
  @Get('profile/completion')
  @Permissions('vendor.profile.read')
  @ApiOperation({ summary: 'Get current vendor profile completion status' })
  @ApiResponse({ status: 200, type: VendorProfileCompletionDto })
  getProfileCompletion(@CurrentVendor() vendor: ActiveVendorContext): Promise<VendorProfileCompletionDto> {
    return this.vendorProfile.getCompletion(vendor);
  }

  /**
   * Vendor dashboard overview (real, vendor-scoped metrics only).
   * Uses existing permission `vendor.profile.read` because no approved dashboard permission exists.
   */
  @Get('dashboard/overview')
  @Permissions('vendor.profile.read')
  @ApiOperation({ summary: 'Get vendor dashboard overview metrics' })
  @ApiResponse({ status: 200, type: VendorDashboardOverviewResponseDto })
  dashboardOverview(@CurrentVendor() vendor: ActiveVendorContext): Promise<VendorDashboardOverviewResponseDto> {
    return this.vendorDashboard.overview(vendor);
  }

  @Get('dashboard/products')
  @Permissions('vendor.profile.read')
  @ApiOperation({ summary: 'Get vendor dashboard product metrics' })
  @ApiResponse({ status: 200, type: VendorDashboardProductsResponseDto })
  dashboardProducts(@CurrentVendor() vendor: ActiveVendorContext): Promise<VendorDashboardProductsResponseDto> {
    return this.vendorDashboard.products(vendor);
  }

  @Get('dashboard/orders')
  @Permissions('vendor.profile.read')
  @ApiOperation({ summary: 'Get vendor dashboard order metrics' })
  @ApiResponse({ status: 200, type: VendorDashboardOrdersResponseDto })
  dashboardOrders(@CurrentVendor() vendor: ActiveVendorContext): Promise<VendorDashboardOrdersResponseDto> {
    return this.vendorDashboard.orders(vendor);
  }

  @Get('dashboard/activity')
  @Permissions('vendor.profile.read')
  @ApiOperation({ summary: 'Get vendor dashboard recent order activity' })
  @ApiResponse({ status: 200, type: VendorDashboardActivityResponseDto })
  dashboardActivity(@CurrentVendor() vendor: ActiveVendorContext, @Query() query: VendorDashboardActivityQueryDto): Promise<VendorDashboardActivityResponseDto> {
    return this.vendorDashboard.activity(vendor, query);
  }
}
