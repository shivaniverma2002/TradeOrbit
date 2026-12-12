import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class VendorDashboardProductsResponseDto {
  @ApiProperty() vendorId!: string;
  @ApiProperty() available!: boolean;
  @ApiPropertyOptional() note?: string;
  @ApiProperty() totalProducts!: number | null;
  @ApiProperty() activeProducts!: number | null;
  @ApiProperty() draftProducts!: number | null;
  @ApiProperty() outOfStockProducts!: number | null;
}
