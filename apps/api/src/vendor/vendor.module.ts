import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { VendorApplicationController } from './vendor-application.controller';

@Module({
  imports: [AuthModule],
  controllers: [VendorApplicationController]
})
export class VendorModule {}
