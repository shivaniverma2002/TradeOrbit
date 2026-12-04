import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as argon2 from 'argon2';
import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
  randomInt,
  timingSafeEqual
} from 'crypto';
import { AppConfiguration } from '../../config/configuration';

@Injectable()
export class CryptoService {
  private readonly key: Buffer;
  private readonly keyId: string;
  private readonly keyVersion: number;
  private readonly passwordHashMemoryKib: number;
  private readonly passwordHashIterations: number;
  private readonly passwordHashParallelism: number;

  constructor(config: ConfigService<AppConfiguration, true>) {
    this.key = config.get('token.mfaEncryptionKey', { infer: true });
    this.keyId = config.get('token.mfaEncryptionKeyId', { infer: true });
    this.keyVersion = config.get('token.mfaEncryptionKeyVersion', { infer: true });
    this.passwordHashMemoryKib = config.get('auth.passwordHashMemoryKib', { infer: true });
    this.passwordHashIterations = config.get('auth.passwordHashIterations', { infer: true });
    this.passwordHashParallelism = config.get('auth.passwordHashParallelism', { infer: true });
  }

  randomToken(byteLength = 32): string {
    return randomBytes(byteLength).toString('base64url');
  }

  randomNumericCode(digits: number): string {
    let value = '';
    for (let index = 0; index < digits; index += 1) {
      value += randomInt(0, 10).toString();
    }
    return value;
  }

  randomRecoveryCode(): string {
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const bytes = randomBytes(16);
    const groups: string[] = [];
    for (let offset = 0; offset < bytes.length; offset += 4) {
      let group = '';
      for (let index = 0; index < 4; index += 1) {
        const byte = bytes[offset + index] ?? 0;
        group += alphabet[byte % alphabet.length];
      }
      groups.push(group);
    }
    return groups.join('-');
  }

  sha256(value: string): string {
    return createHash('sha256').update(value).digest('hex');
  }

  async hashPassword(password: string): Promise<string> {
    return argon2.hash(password, {
      type: argon2.argon2id,
      memoryCost: this.passwordHashMemoryKib,
      timeCost: this.passwordHashIterations,
      parallelism: this.passwordHashParallelism
    });
  }

  async verifyPassword(hash: string, password: string): Promise<boolean> {
    try {
      return await argon2.verify(hash, password);
    } catch {
      return false;
    }
  }

  encrypt(secret: string): string {
    const iv = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', this.key, iv);
    const ciphertext = Buffer.concat([cipher.update(secret, 'utf8'), cipher.final()]);
    const tag = cipher.getAuthTag();
    return [
      this.keyId,
      String(this.keyVersion),
      iv.toString('base64url'),
      tag.toString('base64url'),
      ciphertext.toString('base64url')
    ].join('.');
  }

  decrypt(payload: string): string {
    const parts = payload.split('.');
    if (parts.length !== 5) throw new Error('Invalid encrypted payload');
    const [keyId, version, iv, tag, ciphertext] = parts as [string, string, string, string, string];
    if (keyId !== this.keyId || Number(version) !== this.keyVersion) {
      throw new Error('Unsupported encryption key');
    }
    const decipher = createDecipheriv('aes-256-gcm', this.key, Buffer.from(iv, 'base64url'));
    decipher.setAuthTag(Buffer.from(tag, 'base64url'));
    return Buffer.concat([decipher.update(Buffer.from(ciphertext, 'base64url')), decipher.final()]).toString('utf8');
  }

  safeEqual(left: string, right: string): boolean {
    const leftBuffer = Buffer.from(left);
    const rightBuffer = Buffer.from(right);
    return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer);
  }
}
