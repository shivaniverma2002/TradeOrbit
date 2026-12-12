import { ApiProperty } from '@nestjs/swagger';

export class VendorProfileDto {
  @ApiProperty() vendorId!: string;
  @ApiProperty() businessName!: string;
  @ApiProperty() status!: string;
  @ApiProperty({ type: String, nullable: true, format: 'date-time' }) approvedAt!: Date | null;
  @ApiProperty() ownerUserId!: string;
  @ApiProperty() isOwner!: boolean;
  @ApiProperty() createdAt!: Date;
  @ApiProperty() updatedAt!: Date;
}
