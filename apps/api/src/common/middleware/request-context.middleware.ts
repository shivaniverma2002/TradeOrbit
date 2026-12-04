import { Injectable, NestMiddleware } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import { randomUUID } from 'crypto';
import { TokenHashService } from '../services/token-hash.service';
import { RequestContextService } from '../services/request-context.service';

@Injectable()
export class RequestContextMiddleware implements NestMiddleware {
  constructor(
    private readonly context: RequestContextService,
    private readonly tokenHash: TokenHashService
  ) {}

  use(request: Request, response: Response, next: NextFunction): void {
    const headerRequestId = request.header('x-request-id');
    const requestId = headerRequestId && /^[A-Za-z0-9._-]{8,64}$/.test(headerRequestId)
      ? headerRequestId
      : randomUUID();
    const ip = request.ip ?? request.socket.remoteAddress ?? '';
    const userAgent = request.header('user-agent') ?? '';

    response.setHeader('x-request-id', requestId);
    this.context.run(
      {
        requestId,
        ipHash: ip ? this.tokenHash.hash(ip, 'ip') : undefined,
        userAgentHash: userAgent ? this.tokenHash.hash(userAgent, 'user-agent') : undefined,
        actorRoleCodes: []
      },
      next
    );
  }
}
