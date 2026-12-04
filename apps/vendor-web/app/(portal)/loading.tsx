import { LoadingState } from "@/components/common/LoadingState";

export default function PortalLoading() {
  return (
    <div aria-busy="true" className="space-y-6">
      <LoadingState label="Loading sample portal preview content." />
      <div aria-hidden="true" className="space-y-6">
        <div className="space-y-3">
          <div className="h-3 w-40 rounded-full bg-surface-200" />
          <div className="h-10 w-72 max-w-full rounded-xl bg-surface-200" />
          <div className="h-4 w-full max-w-2xl rounded-full bg-surface-200" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <div key={item} className="h-36 rounded-[1.5rem] border border-surface-200 bg-white p-5">
              <div className="h-3 w-24 rounded-full bg-surface-200" />
              <div className="mt-6 h-8 w-28 rounded-lg bg-surface-200" />
              <div className="mt-4 h-3 w-32 rounded-full bg-surface-100" />
            </div>
          ))}
        </div>
        <div className="h-64 rounded-[1.5rem] border border-surface-200 bg-white" />
      </div>
    </div>
  );
}
