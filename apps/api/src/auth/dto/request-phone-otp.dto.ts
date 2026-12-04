import { Transform } from 'class-transformer';
import { IsString, Matches } from 'class-validator';

export class RequestPhoneOtpDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().replace(/[^+\d]/g, '') : value))
  @IsString()
  @Matches(/^\+?[1-9]\d{6,14}$/)
  phone!: string;
}
