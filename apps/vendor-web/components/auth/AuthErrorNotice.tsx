import { FormNotice } from "@/components/common/FormNotice";

export function AuthErrorNotice({ title, children }: Readonly<{ title: string; children: React.ReactNode }>) {
  return <FormNotice tone="error" title={title}>{children}</FormNotice>;
}
