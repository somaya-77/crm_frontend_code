"use client";

// Imports
import Header from "./header";
import Sidebar from "./sidebar";
import { useState } from "react";

// Type definitions
export interface AppShellProps {
  role: string;
  userName: string;
  tenantName: string;
  logoUrl: string | null;
  planName: string | null;
  children?: React.ReactNode;
};


export default function AppShell({ role, userName, tenantName, logoUrl, planName, children }: AppShellProps) {
  // State
  const [open, setOpen] = useState(false);

  return (
    <div>
      <Header setOpen={setOpen} role={role} logoUrl={logoUrl} tenantName={tenantName} planName={planName} userName={userName} />
      <div className="flex min-h-screen">
        <div className="sticky top-0 hidden h-screen md:block">
          {/* Sidebar */}
          <Sidebar role={role} logoUrl={logoUrl} tenantName={tenantName} userName={userName} planName={planName} setOpen={setOpen} />
        </div>
        {/* Mobile Sidebar */}
        {open && (
          <div className="fixed inset-0 z-40 md:hidden">
            <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
            <div className="absolute inset-y-0 start-s-0">
              {/* Sidebar */}
              <Sidebar role={role} logoUrl={logoUrl} tenantName={tenantName} userName={userName} planName={planName} setOpen={setOpen} />
            </div>
          </div>
        )}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Header */}
          <main className="flex-1 p-4 md:p-6">{children}</main>
        </div>
      </div>
    </div>
  );
}
