export interface AuthPrincipal {
  userId: string;
  sessionId: string;
  familyId: string;
  sessionTokenHash: string;
  roleCodes: string[];
  permissions: string[];
  vendorIds: string[];
  roleVersion: number;
  restricted: boolean;
  mfaSatisfied: boolean;
  mfaRequired: boolean;
  stepUpUntil?: Date;
  csrfTokenHash: string;
  expiresAt: Date;
  absoluteExpiresAt: Date;
}
