import type { ReactNode } from "react";

export function SampleDataNotice({ children }: Readonly<{ children?: ReactNode }>) {
  return (
    <div
      role="status"
      className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-900"
    >
      <p className="font-semibold">Sample data preview</p>
      <div>
        {children ?? (
          <>
            Figures, orders, analytics, notifications, storefront details, products and import reports are illustrative
            demo data. No vendor account, authentication, approval, upload or live delivery is connected.
          </>
        )}
      </div>
    </div>
  );
}
