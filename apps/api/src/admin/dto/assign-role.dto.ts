import { IsDateString, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class AssignRoleDto {
  @IsString()
  @MinLength(1)
  @MaxLength(64)
  userId!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(64)
  roleCode!: string;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  vendorId?: string;

  @IsOptional()
  @IsDateString()
  expiresAt?: string;
}
