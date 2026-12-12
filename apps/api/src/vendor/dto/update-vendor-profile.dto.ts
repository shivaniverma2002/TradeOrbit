import { Transform } from 'class-transformer';
import { IsString, MaxLength, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateVendorProfileDto {
  /**
   * Only vendor-editable business profile field that exists in schema today.
   * Admin-controlled fields (status, approvedAt, owner identity, roles/verification) are excluded.
   */
  @ApiProperty({ description: 'Business display name', minLength: 2, maxLength: 160 })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(2)
  @MaxLength(160)
  businessName!: string;
}
