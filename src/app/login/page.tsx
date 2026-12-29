import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { signIn, signInWithGoogle } from "@/app/auth/actions";
import { AuthShell } from "@/components/auth-shell";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your Nexfolio career workspace.",
  alternates: { canonical: "/login" },
};

type PageProps = { searchParams: Promise<{ error?: string; message?: string }> };

export default async function LoginPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const configured = isSupabaseConfigured();

  return (
    <AuthShell
      eyebrow="Your Career. Your Next."
      title="Everything you’ve built. Ready for what’s next."
      body="One career profile, multiple tailored resumes, and a portfolio that grows with you."
    >
      <Link href="/" className="inline-flex items-center text-sm font-bold text-muted hover:text-ink">
        <ArrowLeft size={14} className="mr-2" /> Back to home
      </Link>
      <div className="mt-6">
        <h2 className="font-display text-3xl font-semibold tracking-tight text-ink">Welcome back</h2>
        <p className="mt-2 text-sm leading-6 text-muted">Sign in to continue building your career.</p>
      </div>
      <div className="mt-5 space-y-3">
        {params.error ? <Alert tone="danger">{params.error}</Alert> : null}
        {params.message ? <Alert tone="success">{params.message}</Alert> : null}
        {!configured ? (
          <Alert tone="warning">
            Account sign-in is prepared, but Supabase credentials have not been configured yet. You can still try the demo workspace.
          </Alert>
        ) : null}
      </div>
      <form action={signIn} className="mt-6 space-y-4">
        <Input label="Email address" name="email" type="email" autoComplete="email" required placeholder="you@example.com" disabled={!configured} />
        <Input label="Password" name="password" type="password" autoComplete="current-password" required placeholder="Your password" disabled={!configured} />
        <div className="flex justify-end">
          <Link href="/forgot-password" className="text-sm font-bold text-ink underline decoration-2 underline-offset-4">
            Forgot password?
          </Link>
        </div>
        <Button disabled={!configured} className="w-full">
          Sign in <ArrowRight size={15} />
        </Button>
      </form>
      <div className="relative my-5 text-center">
        <span className="relative z-10 bg-surface px-3 text-label font-bold uppercase tracking-wider text-muted">or</span>
        <div className="absolute inset-x-0 top-1/2 border-t border-ink/15" />
      </div>
      <form action={signInWithGoogle}>
        <Button variant="secondary" disabled={!configured} className="w-full">
          Continue with Google
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        New to Nexfolio?{" "}
        <Link href="/signup" className="font-bold text-ink underline decoration-2 underline-offset-4">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}
