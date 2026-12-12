import { ApiProperty } from '@nestjs/swagger';

export class VendorProfileCompletionItemDto {
  @ApiProperty() key!: string;
  @ApiProperty() label!: string;
  @ApiProperty({ enum: ['COMPLETE', 'INCOMPLETE', 'NOT_IMPLEMENTED'] }) status!: 'COMPLETE' | 'INCOMPLETE' | 'NOT_IMPLEMENTED';
  @ApiProperty() required!: boolean;
  @ApiProperty() note!: string;
}

export class VendorProfileCompletionDto {
  @ApiProperty() vendorId!: string;
  @ApiProperty() completionPercent!: number;
  @ApiProperty() complete!: boolean;
  @ApiProperty({ type: [VendorProfileCompletionItemDto] }) items!: VendorProfileCompletionItemDto[];
  @ApiProperty() summary!: string;
}
