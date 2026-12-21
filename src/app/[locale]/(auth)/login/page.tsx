import { LoginForm } from "./login-form";
import { ThemeToggle } from "@/components/theme-toggle";
import { LanguageSwitcher } from "@/components/language-switcher";
import ExploreAccounts from "@/components/explore-accounts";

export default async function LoginPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  return (
    <main className="relative min-h-screen w-full bg-background text-foreground flex flex-col justify-center px-4 py-10 sm:px-6 lg:px-8 overflow-hidden">
      {/* Subtle ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,hsl(var(--primary)/0.08),transparent_60%)]"
      />

      {/* Top utility bar */}
      <header className="absolute inset-x-0 top-0 flex items-center justify-between px-4 py-4 sm:px-6">
        <div className="flex items-center gap-2 text-sm font-semibold tracking-tight text-foreground/90">
          <span className="h-2.5 w-2.5 rounded-full bg-primary" />
          <span>CRM Workspace</span>
          <span className="hidden sm:inline text-xs font-normal text-muted-foreground uppercase">
            · {locale}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <ThemeToggle />
        </div>
      </header>

      {/* Main split container */}
      <div className="mx-auto w-full max-w-5xl grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] items-center gap-8 lg:gap-10 pt-10 lg:pt-0">
        {/* Left: Quick demo / explore accounts */}
        <section className="w-full max-w-md mx-auto lg:mx-0 flex flex-col items-center lg:items-start">
          <div className="w-full rounded-2xl border border-border/70 bg-card/60 backdrop-blur-sm p-6 sm:p-8 shadow-sm">
            <ExploreAccounts />
          </div>
        </section>

        {/* Center divider */}
        <div className="flex lg:flex-col items-center justify-center gap-3 text-xs font-medium uppercase tracking-widest text-muted-foreground">
          <span className="h-px w-20 lg:h-28 lg:w-px bg-border" />
          <span>Or</span>
          <span className="h-px w-20 lg:h-28 lg:w-px bg-border" />
        </div>

        {/* Right: Login card */}
        <section className="w-full max-w-md mx-auto lg:mx-0">
          <div className="w-full rounded-2xl border border-border/80 bg-card p-6 sm:p-8 shadow-xl space-y-6">
            <div className="space-y-1.5 text-center sm:text-start">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                Welcome back
              </h1>
              <p className="text-sm text-muted-foreground">
                Enter your credentials to access your workspace.
              </p>
            </div>

            <LoginForm />
          </div>
        </section>
      </div>
    </main>
  );
}