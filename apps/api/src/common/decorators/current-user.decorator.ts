import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { RequestWithAuth } from '../guards/guard-context';

/** Extracts authenticated principal set by SessionAuthGuard. */
export const CurrentUser = createParamDecorator((_data: unknown, ctx: ExecutionContext) => {
  const req = ctx.switchToHttp().getRequest<RequestWithAuth>();
  return req.auth;
});
