import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class VendorDashboardMetricDto {
  @ApiProperty() key!: string;
  @ApiProperty() label!: string;
  @ApiProperty() available!: boolean;
  @ApiPropertyOptional({ type: Number, nullable: true }) value!: number | null;
  @ApiPropertyOptional() note?: string;
}

export class VendorDashboardOverviewResponseDto {
  @ApiProperty() vendorId!: string;
  @ApiProperty() generatedAt!: string;
  @ApiProperty({ type: [VendorDashboardMetricDto] }) metrics!: VendorDashboardMetricDto[];
}
