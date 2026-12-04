import { Body, Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Public } from '../common/decorators/auth.decorators';
import { AuthService } from '../auth/auth.service';
import { VendorApplicationDto } from '../auth/dto/vendor-application.dto';

@ApiTags('Vendor Identity')
@Controller('vendor')
export class VendorApplicationController {
  constructor(private readonly auth: AuthService) {}

  @Public()
  @Post('applications')
  @ApiOperation({ summary: 'Submit a vendor application without granting vendor access' })
  @ApiResponse({ status: 201, description: 'Application submitted' })
  apply(@Body() dto: VendorApplicationDto) {
    return this.auth.registerVendorApplication(dto);
  }
}
