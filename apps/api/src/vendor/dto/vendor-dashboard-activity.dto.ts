import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';

export class VendorDashboardActivityQueryDto {
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) page?: number = 1;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(50) pageSize?: number = 10;
}

export class VendorDashboardActivityItemDto {
  @ApiProperty() orderId!: string;
  @ApiProperty() orderNumber!: string;
  @ApiProperty() status!: string;
  @ApiProperty() paymentStatus!: string;
  @ApiProperty() currency!: string;
  @ApiProperty() vendorItemCount!: number;
  @ApiProperty() vendorSubtotalAmount!: string;
  @ApiProperty() placedAt!: Date;
}

export class VendorDashboardActivityResponseDto {
  @ApiProperty() vendorId!: string;
  @ApiProperty() available!: boolean;
  @ApiPropertyOptional() note?: string;
  @ApiProperty({ type: [VendorDashboardActivityItemDto] }) items!: VendorDashboardActivityItemDto[];
  @ApiProperty() page!: number;
  @ApiProperty() pageSize!: number;
  @ApiProperty() total!: number;
  @ApiProperty() totalPages!: number;
}
