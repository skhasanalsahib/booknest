"use client";

import { useState, type ReactNode } from "react";
import { Header } from "./header";
import { Sidebar } from "./sidebar";

export function AppShell({
  userEmail,
  overdueCount,
  children,
}: {
  userEmail: string;
  overdueCount: number;
  children: ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-canvas">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:rounded-field focus:bg-surface focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-ink focus:shadow-lift"
      >
        Skip to content
      </a>

      <Sidebar
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        userEmail={userEmail}
        overdueCount={overdueCount}
      />

      <div className="lg:pl-72">
        <Header onOpenMenu={() => setMobileOpen(true)} />
        <main
          id="main-content"
          className="min-h-[calc(100vh-5.5rem)] px-4 pt-6 pb-12 sm:px-6 lg:px-10"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
