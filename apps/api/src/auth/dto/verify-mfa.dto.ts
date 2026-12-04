import { IsString, Length } from 'class-validator';

export class VerifyMfaDto {
  @IsString()
  @Length(20, 256)
  challengeToken!: string;

  @IsString()
  @Length(6, 8)
  code!: string;
}
