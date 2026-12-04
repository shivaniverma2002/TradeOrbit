import { Global, Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { IdentityModule } from '../identity/identity.module';
import { SessionModule } from '../auth/session.module';
import { CsrfGuard } from './guards/csrf.guard';
import { SessionAuthGuard } from './guards/session-auth.guard';
import { MfaGuard } from './guards/mfa.guard';
import { RolesGuard } from './guards/roles.guard';
import { PermissionsGuard } from './guards/permissions.guard';
import { StepUpGuard } from './guards/step-up.guard';

@Global()
@Module({
  imports: [SessionModule, IdentityModule],
  providers: [
    CsrfGuard,
    SessionAuthGuard,
    MfaGuard,
    RolesGuard,
    PermissionsGuard,
    StepUpGuard,
    { provide: APP_GUARD, useClass: SessionAuthGuard },
    { provide: APP_GUARD, useClass: CsrfGuard },
    { provide: APP_GUARD, useClass: MfaGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    { provide: APP_GUARD, useClass: PermissionsGuard },
    { provide: APP_GUARD, useClass: StepUpGuard }
  ],
  exports: [CsrfGuard, SessionAuthGuard, MfaGuard, RolesGuard, PermissionsGuard, StepUpGuard]
})
export class SecurityModule {}
