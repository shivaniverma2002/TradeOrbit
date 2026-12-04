import { Injectable } from '@nestjs/common';
import { CryptoService } from './crypto.service';
import { TokenHashService } from './token-hash.service';

@Injectable()
export class CsrfService {
  constructor(
    private readonly crypto: CryptoService,
    private readonly tokenHash: TokenHashService
  ) {}

  generate(): string {
    return this.crypto.randomToken(32);
  }

  hash(token: string): string {
    return this.tokenHash.hash(token, 'csrf');
  }

  verify(token: string, hash: string | null | undefined): boolean {
    return this.tokenHash.compare(token, hash, 'csrf');
  }
}
