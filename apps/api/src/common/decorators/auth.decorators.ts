import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'tradeorbit:isPublic';
export const ALLOW_RESTRICTED_KEY = 'tradeorbit:allowRestricted';
export const ALLOW_MFA_ENROLLMENT_KEY = 'tradeorbit:allowMfaEnrollment';
export const REQUIRE_STEP_UP_KEY = 'tradeorbit:requireStepUp';
export const ROLES_KEY = 'tradeorbit:roles';
export const PERMISSIONS_KEY = 'tradeorbit:permissions';
export const CSRF_EXEMPT_KEY = 'tradeorbit:csrfExempt';

export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
export const AllowRestricted = () => SetMetadata(ALLOW_RESTRICTED_KEY, true);
export const AllowMfaEnrollment = () => SetMetadata(ALLOW_MFA_ENROLLMENT_KEY, true);
export const RequireStepUp = () => SetMetadata(REQUIRE_STEP_UP_KEY, true);
export const CsrfExempt = () => SetMetadata(CSRF_EXEMPT_KEY, true);
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);
export const Permissions = (...permissions: string[]) => SetMetadata(PERMISSIONS_KEY, permissions);
