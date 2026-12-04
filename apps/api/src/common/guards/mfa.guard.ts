import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { AppException } from '../errors/app.exception';
import { ErrorCode } from '../errors/error-codes';
import { ALLOW_MFA_ENROLLMENT_KEY, IS_PUBLIC_KEY } from '../decorators/auth.decorators';
import { handlerMetadata, requestOf } from './guard-context';

@Injectable()
export class MfaGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    if (handlerMetadata<boolean>(context, IS_PUBLIC_KEY)) return true;
    if (handlerMetadata<boolean>(context, ALLOW_MFA_ENROLLMENT_KEY)) return true;

    const principal = requestOf(context).auth;
    if (!principal?.mfaRequired || principal.mfaSatisfied) return true;

    throw new AppException(403, ErrorCode.AUTH_MFA_REQUIRED, 'Multi-factor authentication is required.');
  }
}
