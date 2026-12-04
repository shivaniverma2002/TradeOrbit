import { Controller, Get, Req } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Permissions } from '../common/decorators/auth.decorators';
import type { RequestWithAuth } from '../common/guards/guard-context';
import { CustomerProfileResponseDto } from './dto/customer-profile-response.dto';
import { CustomerProfileService } from './customer-profile.service';

@ApiTags('Customer Profile')
@Controller('me')
export class CustomerProfileController {
  /**
   * Creates the customer profile controller with its service dependency.
   *
   * Important input:
   * - customerProfile: Service that reads the authenticated customer's profile data.
   *
   * Step by step:
   * 1. NestJS injects CustomerProfileService when creating the controller.
   * 2. The controller stores the service for the GET /me route handler.
   *
   * Expected output:
   * - A ready-to-use CustomerProfileController instance.
   *
   * Errors/limitations/side effects:
   * - No request handling or database access occurs during construction.
   */
  constructor(private readonly customerProfile: CustomerProfileService) {}

  /**
   * Handles GET /api/v1/me for the authenticated customer.
   *
   * Important input:
   * - request: Express/Nest request augmented with auth principal by SessionAuthGuard.
   *
   * Step by step:
   * 1. Require the authenticated principal attached by server-side session auth.
   * 2. Read the user ID from that trusted principal; do not accept user IDs from client input.
   * 3. Delegate to CustomerProfileService to load the customer's own profile and consents.
   * 4. Return the DTO; ResponseEnvelopeInterceptor wraps it in the standard success envelope.
   *
   * Expected output:
   * - A Promise resolving to CustomerProfileResponseDto for the authenticated customer.
   *
   * Errors/limitations/side effects:
   * - Throws Error('AUTH_SESSION_INVALID') if principal is unexpectedly missing after guards.
   * - Authorization is enforced by global guards and the `profile.read` permission decorator.
   * - Read-only endpoint: no profile updates, no consent changes, no schema mutations.
   */
  @Permissions('profile.read')
  @Get()
  @ApiOperation({ summary: 'Return the authenticated customer profile and consent records' })
  @ApiResponse({ status: 200, description: 'Customer profile returned' })
  getMe(@Req() request: RequestWithAuth): Promise<CustomerProfileResponseDto> {
    // Use the server-resolved auth principal as the only source of customer identity.
    const principal = this.requirePrincipal(request);
    // Fetch only the authenticated customer's own profile/consent records.
    return this.customerProfile.getMyProfile(principal.userId);
  }

  /**
   * Ensures the request has an authenticated principal before reading user-owned data.
   *
   * Important input:
   * - request: Request object that should contain `auth` after SessionAuthGuard.
   *
   * Step by step:
   * 1. Check whether `request.auth` exists.
   * 2. If missing, throw an explicit error to avoid using undefined user identity.
   * 3. If present, return the principal for safe downstream use.
   *
   * Expected output:
   * - The authenticated AuthPrincipal from the request.
   *
   * Errors/limitations/side effects:
   * - Throws Error('AUTH_SESSION_INVALID') when principal is missing; this indicates an
   *   unexpected guard/configuration state because protected routes should set auth.
   */
  private requirePrincipal(request: RequestWithAuth) {
    // Fail closed if auth context is missing instead of reading arbitrary user data.
    if (!request.auth) {
      throw new Error('AUTH_SESSION_INVALID');
    }
    return request.auth;
  }
}
