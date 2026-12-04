import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { AppException } from '../errors/app.exception';
import { ErrorCode } from '../errors/error-codes';
import { IS_PUBLIC_KEY, PERMISSIONS_KEY } from '../decorators/auth.decorators';
import { handlerMetadata, requestOf } from './guard-context';

@Injectable()
export class PermissionsGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    if (handlerMetadata<boolean>(context, IS_PUBLIC_KEY)) return true;
    const required = handlerMetadata<string[]>(context, PERMISSIONS_KEY);
    if (!required || required.length === 0) return true;
    const principal = requestOf(context).auth;
    if (!principal) return false;
    if (principal.roleCodes.includes('SUPER_ADMIN')) return true;
    const allowed = required.every((permission) => principal.permissions.includes(permission));
    if (!allowed) {
      throw new AppException(403, ErrorCode.AUTHZ_FORBIDDEN, 'You do not have permission to perform this action.');
    }
    return true;
  }
}
