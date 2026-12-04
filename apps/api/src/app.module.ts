import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { AdminModule } from './admin/admin.module';
import { AuthModule } from './auth/auth.module';
import { SessionModule } from './auth/session.module';
import { CoreModule } from './common/core.module';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { SecurityModule } from './common/security.module';
import { AppConfigModule } from './config/app-config.module';
import { CustomerProfileModule } from './customer-profile/customer-profile.module';
import { HealthModule } from './health/health.module';
import { IdentityModule } from './identity/identity.module';
import { PrismaModule } from './prisma/prisma.module';
import { RedisModule } from './redis/redis.module';
import { VendorModule } from './vendor/vendor.module';

@Module({
  imports: [
    AppConfigModule,
    PrismaModule,
    RedisModule,
    CoreModule,
    SessionModule,
    IdentityModule,
    SecurityModule,
    AuthModule,
    CustomerProfileModule,
    AdminModule,
    VendorModule,
    HealthModule
  ],
  providers: [
    {
      provide: APP_FILTER,
      useClass: AllExceptionsFilter
    }
  ]
})
export class AppModule {}
