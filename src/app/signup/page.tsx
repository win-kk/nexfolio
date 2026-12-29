import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { signInWithGoogle, signUp } from "@/app/auth/actions";
import { AuthShell } from "@/components/auth-shell";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create account",
  description: "Create a Nexfolio account to save your profile, resumes, and portfolio.",
  alternates: { canonical: "/signup" },
};

type PageProps = { searchParams: Promise<{ error?: string }> };

export default async function SignupPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const configured = isSupabaseConfigured();

  return (
    <AuthShell
      eyebrow="Start with one profile"
      title="Your next opportunity starts here."
      body="Bring your experience, education, skills, and projects together. Then shape them for every opportunity."
    >
      <Link href="/" className="inline-flex items-center text-sm font-bold text-muted hover:text-ink">
        <ArrowLeft size={14} className="mr-2" /> Back to home
      </Link>
      <div className="mt-6">
        <h2 className="font-display text-3xl font-semibold tracking-tight text-ink">Create your account</h2>
        <p className="mt-2 text-sm leading-6 text-muted">Your career workspace starts with you.</p>
      </div>
      <div className="mt-5 space-y-3">
        {params.error ? <Alert tone="danger">{params.error}</Alert> : null}
        {!configured ? (
          <Alert tone="warning">
            Account creation is prepared, but Supabase credentials have not been configured yet. You can explore the workspace in demo mode.
          </Alert>
        ) : null}
      </div>
      <form action={signUp} className="mt-6 space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <Input label="First name" name="firstName" autoComplete="given-name" required placeholder="First name" disabled={!configured} />
          <Input label="Last name" name="lastName" autoComplete="family-name" placeholder="Last name" disabled={!configured} />
        </div>
        <Input label="Email address" name="email" type="email" autoComplete="email" required placeholder="you@example.com" disabled={!configured} />
        <Input label="Password" name="password" type="password" autoComplete="new-password" minLength={8} required placeholder="At least 8 characters" disabled={!configured} />
        <Button disabled={!configured} className="w-full">
          Create free account <ArrowRight size={15} />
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
        Already have an account?{" "}
        <Link href="/login" className="font-bold text-ink underline decoration-2 underline-offset-4">
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}
