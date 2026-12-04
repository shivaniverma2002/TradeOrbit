import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../common/decorators/auth.decorators';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';

@ApiTags('Health')
@Public()
@Controller('health')
export class HealthController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService
  ) {}

  @Get()
  @ApiOperation({ summary: 'Liveness probe' })
  live(): { status: 'ok' } {
    return { status: 'ok' };
  }

  @Get('ready')
  @ApiOperation({ summary: 'Readiness probe for PostgreSQL and Redis' })
  async ready(): Promise<{ status: 'ok'; checks: { database: boolean; redis: boolean } }> {
    await this.prisma.$queryRaw`SELECT 1`;
    const ping = await this.redis.client.ping();
    return { status: 'ok', checks: { database: true, redis: ping === 'PONG' } };
  }
}
