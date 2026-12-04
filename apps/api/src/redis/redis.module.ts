import { Global, Module, Provider } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
import { AppConfiguration } from '../config/configuration';
import { REDIS_CLIENT } from './redis.constants';
import { RedisService } from './redis.service';

const redisProvider: Provider = {
  provide: REDIS_CLIENT,
  inject: [ConfigService],
  useFactory: (config: ConfigService<AppConfiguration, true>): Redis => {
    return new Redis(config.get('redis.url', { infer: true }), {
      enableOfflineQueue: false,
      maxRetriesPerRequest: 2,
      lazyConnect: true
    });
  }
};

@Global()
@Module({
  providers: [redisProvider, RedisService],
  exports: [redisProvider, RedisService]
})
export class RedisModule {}
