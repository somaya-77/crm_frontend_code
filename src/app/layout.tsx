// The real <html> lives in app/[locale]/layout.tsx so lang/dir follow the active language.
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
