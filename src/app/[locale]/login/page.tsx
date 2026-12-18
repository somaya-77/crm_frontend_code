import { LoginForm } from "./login-form";
import { ThemeToggle } from "@/components/theme-toggle";
import { LanguageSwitcher } from "@/components/language-switcher";

export default async function LoginPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return (
    <div className="relative flex min-h-screen items-center justify-center p-4">
      <div className="absolute inset-e-4 top-4 flex gap-2">
        <LanguageSwitcher />
        <ThemeToggle />
      </div>
      <LoginForm />
    </div>
  );
}
