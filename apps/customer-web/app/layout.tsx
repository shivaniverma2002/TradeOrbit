import type { Metadata } from "next";
import type { ReactNode } from "react";
import { CustomerAuthProvider } from "@/lib/customer-auth";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sign in | TradeOrbit",
  description: "Sign in to your TradeOrbit customer account."
};

/**
 * Defines the root HTML layout for all customer-web routes.
 *
 * Purpose:
 * - Provides global document structure and mounts the customer auth provider once.
 *
 * Inputs:
 * - `children`: route content rendered by Next.js App Router.
 *
 * How it works step by step:
 * 1. Renders the root `<html>` and `<body>` elements.
 * 2. Wraps all route children with `CustomerAuthProvider` so session bootstrap/state is shared.
 *
 * Output:
 * - Root layout JSX for the application.
 *
 * Errors/side effects:
 * - Mounting `CustomerAuthProvider` triggers session bootstrap network requests on the client.
 */
export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <CustomerAuthProvider>{children}</CustomerAuthProvider>
      </body>
    </html>
  );
}
