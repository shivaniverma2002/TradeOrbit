import { Module } from '@nestjs/common';
import { SessionModule } from '../auth/session.module';
import { IdentityModule } from '../identity/identity.module';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';

@Module({
  imports: [IdentityModule, SessionModule],
  controllers: [AdminController],
  providers: [AdminService]
})
export class AdminModule {}
