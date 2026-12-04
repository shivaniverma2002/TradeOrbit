import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { AppException } from '../errors/app.exception';
import { ErrorCode } from '../errors/error-codes';
import { IS_PUBLIC_KEY, ROLES_KEY } from '../decorators/auth.decorators';
import { handlerMetadata, requestOf } from './guard-context';

@Injectable()
export class RolesGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    if (handlerMetadata<boolean>(context, IS_PUBLIC_KEY)) return true;
    const roles = handlerMetadata<string[]>(context, ROLES_KEY);
    if (!roles || roles.length === 0) return true;
    const principal = requestOf(context).auth;
    if (!principal) return false;
    if (principal.roleCodes.includes('SUPER_ADMIN')) return true;
    return roles.some((role) => principal.roleCodes.includes(role));
  }
}
