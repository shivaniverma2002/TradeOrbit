import 'reflect-metadata';
import { AdminController } from '../src/admin/admin.controller';
import { AuthController } from '../src/auth/auth.controller';
import { IS_PUBLIC_KEY, PERMISSIONS_KEY } from '../src/common/decorators/auth.decorators';

const expectedAuthPermissions: Record<string, string> = {
  logout: 'session.manage',
  csrf: 'session.manage',
  me: 'profile.read',
  requestPhoneOtp: 'profile.update',
  verifyPhoneOtp: 'profile.update',
  startMfaEnrollment: 'profile.update',
  confirmMfaEnrollment: 'profile.update',
  disableMfa: 'profile.update',
  stepUp: 'session.manage',
  changePassword: 'profile.update',
  sessions: 'session.manage',
  revokeSession: 'session.manage',
  revokeAllSessions: 'session.manage'
};

const protectedControllers = [AuthController, AdminController];
const nonRouteMethods = new Set(['principal', 'actor']);

describe('protected endpoint authorization metadata', () => {
  it.each(Object.entries(expectedAuthPermissions).map(([method, permission]) => [permission, method]))(
    'requires %s permission on auth handler %s',
    (permission, method) => {
      const handler = (AuthController.prototype as unknown as Record<string, object>)[method]!;
      expect(Reflect.getMetadata(PERMISSIONS_KEY, handler)).toEqual([permission]);
    }
  );

  it('requires explicit permissions on every protected controller handler', () => {
    for (const controller of protectedControllers) {
      const prototype = controller.prototype as unknown as Record<string, object>;
      for (const method of Object.getOwnPropertyNames(controller.prototype)) {
        if (method === 'constructor' || nonRouteMethods.has(method)) continue;
        const handler = prototype[method]!;
        if (Reflect.getMetadata(IS_PUBLIC_KEY, handler)) continue;
        expect(Reflect.getMetadata(PERMISSIONS_KEY, handler)).toBeDefined();
      }
    }
  });
});
