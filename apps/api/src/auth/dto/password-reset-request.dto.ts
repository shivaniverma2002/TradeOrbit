import { IsString, MaxLength, MinLength } from 'class-validator';

export class PasswordResetRequestDto {
  @IsString()
  @MinLength(3)
  @MaxLength(254)
  identifier!: string;
}
