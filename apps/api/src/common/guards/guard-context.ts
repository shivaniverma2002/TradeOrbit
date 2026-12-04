import { ExecutionContext } from '@nestjs/common';
import { Request } from 'express';
import { AuthPrincipal } from '../../auth/interfaces/auth-principal';

export interface RequestWithAuth extends Request {
  auth?: AuthPrincipal;
  requestId?: string;
}

export function handlerMetadata<T>(context: ExecutionContext, key: string): T | undefined {
  const handler = context.getHandler();
  const controller = context.getClass();
  return Reflect.getMetadata(key, handler) ?? Reflect.getMetadata(key, controller);
}

export function requestOf(context: ExecutionContext): RequestWithAuth {
  return context.switchToHttp().getRequest<RequestWithAuth>();
}
