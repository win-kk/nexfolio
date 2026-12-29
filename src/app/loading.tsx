export default function Loading() {
  return (
    <main id="main" className="mx-auto flex min-h-[50vh] max-w-3xl flex-col justify-center px-4 py-16 sm:px-8" aria-busy="true" aria-live="polite">
      <p className="text-label font-bold uppercase tracking-[0.2em] text-muted">Loading</p>
      <div className="mt-4 h-10 w-2/3 rounded-full bg-ink/10" />
      <div className="mt-4 h-4 w-full rounded-full bg-ink/10" />
      <div className="mt-2 h-4 w-5/6 rounded-full bg-ink/10" />
    </main>
  );
}
