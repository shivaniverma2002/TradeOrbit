import { HttpException } from '@nestjs/common';
import { ErrorCodeValue } from './error-codes';

export class AppException extends HttpException {
  constructor(
    status: number,
    readonly code: ErrorCodeValue,
    message: string,
    readonly details?: Record<string, unknown>
  ) {
    super({ code, message, details }, status);
  }
}
