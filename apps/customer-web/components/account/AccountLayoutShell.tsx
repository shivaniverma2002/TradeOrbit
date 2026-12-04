import type { ReactNode } from "react";
import Container from "@/components/common/Container";
import SectionHeading from "@/components/common/SectionHeading";
import CustomerShell from "@/components/layout/CustomerShell";
import AccountNav from "@/components/account/AccountNav";
import { AccountSessionBar } from "@/components/auth/AccountSessionBar";

export type AccountLayoutShellProps = {
  eyebrow: string;
  title: string;
  description: string;
  badge?: string;
  children: ReactNode;
};

export default function AccountLayoutShell({
  eyebrow,
  title,
  description,
  badge = "Demo only",
  children
}: AccountLayoutShellProps) {
  return (
    <CustomerShell>
      <Container>
        <SectionHeading
          as="h1"
          eyebrow={eyebrow}
          title={title}
          description={description}
          badge={badge}
        />
        <div className="mt-8 grid gap-6 lg:grid-cols-[14rem_minmax(0,1fr)]">
          <AccountNav />
          <div className="min-w-0">
            <AccountSessionBar />
            {children}
          </div>
        </div>
      </Container>
    </CustomerShell>
  );
}
