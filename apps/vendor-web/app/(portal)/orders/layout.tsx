import type { ReactNode } from "react";
import { OrdersStoreProvider } from "@/lib/orders-store";

export default function OrdersLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return <OrdersStoreProvider>{children}</OrdersStoreProvider>;
}
