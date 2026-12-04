import { Module } from '@nestjs/common';
import { CustomerProfileController } from './customer-profile.controller';
import { CustomerProfileService } from './customer-profile.service';

@Module({
  controllers: [CustomerProfileController],
  providers: [CustomerProfileService]
})
export class CustomerProfileModule {
  /**
   * Declares the Customer Profile module wiring for NestJS dependency injection.
   *
   * Important input:
   * - None. NestJS uses the @Module metadata to register controller/provider classes.
   *
   * Step by step:
   * 1. NestJS reads the module metadata at application startup.
   * 2. It registers CustomerProfileController to handle `/api/v1/me` routes.
   * 3. It registers CustomerProfileService so the controller can be instantiated.
   *
   * Expected output:
   * - A module class that can be imported by AppModule.
   *
   * Errors/limitations/side effects:
   * - No runtime behavior by itself; misconfiguration would surface during app bootstrap.
   */
}
