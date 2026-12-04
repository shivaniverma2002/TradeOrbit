import { Inject, Injectable, ServiceUnavailableException } from '@nestjs/common';
import Redis from 'ioredis';
import { REDIS_CLIENT } from '../../redis/redis.constants';
import { AppException } from '../errors/app.exception';
import { ErrorCode } from '../errors/error-codes';

export interface RateLimitResult {
  allowed: boolean;
  retryAfterMs: number;
}

const CONSUME_SCRIPT = `
local current = redis.call('INCR', KEYS[1])
if current == 1 then
  redis.call('PEXPIRE', KEYS[1], ARGV[1])
end
local ttl = redis.call('PTTL', KEYS[1])
return { current, ttl }
`;

@Injectable()
export class RateLimitService {
  constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis) {}

  async consume(key: string, limit: number, windowMs: number): Promise<RateLimitResult> {
    try {
      const result = (await this.redis.eval(
        CONSUME_SCRIPT,
        1,
        `tradeorbit:ratelimit:${key}`,
        String(windowMs)
      )) as [number, number];
      const count = Number(result[0]);
      const ttl = Number(result[1]);
      return {
        allowed: count <= limit,
        retryAfterMs: ttl > 0 ? ttl : windowMs
      };
    } catch {
      throw new ServiceUnavailableException({
        code: ErrorCode.DEPENDENCY_UNAVAILABLE,
        message: 'Security service is temporarily unavailable.'
      });
    }
  }

  async assertAllowed(key: string, limit: number, windowMs: number): Promise<void> {
    const result = await this.consume(key, limit, windowMs);
    if (!result.allowed) {
      throw new AppException(429, ErrorCode.AUTH_RATE_LIMITED, 'Too many attempts. Please try again later.');
    }
  }
}
