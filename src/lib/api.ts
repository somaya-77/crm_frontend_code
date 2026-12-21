// src/lib/api.ts
import "server-only";
import { auth } from "@/auth";

const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:4000/api/v1";

export async function api<T>(path: string): Promise<T> {
  const session = await auth();
console.log("session:session",session)
  if (!session?.accessToken) {
    throw new Error("Unauthorized: missing access token");
  }

  const res = await fetch(`${BACKEND_URL}${path}`, {
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${session.accessToken}`,
    },
  });

  console.log("ssssssss session", session)
  console.log("ssssssss", res.status)

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `API ${path} failed (${res.status})`);
  }

  return res.json() as Promise<T>;
}