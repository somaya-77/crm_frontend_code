"use client";

import { Moon, Sun } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { useTheme } from "./theme-provider";

export function ThemeToggle() {
 const { theme, setTheme } = useTheme();
const t = useTranslations("common");
const dark = theme === "dark";
  
  return (
    <Button variant="ghost" size="icon" aria-label={dark ? t("lightMode") : t("darkMode")} onClick={() => setTheme(dark ? "light" : "dark")}>
      {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </Button>
  );
}
