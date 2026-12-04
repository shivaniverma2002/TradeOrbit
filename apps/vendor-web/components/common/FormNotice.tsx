export function FormNotice({
  tone,
  title,
  children
}: Readonly<{ tone: "error" | "info" | "success"; title: string; children: React.ReactNode }>) {
  const styles = {
    error: "border-rose-200 bg-rose-50 text-rose-900",
    info: "border-brand-200 bg-brand-50 text-brand-900",
    success: "border-emerald-200 bg-emerald-50 text-emerald-900"
  } as const;

  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      aria-live={tone === "error" ? "assertive" : "polite"}
      className={`rounded-2xl border px-4 py-3 text-sm ${styles[tone]}`}
    >
      <p className="font-semibold">{title}</p>
      <div className="mt-1 leading-6">{children}</div>
    </div>
  );
}
