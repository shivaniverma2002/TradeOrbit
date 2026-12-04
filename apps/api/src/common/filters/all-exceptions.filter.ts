import {
  ArgumentsHost,
  BadRequestException,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
  NotFoundException
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { ErrorCode, ErrorCodeValue } from '../errors/error-codes';
import { RequestContextService } from '../services/request-context.service';

interface ErrorPayload {
  code: ErrorCodeValue;
  message: string;
  details?: unknown;
  requestId: string;
  timestamp: string;
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  constructor(private readonly context: RequestContextService) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const response = http.getResponse<Response>();
    const request = http.getRequest<Request & { requestId?: string }>();
    const requestId = this.context.get()?.requestId ?? request.requestId ?? 'unknown';
    const status = this.statusFor(exception);
    const body = this.bodyFor(exception, status, requestId);

    if (status >= HttpStatus.INTERNAL_SERVER_ERROR) {
      this.logger.error(`Unhandled request failure ${request.method} ${request.path}`);
    }

    response.status(status).json({ error: body });
  }

  private statusFor(exception: unknown): number {
    if (exception instanceof HttpException) return exception.getStatus();
    return HttpStatus.INTERNAL_SERVER_ERROR;
  }

  private bodyFor(exception: unknown, status: number, requestId: string): ErrorPayload {
    const timestamp = new Date().toISOString();
    if (exception instanceof HttpException) {
      const response = exception.getResponse();
      if (typeof response === 'object' && response !== null) {
        const value = response as Record<string, unknown>;
        const code = typeof value.code === 'string' ? (value.code as ErrorCodeValue) : this.defaultCode(status);
        return {
          code,
          message: typeof value.message === 'string' ? value.message : 'Request could not be completed.',
          details: Array.isArray(value.message)
            ? value.message
            : typeof value.details === 'object'
              ? value.details
              : undefined,
          requestId,
          timestamp
        };
      }
      return {
        code: this.defaultCode(status),
        message: typeof response === 'string' ? response : 'Request could not be completed.',
        requestId,
        timestamp
      };
    }
    return {
      code: ErrorCode.INTERNAL_ERROR,
      message: 'Request could not be completed.',
      requestId,
      timestamp
    };
  }

  private defaultCode(status: number): ErrorCodeValue {
    if (status === HttpStatus.BAD_REQUEST) return ErrorCode.VALIDATION_FAILED;
    if (status === HttpStatus.NOT_FOUND) return ErrorCode.NOT_FOUND;
    if (status === HttpStatus.METHOD_NOT_ALLOWED) return ErrorCode.METHOD_NOT_ALLOWED;
    if (status === HttpStatus.UNAUTHORIZED) return ErrorCode.AUTH_SESSION_INVALID;
    if (status === HttpStatus.FORBIDDEN) return ErrorCode.AUTHZ_FORBIDDEN;
    if (status === HttpStatus.SERVICE_UNAVAILABLE) return ErrorCode.DEPENDENCY_UNAVAILABLE;
    return ErrorCode.INTERNAL_ERROR;
  }
}
