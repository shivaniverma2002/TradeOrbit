export type FieldErrors = Record<string, string | undefined>;

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^\+?[1-9]\d{6,14}$/;
const documentPattern = /^[A-Za-z0-9-]{6,40}$/;

export function isEmailLike(value: string): boolean {
  return value.includes("@");
}

export function validateIdentifier(value: string): string | undefined {
  const identifier = value.trim();
  if (!identifier) return "Enter your email address or phone number.";
  if (identifier.length < 3 || identifier.length > 254) return "Use between 3 and 254 characters.";
  if (isEmailLike(identifier) && !emailPattern.test(identifier)) return "Enter a valid email address.";
  if (!isEmailLike(identifier) && !phonePattern.test(identifier)) return "Enter a valid phone number.";
  return undefined;
}

export function validatePassword(value: string): string | undefined {
  if (!value) return "Enter your password.";
  if (value.length > 128) return "Password must be 128 characters or fewer.";
  return undefined;
}

export function validateLogin(values: { identifier: string; password: string }): FieldErrors {
  return {
    identifier: validateIdentifier(values.identifier),
    password: validatePassword(values.password)
  };
}

export function validateForgotPassword(values: { identifier: string }): FieldErrors {
  return { identifier: validateIdentifier(values.identifier) };
}

export function validateRegistration(values: {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  businessName: string;
  consentAccepted: boolean;
}): FieldErrors {
  const errors: FieldErrors = {};
  if (!values.firstName.trim()) errors.firstName = "Enter your first name.";
  else if (values.firstName.trim().length > 80) errors.firstName = "Use 80 characters or fewer.";
  if (!values.lastName.trim()) errors.lastName = "Enter your last name.";
  else if (values.lastName.trim().length > 80) errors.lastName = "Use 80 characters or fewer.";

  const email = values.email.trim();
  if (!email) errors.email = "Enter your email address.";
  else if (!emailPattern.test(email)) errors.email = "Enter a valid email address.";
  else if (email.length > 254) errors.email = "Use 254 characters or fewer.";

  const phone = values.phone.trim();
  if (!phone) errors.phone = "Enter your phone number.";
  else if (!phonePattern.test(phone)) errors.phone = "Use digits only, optionally starting with +.";

  if (!values.password) errors.password = "Create a password.";
  else if (values.password.length < 12) errors.password = "Use at least 12 characters.";
  else if (values.password.length > 128) errors.password = "Use 128 characters or fewer.";

  if (!values.confirmPassword) errors.confirmPassword = "Confirm your password.";
  else if (values.confirmPassword !== values.password) errors.confirmPassword = "Passwords do not match.";

  const businessName = values.businessName.trim();
  if (!businessName) errors.businessName = "Enter your business name.";
  else if (businessName.length < 2 || businessName.length > 160) errors.businessName = "Use between 2 and 160 characters.";

  if (!values.consentAccepted) errors.consentAccepted = "Accept the terms to continue.";
  return errors;
}

export function validateBusiness(values: {
  legalName: string;
  country: string;
  businessType: string;
  registrationNumber: string;
  contactName: string;
  contactEmail: string;
}): FieldErrors {
  const errors: FieldErrors = {};
  if (!values.legalName.trim()) errors.legalName = "Enter the registered legal name.";
  if (!values.country.trim()) errors.country = "Enter the country of registration.";
  if (!values.businessType) errors.businessType = "Select a business type.";
  if (!values.registrationNumber.trim()) errors.registrationNumber = "Enter the registration number.";
  if (!values.contactName.trim()) errors.contactName = "Enter an authorized contact name.";
  errors.contactEmail = emailPattern.test(values.contactEmail.trim()) ? undefined : "Enter a valid contact email.";
  return errors;
}

export function validateKyc(values: {
  taxId: string;
  documentType: string;
  documentNumber: string;
  documentCountry: string;
  representativeName: string;
  acceptsVerification: boolean;
}): FieldErrors {
  const errors: FieldErrors = {};
  if (!values.taxId.trim()) errors.taxId = "Enter your tax identification number.";
  if (!values.documentType) errors.documentType = "Select a document type.";
  const documentNumber = values.documentNumber.trim();
  if (!documentNumber) errors.documentNumber = "Enter the document number.";
  else if (!documentPattern.test(documentNumber)) errors.documentNumber = "Use 6 to 40 letters, numbers or hyphens.";
  if (!values.documentCountry.trim()) errors.documentCountry = "Enter the issuing country.";
  if (!values.representativeName.trim()) errors.representativeName = "Enter the authorized representative name.";
  if (!values.acceptsVerification) errors.acceptsVerification = "Confirm that the details are accurate.";
  return errors;
}

export function validateMfa(values: { code: string; recoveryCode: string }, method: "code" | "recovery"): FieldErrors {
  const errors: FieldErrors = {};
  if (method === "code") {
    const code = values.code.trim();
    if (!code) errors.code = "Enter the 6-digit code.";
    else if (!/^\d{6}$/.test(code)) errors.code = "Enter a valid 6-digit code.";
  } else {
    const recovery = values.recoveryCode.trim();
    if (!recovery) errors.recoveryCode = "Enter a recovery code.";
    else if (recovery.length < 10 || recovery.length > 128) errors.recoveryCode = "Use a valid recovery code.";
  }
  return errors;
}

export function hasErrors(errors: FieldErrors): boolean {
  return Object.values(errors).some(Boolean);
}
