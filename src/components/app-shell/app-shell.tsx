
"use client";

import Header from "./header";
import Sidebar from "./sidebar";
import { useState, useEffect } from "react";

export interface AppShellProps {
  role: string;
  userName: string;
  tenantName: string;
  logoUrl: string | null;
  planName: string | null;
  children?: React.ReactNode;
}

export default function AppShell({
  role,
  userName,
  tenantName,
  logoUrl,
  planName,
  children,
}: AppShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Header
        role={role}
        userName={userName}
        tenantName={tenantName}
        logoUrl={logoUrl}
        planName={planName}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        collapsed={collapsed}
        setCollapsed={setCollapsed}
      />

      <div className="flex flex-1 min-h-0">
        {/* Desktop Sidebar (collapsible) */}
        <div className="hidden md:block shrink-0">
          <div className="sticky top-16 h-[calc(100vh-4rem)]">
            <Sidebar
              role={role}
              userName={userName}
              tenantName={tenantName}
              logoUrl={logoUrl}
              planName={planName}
              collapsed={collapsed}
              onToggleCollapse={() => setCollapsed((v) => !v)}
              onCloseMobile={() => setMobileOpen(false)}
            />
          </div>
        </div>

        {/* Mobile Drawer (above Header) */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true">
            <button
              type="button"
              aria-label="Close navigation"
              className="fixed inset-0 bg-black/65 backdrop-blur-[2px]"
              onClick={() => setMobileOpen(false)}
            />
            <div className="fixed inset-y-0 inset-s-0 z-10 w-72 max-w-[85vw] shadow-2xl">
              <Sidebar
                role={role}
                userName={userName}
                tenantName={tenantName}
                logoUrl={logoUrl}
                planName={planName}
                collapsed={false}
                isMobileDrawer
                onCloseMobile={() => setMobileOpen(false)}
              />
            </div>
          </div>
        )}

        {/* Main Content */}
        <main className="flex-1 min-w-0 overflow-x-hidden p-4 sm:p-6">
          <div className="mx-auto w-full max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}