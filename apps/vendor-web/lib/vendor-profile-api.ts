import { apiRequest, apiRequestWithCsrf, getApiErrorMessage, type VendorApiError } from "./vendor-api-client";

export type { VendorApiError };
export { getApiErrorMessage };

export type VendorProfile = {
  vendorId: string;
  businessName: string;
  status: string;
  approvedAt: string | null;
  ownerUserId: string;
  isOwner: boolean;
  createdAt: string;
  updatedAt: string;
};

export type VendorProfileCompletionItem = {
  key: string;
  label: string;
  status: "COMPLETE" | "INCOMPLETE" | "NOT_IMPLEMENTED";
  required: boolean;
  note: string;
};

export type VendorProfileCompletion = {
  vendorId: string;
  completionPercent: number;
  complete: boolean;
  items: VendorProfileCompletionItem[];
  summary: string;
};

type CsrfAccess = { getCsrfToken: () => string | null; refreshCsrfToken: () => Promise<string | null> };

export async function getVendorProfile(): Promise<VendorProfile> {
  const result = await apiRequest<VendorProfile>("/vendor/profile", { method: "GET" });
  if (!result.ok) throw result.error;
  return result.data;
}

export async function getVendorProfileCompletion(): Promise<VendorProfileCompletion> {
  const result = await apiRequest<VendorProfileCompletion>("/vendor/profile/completion", { method: "GET" });
  if (!result.ok) throw result.error;
  return result.data;
}

export async function updateVendorProfile(input: { businessName: string }, csrf: CsrfAccess): Promise<VendorProfile> {
  const result = await apiRequestWithCsrf<VendorProfile>("/vendor/profile", { method: "PATCH", body: input }, csrf.getCsrfToken, csrf.refreshCsrfToken);
  if (!result.ok) throw result.error;
  return result.data;
}

export function getFieldErrors(err: unknown): Record<string, string> {
  const details = (err as VendorApiError | undefined)?.details;
  if (!details || typeof details !== "object") return {};
  const out: Record<string, string> = {};
  if (Array.isArray((details as any).message)) {
    for (const msg of (details as any).message as unknown[]) {
      if (typeof msg === "string" && msg.toLowerCase().includes("businessname")) out.businessName = msg;
    }
  }
  if (Array.isArray(details)) {
    for (const msg of details) {
      if (typeof msg === "string" && msg.toLowerCase().includes("businessname")) out.businessName = msg;
    }
  }
  if (typeof (details as any).businessName === "string") out.businessName = (details as any).businessName;
  return out;
}

