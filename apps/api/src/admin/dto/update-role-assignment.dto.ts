import { IsEnum } from 'class-validator';
import { UserRoleStatus } from '@prisma/client';

export class UpdateRoleAssignmentDto {
  @IsEnum(UserRoleStatus)
  status!: UserRoleStatus;
}
