import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import DashboardShell from "@/components/dashboard-shell";
import { DEMO_COOKIE, isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Workspace",
  description: "Your Nexfolio career workspace.",
  robots: { index: false, follow: false },
};

export default async function DashboardLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const configured = isSupabaseConfigured();
  const cookieStore = await cookies();
  const demoCookie = cookieStore.get(DEMO_COOKIE)?.value === "1";

  if (!configured) {
    return (
      <DashboardShell configured={false} demo>
        {children}
      </DashboardShell>
    );
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user && !demoCookie) {
    redirect("/login?next=/dashboard");
  }

  const name = typeof user?.user_metadata?.first_name === "string" ? user.user_metadata.first_name : null;

  return (
    <DashboardShell configured demo={!user} email={user?.email} name={name}>
      {children}
    </DashboardShell>
  );
}
