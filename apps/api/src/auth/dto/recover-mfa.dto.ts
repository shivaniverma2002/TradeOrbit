import { IsString, Length } from 'class-validator';

export class RecoverMfaDto {
  @IsString()
  @Length(20, 256)
  challengeToken!: string;

  @IsString()
  @Length(10, 32)
  recoveryCode!: string;
}
