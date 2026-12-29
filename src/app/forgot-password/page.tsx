import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { requestPasswordReset } from "@/app/auth/actions";
import { AuthShell } from "@/components/auth-shell";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Reset password",
  description: "Request a Nexfolio password reset email.",
  robots: { index: false, follow: false },
};

type PageProps = { searchParams: Promise<{ error?: string; message?: string }> };

export default async function ForgotPasswordPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const configured = isSupabaseConfigured();

  return (
    <AuthShell
      eyebrow="Account recovery"
      title="We’ll send a reset link to your email."
      body="Use the link to choose a new password. Your career data stays in your account."
    >
      <Link href="/login" className="inline-flex items-center text-sm font-bold text-muted hover:text-ink">
        <ArrowLeft size={14} className="mr-2" /> Back to sign in
      </Link>
      <div className="mt-6">
        <h2 className="font-display text-3xl font-semibold tracking-tight text-ink">Reset your password</h2>
        <p className="mt-2 text-sm leading-6 text-muted">Enter the email you use for Nexfolio.</p>
      </div>
      <div className="mt-5 space-y-3">
        {params.error ? <Alert tone="danger">{params.error}</Alert> : null}
        {params.message ? <Alert tone="success">{params.message}</Alert> : null}
        {!configured ? (
          <Alert tone="warning">Password reset needs a configured Supabase project. Demo mode does not use accounts.</Alert>
        ) : null}
      </div>
      <form action={requestPasswordReset} className="mt-6 space-y-4">
        <Input label="Email address" name="email" type="email" autoComplete="email" required placeholder="you@example.com" disabled={!configured} />
        <Button disabled={!configured} className="w-full">
          Send reset link <ArrowRight size={15} />
        </Button>
      </form>
    </AuthShell>
  );
}
