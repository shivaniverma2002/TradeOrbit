import type { ReactNode } from "react";
import { InventoryStoreProvider } from "@/lib/inventory-store";

export default function InventoryLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return <InventoryStoreProvider>{children}</InventoryStoreProvider>;
}
