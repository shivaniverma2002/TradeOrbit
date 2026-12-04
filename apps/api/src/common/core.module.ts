import { Global, MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { AuditService } from './services/audit.service';
import { CsrfService } from './services/csrf.service';
import { CryptoService } from './services/crypto.service';
import { NotificationService } from './services/notification.service';
import { RateLimitService } from './services/rate-limit.service';
import { RequestContextMiddleware } from './middleware/request-context.middleware';
import { RequestContextService } from './services/request-context.service';
import { TokenHashService } from './services/token-hash.service';
import { ResponseEnvelopeInterceptor } from './interceptors/response-envelope.interceptor';

@Global()
@Module({
  providers: [
    AuditService,
    CsrfService,
    CryptoService,
    NotificationService,
    RateLimitService,
    RequestContextService,
    TokenHashService,
    {
      provide: APP_INTERCEPTOR,
      useClass: ResponseEnvelopeInterceptor
    }
  ],
  exports: [
    AuditService,
    CsrfService,
    CryptoService,
    NotificationService,
    RateLimitService,
    RequestContextService,
    TokenHashService
  ]
})
export class CoreModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(RequestContextMiddleware).forRoutes('*');
  }
}
