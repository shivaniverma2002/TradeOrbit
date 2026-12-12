import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { PrismaModule } from '../prisma/prisma.module';
import { VendorApplicationController } from './vendor-application.controller';
import { VendorAccessService } from './vendor-access.service';
import { VendorController } from './vendor.controller';
import { VendorContextGuard } from './guards/vendor-context.guard';
import { VendorProfileService } from './vendor-profile.service';
import { VendorDashboardService } from './vendor-dashboard.service';
import { NotificationsModule } from '../notifications/notifications.module';
import { VendorNotificationsController } from '../notifications/vendor-notifications.controller';

@Module({
  imports: [AuthModule, PrismaModule, NotificationsModule],
  controllers: [VendorApplicationController, VendorController, VendorNotificationsController],
  providers: [VendorAccessService, VendorContextGuard, VendorProfileService, VendorDashboardService],
  exports: [VendorAccessService, VendorContextGuard, VendorProfileService, VendorDashboardService]
})
export class VendorModule {}