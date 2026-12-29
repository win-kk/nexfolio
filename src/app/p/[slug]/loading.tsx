export default function PortfolioLoading() {
  return (
    <main id="main" className="mx-auto max-w-5xl px-6 py-20 sm:px-10" aria-busy="true" aria-live="polite">
      <div className="h-1.5 w-14 rounded-full bg-ink/20" />
      <div className="mt-7 h-12 w-2/3 rounded-full bg-ink/10" />
      <div className="mt-4 h-5 w-1/2 rounded-full bg-ink/10" />
      <div className="mt-8 h-24 w-full rounded-[16px] bg-ink/5" />
    </main>
  );
}
