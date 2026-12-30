export default function DashboardLoading() {
  return (
    <div className="px-4 py-10 sm:px-8" aria-busy="true" aria-live="polite">
      <p className="folio text-muted">Loading workspace</p>
      <div className="mt-4 h-10 w-1/2 bg-paper-2" />
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="h-32 rounded-sheet border border-hairline bg-surface" />
        <div className="h-32 rounded-sheet border border-hairline bg-surface" />
      </div>
    </div>
  );
}
