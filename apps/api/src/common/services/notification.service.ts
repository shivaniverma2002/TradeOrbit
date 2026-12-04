import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppConfiguration } from '../../config/configuration';

export interface NotificationResult {
  channel: 'email' | 'sms';
  providerConfigured: boolean;
  delivered: boolean;
  reason?: 'provider_not_configured' | 'provider_integration_pending';
}

@Injectable()
export class NotificationService {
  private readonly emailProvider: string;
  private readonly smsProvider: string;

  constructor(config: ConfigService<AppConfiguration, true>) {
    this.emailProvider = config.get('notification.emailProvider', { infer: true });
    this.smsProvider = config.get('notification.smsProvider', { infer: true });
  }

  async sendVerificationEmail(_userId: string, _email: string, _token: string): Promise<NotificationResult> {
    return this.result('email', this.emailProvider);
  }

  async sendPhoneOtp(_userId: string, _phone: string, _code: string): Promise<NotificationResult> {
    return this.result('sms', this.smsProvider);
  }

  async sendPasswordResetEmail(_userId: string, _email: string, _token: string): Promise<NotificationResult> {
    return this.result('email', this.emailProvider);
  }

  private result(channel: 'email' | 'sms', provider: string): NotificationResult {
    if (!provider) return { channel, providerConfigured: false, delivered: false, reason: 'provider_not_configured' };
    return { channel, providerConfigured: true, delivered: false, reason: 'provider_integration_pending' };
  }
}
