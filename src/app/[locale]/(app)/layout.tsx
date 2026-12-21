import { auth } from "@/auth";
import { redirect } from "@/i18n/navigation";
import AppShell from "@/components/app-shell/app-shell";

export default async function AppLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const session = await auth();
  if (!session) return redirect({ href: "/login", locale });

  const { user } = session;
  return (
    <AppShell
      role={user.role}
      userName={user.name ?? user.email ?? ""}
      tenantName={user.tenant?.name ?? "Platform"}
      logoUrl={user.tenant?.logoUrl ?? null}
      planName={user.tenant?.plan.name ?? null}
    >
      {children}
    </AppShell>
  );
}
