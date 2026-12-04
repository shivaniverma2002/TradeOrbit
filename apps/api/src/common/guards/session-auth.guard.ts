import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { UserStatus } from '@prisma/client';
import { AppConfiguration } from '../../config/configuration';
import { SessionService } from '../../auth/session.service';
import { IdentityService } from '../../identity/identity.service';
import { AppException } from '../errors/app.exception';
import { ErrorCode } from '../errors/error-codes';
import { ALLOW_RESTRICTED_KEY, IS_PUBLIC_KEY } from '../decorators/auth.decorators';
import { RequestContextService } from '../services/request-context.service';
import { handlerMetadata, requestOf } from './guard-context';

@Injectable()
export class SessionAuthGuard implements CanActivate {
  constructor(
    private readonly sessions: SessionService,
    private readonly identities: IdentityService,
    private readonly requestContext: RequestContextService,
    config: ConfigService<AppConfiguration, true>
  ) {
    this.cookieName = config.get('session.cookieName', { infer: true });
  }

  private readonly cookieName: string;

  async canActivate(context: ExecutionContext): Promise<boolean> {
    if (handlerMetadata<boolean>(context, IS_PUBLIC_KEY)) return true;

    const request = requestOf(context);
    const token = request.cookies?.[this.cookieName];
    if (!token) throw new AppException(401, ErrorCode.AUTH_SESSION_INVALID, 'Authentication is required.');

    let payload;
    try {
      payload = await this.sessions.resolve(token);
    } catch (error) {
      const code = error instanceof Error ? error.message : 'AUTH_SESSION_INVALID';
      if (code === 'AUTH_SESSION_EXPIRED') {
        throw new AppException(401, ErrorCode.AUTH_SESSION_EXPIRED, 'Session has expired.');
      }
      if (code === 'AUTH_SESSION_REVOKED') {
        throw new AppException(401, ErrorCode.AUTH_SESSION_REVOKED, 'Session has been revoked.');
      }
      throw new AppException(401, ErrorCode.AUTH_SESSION_INVALID, 'Session is invalid.');
    }

    const identity = await this.identities.getEffectiveIdentity(payload.userId);
    if (identity.user.status === UserStatus.SUSPENDED || identity.user.status === UserStatus.TERMINATED) {
      await this.sessions.revokeAllForUser(payload.userId);
      throw new AppException(403, ErrorCode.AUTH_ACCOUNT_SUSPENDED, 'Account is not active.');
    }
    if (identity.user.status === UserStatus.REJECTED) {
      await this.sessions.revokeAllForUser(payload.userId);
      throw new AppException(403, ErrorCode.AUTH_ACCOUNT_SUSPENDED, 'Account is not active.');
    }
    if (identity.user.roleVersion !== payload.roleVersion) {
      await this.sessions.revokeHash(payload.tokenHash);
      throw new AppException(401, ErrorCode.AUTH_SESSION_INVALID, 'Permissions changed. Please sign in again.');
    }

    request.auth = {
      userId: payload.userId,
      sessionId: payload.sessionId,
      familyId: payload.familyId,
      sessionTokenHash: payload.tokenHash,
      roleCodes: identity.roleCodes,
      permissions: identity.permissions,
      vendorIds: identity.vendorIds,
      roleVersion: payload.roleVersion,
      restricted: payload.restricted,
      mfaSatisfied: payload.mfaSatisfied,
      mfaRequired: identity.mfaRequired,
      stepUpUntil: payload.stepUpUntil ? new Date(payload.stepUpUntil) : undefined,
      csrfTokenHash: payload.csrfTokenHash,
      expiresAt: new Date(payload.expiresAt),
      absoluteExpiresAt: new Date(payload.absoluteExpiresAt)
    };

    this.requestContext.update({
      actorUserId: payload.userId,
      actorRoleCodes: identity.roleCodes
    });

    if (payload.restricted && !handlerMetadata<boolean>(context, ALLOW_RESTRICTED_KEY)) {
      throw new AppException(403, ErrorCode.AUTH_RESTRICTED_SESSION, 'Account verification is required first.');
    }
    if (identity.user.status === UserStatus.PENDING_VERIFICATION && !handlerMetadata<boolean>(context, ALLOW_RESTRICTED_KEY)) {
      throw new AppException(403, ErrorCode.AUTH_ACCOUNT_NOT_VERIFIED, 'Account verification is required.');
    }
    return true;
  }
}
