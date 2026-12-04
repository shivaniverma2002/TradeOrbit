import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { AppException } from '../errors/app.exception';
import { ErrorCode } from '../errors/error-codes';
import { IS_PUBLIC_KEY, REQUIRE_STEP_UP_KEY } from '../decorators/auth.decorators';
import { handlerMetadata, requestOf } from './guard-context';

@Injectable()
export class StepUpGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    if (handlerMetadata<boolean>(context, IS_PUBLIC_KEY)) return true;
    if (!handlerMetadata<boolean>(context, REQUIRE_STEP_UP_KEY)) return true;
    const principal = requestOf(context).auth;
    if (!principal?.stepUpUntil || principal.stepUpUntil.getTime() <= Date.now()) {
      throw new AppException(403, ErrorCode.AUTH_STEP_UP_REQUIRED, 'Fresh authentication is required.');
    }
    return true;
  }
}
