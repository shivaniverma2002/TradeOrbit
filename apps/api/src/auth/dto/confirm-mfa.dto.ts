import { IsString, Length } from 'class-validator';

export class ConfirmMfaDto {
  @IsString()
  @Length(6, 8)
  code!: string;
}
