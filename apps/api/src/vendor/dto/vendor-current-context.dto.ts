import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class VendorCurrentContextDto {
  @ApiProperty({ description: 'Current vendor id in context' })
  vendorId!: string;

  @ApiProperty({ description: 'Vendor business display name' })
  businessName!: string;

  @ApiProperty({ description: 'Vendor account status' })
  status!: string;

  @ApiPropertyOptional({ description: 'When vendor was approved (if approved)', nullable: true, type: String, format: 'date-time' })
  approvedAt!: Date | null;

  @ApiProperty({ description: 'Owner user id for this vendor' })
  ownerUserId!: string;

  @ApiProperty({ description: 'Whether the current authenticated user is the vendor owner' })
  isOwner!: boolean;

  @ApiProperty({ description: 'Effective role codes for the current authenticated user in this vendor context' })
  roleCodes!: string[];

  @ApiProperty({ description: 'Effective permissions for the current authenticated user in this vendor context' })
  permissions!: string[];
}
