import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AuthPreviewProvider } from "@/components/auth/AuthPreviewContext";
import { CategoryPreviewProvider } from "@/components/categories/CategoryPreviewContext";
import { CustomerPreviewProvider } from "@/components/customers/CustomerPreviewContext";
import { DisputePreviewProvider } from "@/components/disputes/DisputePreviewContext";
import { OrderPreviewProvider } from "@/components/orders/OrderPreviewContext";
import { ProductPreviewProvider } from "@/components/products/ProductPreviewContext";
import { VendorPreviewProvider } from "@/components/vendors/VendorPreviewContext";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "TradeOrbit Admin",
    template: "%s | TradeOrbit Admin",
  },
  description:
    "Secure administrative access for TradeOrbit marketplace operations.",
};

/**
 * FUNCTION: RootLayout
 *
 * PURPOSE:
 * Provides the root HTML document and global preview context for every route
 * in the admin web application.
 *
 * INPUT:
 * - children: `Readonly<{ children: ReactNode }>` — the nested route content
 *   supplied by Next.js for the current URL.
 *
 * HOW IT WORKS:
 * 1. The exported `metadata` object above defines the default document title
 *    "TradeOrbit Admin" and the "%s | TradeOrbit Admin" title template used by
 *    child pages.
 * 2. The function returns the `<html lang="en">` and `<body>` elements.
 * 3. Inside the body it nests, from outermost to innermost,
 *    `AuthPreviewProvider`, `CustomerPreviewProvider`, `ProductPreviewProvider`,
 *    `CategoryPreviewProvider`, `VendorPreviewProvider`,
 *    `DisputePreviewProvider`, and `OrderPreviewProvider`.
 * 4. `children` is rendered inside the innermost provider so any route below
 *    this layout can read all seven preview contexts.
 *
 * OUTPUT:
 * The root layout element containing the current route's content.
 *
 * USED IN:
 * Applies to every route in this app, including the authentication screens
 * and all `/preview/...` pages; it is the shared shell referenced by those
 * screens' context-consuming components.
 *
 * IMPORTANT NOTES:
 * This is a Next.js root server component. The nested providers are client
 * boundaries that hold in-memory fictional data for UI preview only; they do
 * not connect to a backend and do not grant any real authorization.
 */
export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <AuthPreviewProvider>
          <CustomerPreviewProvider>
            <ProductPreviewProvider>
              <CategoryPreviewProvider>
                <VendorPreviewProvider>
                  <DisputePreviewProvider>
                    <OrderPreviewProvider>{children}</OrderPreviewProvider>
                  </DisputePreviewProvider>
                </VendorPreviewProvider>
              </CategoryPreviewProvider>
            </ProductPreviewProvider>
          </CustomerPreviewProvider>
        </AuthPreviewProvider>
      </body>
    </html>
  );
}
