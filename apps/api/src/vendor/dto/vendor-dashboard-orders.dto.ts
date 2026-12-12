import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class VendorDashboardOrdersResponseDto {
  @ApiProperty() vendorId!: string;
  @ApiProperty() available!: boolean;
  @ApiPropertyOptional() note?: string;
  @ApiProperty() totalOrders!: number | null;
  @ApiProperty() pendingPaymentOrders!: number | null;
  @ApiProperty() confirmedOrders!: number | null;
  @ApiProperty() cancelledOrExpiredOrders!: number | null;
}
