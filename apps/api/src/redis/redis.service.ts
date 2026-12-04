import { Inject, Injectable, OnApplicationShutdown, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
import { AppConfiguration } from '../config/configuration';
import { REDIS_CLIENT } from './redis.constants';

@Injectable()
export class RedisService implements OnModuleInit, OnApplicationShutdown {
  constructor(
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
    config: ConfigService<AppConfiguration, true>
  ) {
    this.url = config.get('redis.url', { infer: true });
  }

  private readonly url: string;

  get client(): Redis {
    return this.redis;
  }

  async onModuleInit(): Promise<void> {
    if (this.redis.status === 'wait') {
      await this.redis.connect();
    }
    const response = await this.redis.ping();
    if (response !== 'PONG') {
      throw new Error(`Redis ping failed for ${new URL(this.url).host}`);
    }
  }

  async onApplicationShutdown(): Promise<void> {
    if (this.redis.status === 'end') return;
    await this.redis.quit();
  }
}
