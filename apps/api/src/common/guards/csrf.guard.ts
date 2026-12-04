import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppConfiguration } from '../../config/configuration';
import { CsrfService } from '../services/csrf.service';
import { AppException } from '../errors/app.exception';
import { ErrorCode } from '../errors/error-codes';
import { CSRF_EXEMPT_KEY, IS_PUBLIC_KEY } from '../decorators/auth.decorators';
import { handlerMetadata, requestOf } from './guard-context';

@Injectable()
export class CsrfGuard implements CanActivate {
  constructor(
    private readonly csrf: CsrfService,
    config: ConfigService<AppConfiguration, true>
  ) {
    this.cookieName = config.get('session.cookieName', { infer: true });
  }

  private readonly cookieName: string;

  canActivate(context: ExecutionContext): boolean {
    const request = requestOf(context);
    if (['GET', 'HEAD', 'OPTIONS'].includes(request.method)) return true;
    if (handlerMetadata<boolean>(context, IS_PUBLIC_KEY)) return true;
    if (handlerMetadata<boolean>(context, CSRF_EXEMPT_KEY)) return true;

    const token = request.header('x-csrf-token');
    const principal = request.auth;
    if (!token || !principal || !this.csrf.verify(token, principal.csrfTokenHash)) {
      throw new AppException(403, ErrorCode.AUTH_CSRF_INVALID, 'CSRF token is missing or invalid.');
    }
    return true;
  }
}
