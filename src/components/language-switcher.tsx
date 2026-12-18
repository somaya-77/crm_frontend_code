"use client";

// Imports
import { useLocale } from "next-intl";
import { Button } from "@/components/ui/button";
import { usePathname, useRouter } from "@/i18n/navigation";

export function LanguageSwitcher() {
  // Hooks
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  // Determine the next locale to switch to
  const next = locale === "ar" ? "en" : "ar";

  return (
    <Button variant="outline" size="sm" onClick={() => router.replace(pathname, { locale: next })}>
      {next === "ar" ? "العربية" : "English"}
    </Button>
  );
}
