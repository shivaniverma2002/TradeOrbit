import { Injectable } from '@nestjs/common';
import { AuditLog, AuditOutcome, Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { RequestContextService } from './request-context.service';

export interface AuditRecordInput {
  actorUserId?: string;
  actorRoleCode?: string;
  action: string;
  targetType: string;
  targetId?: string;
  outcome: AuditOutcome;
  reasonCode?: string;
  metadata?: Record<string, unknown>;
  correlationId?: string;
  ipHash?: string;
  userAgentHash?: string;
  occurredAt?: Date;
}

const REDACT_KEY = /(password|passwd|token|secret|credential|cookie|authorization|csrf|otp|recovery|cardnumber|cvv)/i;

function redact(value: unknown, depth = 0): unknown {
  if (depth > 4) return '[redacted]';
  if (value === null || value === undefined) return value;
  if (typeof value === 'string') return value.length > 512 ? '[truncated]' : value;
  if (typeof value === 'number' || typeof value === 'boolean') return value;
  if (value instanceof Date) return value.toISOString();
  if (Array.isArray(value)) return value.map((entry) => redact(entry, depth + 1));
  if (typeof value === 'object') {
    const result: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
      result[key] = REDACT_KEY.test(key) ? '[redacted]' : redact(entry, depth + 1);
    }
    return result;
  }
  return '[redacted]';
}

@Injectable()
export class AuditService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly context: RequestContextService
  ) {}

  async record(input: AuditRecordInput): Promise<AuditLog> {
    const current = this.context.get();
    const metadata = input.metadata ? (redact(input.metadata) as Prisma.InputJsonValue) : undefined;
    return this.prisma.auditLog.create({
      data: {
        actorUserId: input.actorUserId ?? current?.actorUserId,
        actorRoleCode: input.actorRoleCode ?? current?.actorRoleCodes[0],
        action: input.action,
        targetType: input.targetType,
        targetId: input.targetId,
        outcome: input.outcome,
        reasonCode: input.reasonCode,
        metadata,
        correlationId: input.correlationId ?? current?.requestId,
        ipHash: input.ipHash ?? current?.ipHash,
        userAgentHash: input.userAgentHash ?? current?.userAgentHash,
        occurredAt: input.occurredAt
      }
    });
  }
}
