import type { Metadata } from "next";
import type { ReactNode } from "react";
import { VendorAuthProvider } from "@/lib/vendor-auth";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "TradeOrbit Seller",
    template: "%s | TradeOrbit Seller"
  },
  description: "Build and grow your business on the TradeOrbit marketplace."
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <VendorAuthProvider>{children}</VendorAuthProvider>
      </body>
    </html>
  );
}

