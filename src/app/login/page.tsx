import Link from "next/link";
import { ArrowLeft, ArrowRight, LockKeyhole } from "lucide-react";
import { signIn, signInWithGoogle } from "@/app/auth/actions";

type PageProps = { searchParams: Promise<{ error?: string; message?: string }> };

export default async function LoginPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  return (
    <main className="min-h-screen bg-[#F5F7FB] px-5 py-8">
      <div className="mx-auto max-w-6xl">
        <Link href="/" className="inline-flex items-center gap-2 text-sm font-bold tracking-tight text-[#142D52]"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[#142D52] text-lg text-white">n.</span> nexfolio<span className="text-blue-600">.</span></Link>
        <div className="mx-auto mt-12 grid max-w-4xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-200/60 md:grid-cols-[1fr_1fr]">
          <section className="hidden flex-col justify-between bg-gradient-to-br from-[#142D52] to-[#28558C] p-10 text-white md:flex">
            <div><p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-200">Your Career. Your Next.</p><h1 className="mt-6 text-4xl font-semibold leading-tight tracking-tight">Everything you’ve built. Ready for what’s next.</h1><p className="mt-5 text-sm leading-7 text-blue-100/80">One career profile, multiple tailored resumes, and a portfolio that grows with you.</p></div>
            <p className="text-xs text-blue-100/60">Your career, connected in one place.</p>
          </section>
          <section className="p-7 sm:p-10">
            <Link href="/" className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-blue-700"><ArrowLeft size={14} className="mr-2"/> Back to home</Link>
            <div className="mt-8"><div className="grid h-11 w-11 place-items-center rounded-xl bg-blue-50 text-blue-700"><LockKeyhole size={20}/></div><h2 className="mt-5 text-2xl font-semibold tracking-tight text-[#142D52]">Welcome back</h2><p className="mt-2 text-sm text-slate-500">Sign in to continue building your career.</p></div>
            {params.error && <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700">{params.error}</p>}
            {params.message && <p role="status" className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs text-emerald-700">{params.message}</p>}
            {!configured && <p className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-3 text-xs leading-5 text-amber-800">Account sign-in is prepared, but Supabase credentials have not been configured yet. The workspace remains in preview mode.</p>}
            <form action={signIn} className="mt-7 space-y-4">
              <label className="block text-xs font-semibold text-slate-700">Email address<input name="email" type="email" autoComplete="email" required placeholder="you@example.com" className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-50" /></label>
              <label className="block text-xs font-semibold text-slate-700">Password<input name="password" type="password" autoComplete="current-password" required placeholder="Your password" className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-50" /></label>
              <button disabled={!configured} className="flex w-full items-center justify-center rounded-xl bg-[#356AE6] px-4 py-3 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50">Sign in <ArrowRight size={15} className="ml-2"/></button>
            </form>
            <div className="relative my-5 text-center"><span className="relative z-10 bg-white px-3 text-[10px] font-semibold uppercase tracking-wider text-slate-400">or</span><div className="absolute inset-x-0 top-1/2 border-t border-slate-100"/></div>
            <form action={signInWithGoogle}><button disabled={!configured} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50">Continue with Google</button></form>
            <p className="mt-7 text-center text-xs text-slate-500">New to Nexfolio? <Link href="/signup" className="font-bold text-blue-700 hover:text-blue-900">Create an account</Link></p>
          </section>
        </div>
      </div>
    </main>
  );
}
