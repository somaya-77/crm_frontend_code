"use server";

import { signOut } from "@/auth";

export async function logoutAction(locale?: string) {
  const safeLocale = locale === "ar" || locale === "en" ? locale : "";
  await signOut({ redirectTo: safeLocale ? `/${safeLocale}` : "/" });
}