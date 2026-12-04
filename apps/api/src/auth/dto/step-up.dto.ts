import { IsOptional, IsString, Length, MaxLength, MinLength } from 'class-validator';

export class StepUpDto {
  @IsString()
  @MinLength(1)
  @MaxLength(128)
  password!: string;

  @IsOptional()
  @IsString()
  @Length(6, 8)
  code?: string;
}
