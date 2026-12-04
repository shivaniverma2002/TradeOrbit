"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  acknowledgeBankReferenceSnapshot,
  updateBusinessHourSnapshot,
  updateStorePolicySnapshot,
  updateStoreProfileSnapshot,
  upsertProductSnapshot
} from "./vendor-actions";
import { sampleVendorSnapshot } from "./vendor-sample-data";
import type { BusinessHour, PortalProduct, StorePolicy, StoreProfile, VendorSnapshot } from "./vendor-types";

interface VendorStoreValue {
  snapshot: VendorSnapshot;
  readNotificationIds: string[];
  unreadCount: number;
  markNotificationRead: (id: string) => void;
  updateStoreProfile: (patch: Partial<StoreProfile>) => void;
  updateStorePolicy: (id: string, patch: Partial<StorePolicy>) => void;
  updateBusinessHour: (id: string, patch: Partial<BusinessHour>) => void;
  acknowledgeBankReference: () => void;
  saveProduct: (product: PortalProduct) => void;
}

const VendorStoreContext = createContext<VendorStoreValue | null>(null);

export function VendorStoreProvider({
  children,
  initialSnapshot = sampleVendorSnapshot
}: Readonly<{ children: ReactNode; initialSnapshot?: VendorSnapshot }>) {
  const [snapshot, setSnapshot] = useState<VendorSnapshot>(initialSnapshot);
  const [readNotificationIds, setReadNotificationIds] = useState<string[]>([]);

  const applySnapshot = useCallback((updater: (current: VendorSnapshot) => VendorSnapshot) => {
    setSnapshot((current) => updater(current));
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setReadNotificationIds((current) => (current.includes(id) ? current : [...current, id]));
  }, []);

  const updateStoreProfile = useCallback(
    (patch: Partial<StoreProfile>) => applySnapshot((current) => updateStoreProfileSnapshot(current, patch)),
    [applySnapshot]
  );

  const updateStorePolicy = useCallback(
    (id: string, patch: Partial<StorePolicy>) => applySnapshot((current) => updateStorePolicySnapshot(current, id, patch)),
    [applySnapshot]
  );

  const updateBusinessHour = useCallback(
    (id: string, patch: Partial<BusinessHour>) =>
      applySnapshot((current) => updateBusinessHourSnapshot(current, id, patch)),
    [applySnapshot]
  );

  const acknowledgeBankReference = useCallback(
    () => applySnapshot((current) => acknowledgeBankReferenceSnapshot(current)),
    [applySnapshot]
  );

  const saveProduct = useCallback(
    (product: PortalProduct) => applySnapshot((current) => upsertProductSnapshot(current, product)),
    [applySnapshot]
  );

  const value = useMemo<VendorStoreValue>(() => {
    const unreadCount = snapshot.notifications.filter(
      (notification) => !notification.read && !readNotificationIds.includes(notification.id)
    ).length;

    return {
      snapshot,
      readNotificationIds,
      unreadCount,
      markNotificationRead,
      updateStoreProfile,
      updateStorePolicy,
      updateBusinessHour,
      acknowledgeBankReference,
      saveProduct
    };
  }, [
    snapshot,
    readNotificationIds,
    markNotificationRead,
    updateStoreProfile,
    updateStorePolicy,
    updateBusinessHour,
    acknowledgeBankReference,
    saveProduct
  ]);

  return <VendorStoreContext.Provider value={value}>{children}</VendorStoreContext.Provider>;
}

export function useVendorStore(): VendorStoreValue {
  const value = useContext(VendorStoreContext);

  if (!value) {
    throw new Error("VendorStoreProvider is required for the vendor portal preview.");
  }

  return value;
}
