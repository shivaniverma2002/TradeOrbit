import { Module } from '@nestjs/common';
import { IdentityModule } from '../identity/identity.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { MfaService } from './mfa.service';
import { SessionModule } from './session.module';
import { VerificationService } from './verification.service';

@Module({
  imports: [IdentityModule, SessionModule],
  controllers: [AuthController],
  providers: [AuthService, MfaService, VerificationService],
  exports: [AuthService, MfaService, VerificationService, SessionModule]
})
export class AuthModule {}
