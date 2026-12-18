import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["ar", "en"],
  defaultLocale: "ar",
  localePrefix: "always"
});

export type Locale = (typeof routing.locales)[number];
export const direction = (l: string) => (l === "ar" ? "rtl" : "ltr");
