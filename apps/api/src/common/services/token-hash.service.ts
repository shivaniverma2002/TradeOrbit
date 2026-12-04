import { Injectable } from '@nestjs/common';
import { createHmac, timingSafeEqual } from 'crypto';
import { ConfigService } from '@nestjs/config';
import { AppConfiguration } from '../../config/configuration';

@Injectable()
export class TokenHashService {
  private readonly pepper: string;

  constructor(config: ConfigService<AppConfiguration, true>) {
    this.pepper = config.get('token.hashPepper', { infer: true });
  }

  hash(token: string, purpose: string): string {
    return createHmac('sha256', this.pepper).update(`${purpose}:${token}`).digest('hex');
  }

  compare(token: string, hash: string | null | undefined, purpose: string): boolean {
    if (!hash || !/^[a-f0-9]{64}$/i.test(hash)) return false;
    const actual = Buffer.from(this.hash(token, purpose), 'hex');
    const expected = Buffer.from(hash, 'hex');
    return actual.length === expected.length && timingSafeEqual(actual, expected);
  }
}
