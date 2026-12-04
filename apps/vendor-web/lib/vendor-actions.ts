import type {
  BusinessHour,
  PortalProduct,
  StorePolicy,
  StoreProfile,
  VendorSnapshot
} from "./vendor-types";

export function nextPreviewId(prefix: string, existingIds: string[]): string {
  const usedIds = new Set(existingIds);
  let index = 1;

  while (usedIds.has(`${prefix}-${index}`)) {
    index += 1;
  }

  return `${prefix}-${index}`;
}

export function updateStoreProfileSnapshot(
  snapshot: VendorSnapshot,
  patch: Partial<StoreProfile>
): VendorSnapshot {
  return {
    ...snapshot,
    storeProfile: {
      ...snapshot.storeProfile,
      ...patch
    }
  };
}

export function updateStorePolicySnapshot(
  snapshot: VendorSnapshot,
  id: string,
  patch: Partial<StorePolicy>
): VendorSnapshot {
  return {
    ...snapshot,
    storePolicies: snapshot.storePolicies.map((policy) =>
      policy.id === id ? { ...policy, ...patch } : policy
    )
  };
}

export function updateBusinessHourSnapshot(
  snapshot: VendorSnapshot,
  id: string,
  patch: Partial<BusinessHour>
): VendorSnapshot {
  return {
    ...snapshot,
    businessHours: snapshot.businessHours.map((hour) =>
      hour.id === id ? { ...hour, ...patch } : hour
    )
  };
}

export function acknowledgeBankReferenceSnapshot(snapshot: VendorSnapshot): VendorSnapshot {
  return {
    ...snapshot,
    bankReferencePreview: {
      ...snapshot.bankReferencePreview,
      acknowledged: true
    }
  };
}

export function upsertProductSnapshot(
  snapshot: VendorSnapshot,
  product: PortalProduct
): VendorSnapshot {
  const existingIndex = snapshot.products.findIndex((item) => item.id === product.id);

  if (existingIndex === -1) {
    return {
      ...snapshot,
      products: [product, ...snapshot.products]
    };
  }

  return {
    ...snapshot,
    products: snapshot.products.map((item) => (item.id === product.id ? product : item))
  };
}
