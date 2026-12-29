export default function DashboardLoading() {
  return (
    <div className="px-4 py-10 sm:px-8" aria-busy="true" aria-live="polite">
      <p className="text-label font-bold uppercase tracking-[0.2em] text-muted">Loading workspace</p>
      <div className="mt-4 h-10 w-1/2 rounded-full bg-ink/10" />
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="h-32 rounded-[22px] border-2 border-ink/10 bg-surface" />
        <div className="h-32 rounded-[22px] border-2 border-ink/10 bg-surface" />
      </div>
    </div>
  );
}
