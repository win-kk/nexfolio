import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { updatePassword } from "@/app/auth/actions";
import { AuthShell } from "@/components/auth-shell";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Update password",
  description: "Choose a new password for your Nexfolio account.",
  robots: { index: false, follow: false },
};

type PageProps = { searchParams: Promise<{ error?: string }> };

export default async function UpdatePasswordPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const configured = isSupabaseConfigured();

  return (
    <AuthShell
      eyebrow="Account recovery"
      title="Choose a new password."
      body="After you save it, you’ll land back in your career workspace."
    >
      <Link href="/login" className="inline-flex items-center text-sm font-bold text-muted hover:text-ink">
        <ArrowLeft size={14} className="mr-2" /> Back to sign in
      </Link>
      <div className="mt-6">
        <h2 className="font-display text-3xl font-semibold tracking-tight text-ink">Update password</h2>
        <p className="mt-2 text-sm leading-6 text-muted">Use at least 8 characters.</p>
      </div>
      <div className="mt-5 space-y-3">
        {params.error ? <Alert tone="danger">{params.error}</Alert> : null}
        {!configured ? (
          <Alert tone="warning">Password updates need a configured Supabase project.</Alert>
        ) : null}
      </div>
      <form action={updatePassword} className="mt-6 space-y-4">
        <Input label="New password" name="password" type="password" autoComplete="new-password" minLength={8} required placeholder="At least 8 characters" disabled={!configured} />
        <Input label="Confirm password" name="confirm" type="password" autoComplete="new-password" minLength={8} required placeholder="Repeat your password" disabled={!configured} />
        <Button disabled={!configured} className="w-full">
          Save password <ArrowRight size={15} />
        </Button>
      </form>
    </AuthShell>
  );
}
