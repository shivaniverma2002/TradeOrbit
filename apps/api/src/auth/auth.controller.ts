import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Req,
  Res
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import {
  AllowMfaEnrollment,
  AllowRestricted,
  Permissions,
  Public,
  RequireStepUp
} from '../common/decorators/auth.decorators';
import type { RequestWithAuth } from '../common/guards/guard-context';
import { AuthService } from './auth.service';
import { MfaService } from './mfa.service';
import { SessionService } from './session.service';
import { VerificationService } from './verification.service';
import { ChangePasswordDto } from './dto/change-password.dto';
import { ConfirmMfaDto } from './dto/confirm-mfa.dto';
import { LoginDto } from './dto/login.dto';
import { PasswordResetConfirmDto } from './dto/password-reset-confirm.dto';
import { PasswordResetRequestDto } from './dto/password-reset-request.dto';
import { RecoverMfaDto } from './dto/recover-mfa.dto';
import { RegisterDto } from './dto/register.dto';
import { RequestPhoneOtpDto } from './dto/request-phone-otp.dto';
import { ResendVerificationDto } from './dto/resend-verification.dto';
import { StepUpDto } from './dto/step-up.dto';
import { VerifyEmailDto } from './dto/verify-email.dto';
import { VerifyMfaDto } from './dto/verify-mfa.dto';
import { VerifyPhoneOtpDto } from './dto/verify-phone-otp.dto';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly verification: VerificationService,
    private readonly mfa: MfaService,
    private readonly sessionService: SessionService
  ) {}

  @Public()
  @Post('register')
  @ApiOperation({ summary: 'Register a customer account' })
  @ApiResponse({ status: 201, description: 'Pending account created' })
  register(@Body() dto: RegisterDto) {
    return this.auth.register(dto);
  }

  @Public()
  @Post('login')
  @HttpCode(200)
  @ApiOperation({ summary: 'Authenticate with password and receive an opaque session' })
  login(@Body() dto: LoginDto, @Res({ passthrough: true }) response: Response) {
    return this.auth.login(dto, response).then((result) => {
      response.setHeader('x-csrf-token', result.csrfToken);
      return result;
    });
  }

  @AllowRestricted()
  @Permissions('session.manage')
  @Post('logout')
  @HttpCode(204)
  @ApiOperation({ summary: 'Revoke the current session' })
  async logout(@Req() request: RequestWithAuth, @Res({ passthrough: true }) response: Response): Promise<void> {
    await this.auth.logout(this.principal(request).sessionTokenHash, response);
  }

  @Permissions('session.manage')
  @Get('csrf')
  @ApiOperation({ summary: 'Return the current CSRF token for the active session' })
  async csrf(@Req() request: RequestWithAuth, @Res({ passthrough: true }) response: Response) {
    const token = await this.auth.getCsrfToken(this.principal(request).sessionTokenHash);
    response.setHeader('x-csrf-token', token);
    return { csrfToken: token };
  }

  @Permissions('profile.read')
  @Get('me')
  @ApiOperation({ summary: 'Return the current account profile and effective roles' })
  me(@Req() request: RequestWithAuth) {
    return this.auth.getMe(this.principal(request).userId);
  }

  @Public()
  @Post('email/verify')
  @HttpCode(200)
  @ApiOperation({ summary: 'Verify an email address' })
  async verifyEmail(@Body() dto: VerifyEmailDto): Promise<{ verified: true }> {
    await this.verification.verifyEmail(dto.token);
    return { verified: true };
  }

  @Public()
  @Post('email/resend')
  @HttpCode(202)
  @ApiOperation({ summary: 'Resend a verification email' })
  async resendVerification(@Body() dto: ResendVerificationDto): Promise<{ accepted: true }> {
    await this.verification.resendEmailVerification(dto.email);
    return { accepted: true };
  }

  @Permissions('profile.update')
  @Post('phone/verification/request')
  @HttpCode(202)
  @ApiOperation({ summary: 'Request a phone OTP' })
  async requestPhoneOtp(@Req() request: RequestWithAuth, @Body() dto: RequestPhoneOtpDto): Promise<{ accepted: true }> {
    await this.verification.requestPhoneOtp(this.principal(request).userId, dto.phone);
    return { accepted: true };
  }

  @Permissions('profile.update')
  @Post('phone/verification/verify')
  @HttpCode(200)
  @ApiOperation({ summary: 'Verify a phone OTP' })
  async verifyPhoneOtp(@Req() request: RequestWithAuth, @Body() dto: VerifyPhoneOtpDto): Promise<{ verified: true }> {
    await this.verification.verifyPhoneOtp(this.principal(request).userId, dto.code);
    return { verified: true };
  }

  @Public()
  @Post('password-reset/request')
  @HttpCode(202)
  @ApiOperation({ summary: 'Request a password reset' })
  async requestPasswordReset(@Body() dto: PasswordResetRequestDto): Promise<{ accepted: true }> {
    await this.verification.requestPasswordReset(dto.identifier);
    return { accepted: true };
  }

  @Public()
  @Post('password-reset/confirm')
  @HttpCode(200)
  @ApiOperation({ summary: 'Complete a password reset' })
  async confirmPasswordReset(@Body() dto: PasswordResetConfirmDto): Promise<{ reset: true }> {
    await this.verification.resetPassword(dto.token, dto.newPassword);
    return { reset: true };
  }

  @AllowMfaEnrollment()
  @Permissions('profile.update')
  @Post('mfa/enrollment')
  @ApiOperation({ summary: 'Start TOTP enrollment' })
  startMfaEnrollment(@Req() request: RequestWithAuth) {
    return this.mfa.startEnrollment(this.principal(request).userId);
  }

  @AllowMfaEnrollment()
  @Permissions('profile.update')
  @Post('mfa/enrollment/confirm')
  @ApiOperation({ summary: 'Confirm TOTP enrollment and issue recovery codes' })
  confirmMfaEnrollment(
    @Req() request: RequestWithAuth,
    @Body() dto: ConfirmMfaDto,
    @Res({ passthrough: true }) response: Response
  ) {
    const principal = this.principal(request);
    return this.mfa.confirmEnrollment(
      principal.userId,
      dto.code,
      principal.sessionTokenHash,
      response
    );
  }

  @Public()
  @Post('mfa/verify')
  @HttpCode(200)
  @ApiOperation({ summary: 'Complete an MFA login challenge' })
  verifyMfa(@Body() dto: VerifyMfaDto, @Res({ passthrough: true }) response: Response) {
    return this.mfa.verifyChallenge(dto.challengeToken, dto.code, response);
  }

  @Public()
  @Post('mfa/recovery')
  @HttpCode(200)
  @ApiOperation({ summary: 'Complete an MFA challenge with a recovery code' })
  recoverMfa(@Body() dto: RecoverMfaDto, @Res({ passthrough: true }) response: Response) {
    return this.mfa.recoverChallenge(dto.challengeToken, dto.recoveryCode, response);
  }

  @Permissions('profile.update')
  @RequireStepUp()
  @Delete('mfa')
  @HttpCode(204)
  @ApiOperation({ summary: 'Disable MFA for optional accounts' })
  async disableMfa(@Req() request: RequestWithAuth): Promise<void> {
    await this.mfa.disable(this.principal(request).userId);
  }

  @Permissions('session.manage')
  @Post('step-up')
  @HttpCode(200)
  @ApiOperation({ summary: 'Refresh authentication for privileged operations' })
  stepUp(@Req() request: RequestWithAuth, @Body() dto: StepUpDto) {
    const principal = this.principal(request);
    return this.auth.stepUp(principal.userId, principal.sessionTokenHash, dto.password, dto.code);
  }

  @Permissions('profile.update')
  @Patch('password')
  @ApiOperation({ summary: 'Change the current password' })
  async changePassword(@Req() request: RequestWithAuth, @Body() dto: ChangePasswordDto, @Res({ passthrough: true }) response: Response): Promise<{ changed: true }> {
    const principal = this.principal(request);
    await this.auth.changePassword(principal.userId, dto.currentPassword, dto.newPassword);
    this.sessionService.clearCookie(response);
    return { changed: true };
  }

  @Permissions('session.manage')
  @Get('sessions')
  @ApiOperation({ summary: 'List active sessions for the current account' })
  sessions(@Req() request: RequestWithAuth) {
    return this.auth.listSessions(this.principal(request).userId);
  }

  @Permissions('session.manage')
  @Delete('sessions/:id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Revoke one active session' })
  async revokeSession(
    @Req() request: RequestWithAuth,
    @Param('id', ParseUUIDPipe) id: string
  ): Promise<void> {
    await this.auth.revokeSession(this.principal(request).userId, id);
  }

  @Permissions('session.manage')
  @Post('sessions/revoke-all')
  @HttpCode(204)
  @ApiOperation({ summary: 'Revoke all active sessions' })
  async revokeAllSessions(@Req() request: RequestWithAuth): Promise<void> {
    await this.auth.revokeAllSessions(this.principal(request).userId);
  }

  private principal(request: RequestWithAuth) {
    if (!request.auth) throw new Error('AUTH_SESSION_INVALID');
    return request.auth;
  }
}
