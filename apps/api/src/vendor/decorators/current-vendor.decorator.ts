import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { RequestWithVendorContext } from '../guards/vendor-context.guard';

/**
 * Reads the validated vendor context attached by VendorContextGuard.
 * Controllers should use this instead of trusting client-supplied vendor ids.
 */
export const CurrentVendor = createParamDecorator((_data: unknown, ctx: ExecutionContext) => {
  const req = ctx.switchToHttp().getRequest<RequestWithVendorContext>();
  return req.vendorContext;
});
