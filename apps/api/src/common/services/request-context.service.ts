import { Injectable } from '@nestjs/common';
import { AsyncLocalStorage } from 'async_hooks';

export interface RequestContext {
  requestId: string;
  ipHash?: string;
  userAgentHash?: string;
  actorUserId?: string;
  actorRoleCodes: string[];
}

@Injectable()
export class RequestContextService {
  private readonly storage = new AsyncLocalStorage<RequestContext>();

  run(context: RequestContext, next: () => void): void {
    this.storage.run(context, next);
  }

  get(): RequestContext | undefined {
    return this.storage.getStore();
  }

  update(patch: Partial<RequestContext>): void {
    const current = this.storage.getStore();
    if (current) Object.assign(current, patch);
  }
}
