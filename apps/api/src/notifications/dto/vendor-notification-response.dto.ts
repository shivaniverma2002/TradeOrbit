import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class VendorNotificationItemDto {
  @ApiProperty() id!: string;
  @ApiProperty() vendorId!: string;
  @ApiProperty() type!: string;
  @ApiProperty() title!: string;
  @ApiProperty() message!: string;
  @ApiPropertyOptional({ type: String, nullable: true }) readAt!: Date | null;
  @ApiPropertyOptional({ type: String, nullable: true }) relatedEntityType!: string | null;
  @ApiPropertyOptional({ type: String, nullable: true }) relatedEntityId!: string | null;
  @ApiProperty() createdAt!: Date;
}

export class VendorNotificationListResponseDto {
  @ApiProperty({ type: [VendorNotificationItemDto] }) items!: VendorNotificationItemDto[];
  @ApiProperty() page!: number;
  @ApiProperty() pageSize!: number;
  @ApiProperty() total!: number;
  @ApiProperty() totalPages!: number;
}

export class VendorNotificationUnreadCountDto {
  @ApiProperty() unreadCount!: number;
}
