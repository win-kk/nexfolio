import DashboardShell from "@/components/dashboard-shell";

export default function DashboardLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  // Nexfolio is currently a public portfolio demo. Keep the workspace open
  // even if optional Supabase credentials are added for future development.
  return <DashboardShell>{children}</DashboardShell>;
}
