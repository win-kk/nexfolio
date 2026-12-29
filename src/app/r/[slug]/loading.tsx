export default function ResumeLoading() {
  return (
    <main id="main" className="min-h-screen bg-[#f4f1eb] px-4 py-8 sm:px-8" aria-busy="true" aria-live="polite">
      <div className="mx-auto max-w-[850px] border border-slate-200 bg-white px-7 py-9 sm:px-14 sm:py-12">
        <div className="h-8 w-1/2 rounded-full bg-slate-200" />
        <div className="mt-3 h-4 w-1/3 rounded-full bg-slate-100" />
        <div className="mt-10 h-24 rounded-[12px] bg-slate-50" />
      </div>
    </main>
  );
}
