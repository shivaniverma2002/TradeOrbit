"use client";

import { createContext, useContext, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { applyStockAdjustmentSnapshot } from "@/lib/inventory-actions";
import { sampleInventorySnapshot } from "@/lib/inventory-sample-data";
import type {
  InventorySnapshot,
  StockAdjustmentInput,
} from "@/lib/inventory-types";

interface InventoryStoreValue {
  snapshot: InventorySnapshot;
  applyStockAdjustment: (input: StockAdjustmentInput) => void;
}

const InventoryStoreContext = createContext<InventoryStoreValue | null>(null);

export function InventoryStoreProvider({
  children,
  initialSnapshot = sampleInventorySnapshot,
}: Readonly<{ children: ReactNode; initialSnapshot?: InventorySnapshot }>) {
  const [snapshot, setSnapshot] = useState<InventorySnapshot>(initialSnapshot);

  const value = useMemo<InventoryStoreValue>(
    () => ({
      snapshot,
      applyStockAdjustment: (input) => {
        setSnapshot((current) => applyStockAdjustmentSnapshot(current, input));
      },
    }),
    [snapshot],
  );

  return (
    <InventoryStoreContext.Provider value={value}>
      {children}
    </InventoryStoreContext.Provider>
  );
}

export function useInventoryStore(): InventoryStoreValue {
  const value = useContext(InventoryStoreContext);
  if (!value) {
    throw new Error("InventoryStoreProvider is missing.");
  }

  return value;
}
