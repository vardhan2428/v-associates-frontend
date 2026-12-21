
"use client";

import { useState, type ReactNode } from "react";
import AdminSidebar from "./admin-sidebar";
import AdminHeader from "./admin-header";
import AdminMobileNav from "./admin-mobile-nav";
import AdminMoreMenu from "./admin-more-menu";

type AdminLayoutProps = {
  children: ReactNode;
};

export default function AdminLayout({ children }: AdminLayoutProps) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);

  return (
    <div className="flex h-dvh overflow-hidden bg-background">
      {/* Fixed sidebar */}
      <AdminSidebar
        collapsed={isSidebarCollapsed}
        onToggle={() => setIsSidebarCollapsed((prev) => !prev)}
      />

      {/* Independently scrollable content area */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto">
        <AdminHeader onMenuClick={() => setIsMoreMenuOpen(true)} />

        <main className="min-w-0 flex-1 px-4 py-5 pb-28 sm:px-6 lg:px-8 lg:py-8 lg:pb-8">
          {children}
        </main>
      </div>

      <AdminMobileNav
        onMoreClick={() => setIsMoreMenuOpen(true)}
      />

      <AdminMoreMenu
        isOpen={isMoreMenuOpen}
        onClose={() => setIsMoreMenuOpen(false)}
      />
    </div>
  );
}
