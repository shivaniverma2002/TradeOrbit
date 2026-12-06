import 'reflect-metadata';
import { ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { AuthController } from '../src/auth/auth.controller';
import { AuthService } from '../src/auth/auth.service';
import { VendorApplicationController } from '../src/vendor/vendor-application.controller';
import { RegisterDto } from '../src/auth/dto/register.dto';
import { VendorApplicationDto } from '../src/auth/dto/vendor-application.dto';
import { VerificationService } from '../src/auth/verification.service';
import { MfaService } from '../src/auth/mfa.service';
import { SessionService } from '../src/auth/session.service';

/**
 * Safe HTTP/DTO boundary tests (no DB/Redis/reset helpers).
 *
 * Why this file exists:
 * - The real app uses a global ValidationPipe in main.ts. DTO validation happens before
 *   controller/service execution. This test proves that accepted boundary with a tiny Nest
 *   test app and mocked AuthService, so no database/Redis is touched.
 * - This also documents the accepted limitation: invalid-consent DTO requests are rejected
 *   before AuthService, so they do not consume service-level rate-limit quota.
 */
describe('registration HTTP/DTO validation boundary', () => {
  const validRegister = {
    firstName: 'Ada',
    lastName: 'Lovelace',
    email: 'ada@example.com',
    phone: '+15550100001',
    password: 'correct-horse-battery',
    confirmPassword: 'correct-horse-battery',
    consentAccepted: true
  };

  const validVendor = { ...validRegister, businessName: 'Ada Systems' };

  it('RegisterDto rejects consentAccepted=false', async () => {
    // DTO rule is intentional: consent must be explicit before any service work.
    const dto = plainToInstance(RegisterDto, { ...validRegister, consentAccepted: false });
    const errors = await validate(dto);
    expect(errors.some((e) => e.property === 'consentAccepted')).toBe(true);
  });

  it('VendorApplicationDto rejects consentAccepted=false', async () => {
    // Vendor applications inherit the same consent rule as customer registration.
    const dto = plainToInstance(VendorApplicationDto, { ...validVendor, consentAccepted: false });
    const errors = await validate(dto);
    expect(errors.some((e) => e.property === 'consentAccepted')).toBe(true);
  });

  it('invalid DTO requests do not reach controller/service; valid request does', async () => {
    // Manual call counters avoid jest.fn() ESM issues and make execution observable.
    const calls = { register: 0, vendor: 0 };
    const authService = {
      register: async () => {
        calls.register += 1;
        return { ok: true };
      },
      registerVendorApplication: async () => {
        calls.vendor += 1;
        return { ok: true };
      }
    };

    const moduleRef = await Test.createTestingModule({
      controllers: [AuthController, VendorApplicationController],
      providers: [
        { provide: AuthService, useValue: authService },
        // Other AuthController deps are not used by register() but Nest still resolves them.
        { provide: VerificationService, useValue: {} },
        { provide: MfaService, useValue: {} },
        { provide: SessionService, useValue: {} }
      ]
    }).compile();

    const app = moduleRef.createNestApplication();
    // Same validation boundary as main.ts (DTO-first).
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        forbidUnknownValues: true,
        transform: true,
        transformOptions: { enableImplicitConversion: false }
      })
    );
    await app.init();
    const server = app.getHttpServer();

    // Invalid consent: ValidationPipe rejects before controller/service.
    await request(server).post('/auth/register').send({ ...validRegister, consentAccepted: false }).expect(400);
    await request(server).post('/vendor/applications').send({ ...validVendor, consentAccepted: false }).expect(400);
    // Malformed email: also rejected before controller/service.
    await request(server).post('/auth/register').send({ ...validRegister, email: 'not-an-email' }).expect(400);

    expect(calls.register).toBe(0);
    expect(calls.vendor).toBe(0);

    // Valid DTO reaches service (rate limiting/DB logic would run inside real service).
    await request(server).post('/auth/register').send(validRegister).expect(201);
    await request(server).post('/vendor/applications').send(validVendor).expect(201);
    expect(calls.register).toBe(1);
    expect(calls.vendor).toBe(1);

    await app.close();
  });
});
