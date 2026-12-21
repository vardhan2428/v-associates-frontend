"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  Menu,
  Search,
  UserCircle,
} from "lucide-react";

type AdminHeaderProps = {
  onMenuClick: () => void;
};

const pageTitles: Record<string, string> = {
  "/admin/dashboard": "Dashboard",
  "/admin/properties": "Properties",
  "/admin/enquiries": "Enquiries",
  "/admin/requirements": "Requirements",
  "/admin/settings": "Settings",
};

export default function AdminHeader({
  onMenuClick,
}: AdminHeaderProps) {
  const pathname = usePathname();

  const currentTitle =
    pageTitles[pathname] ||
    Object.entries(pageTitles).find(([path]) =>
      pathname.startsWith(`${path}/`)
    )?.[1] ||
    "Admin Portal";

  return (
    <header className="sticky top-0 z-30 flex h-20 min-h-16 shrink-0 items-center justify-between border-b border-border bg-surface px-4 sm:px-6">
      {/* Left section */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          className="rounded-lg p-2 text-muted transition hover:bg-background hover:text-primary lg:hidden"
        >
          <Menu size={22} />
        </button>

        <div className="leading-tight">
          <h1 className="font-display text-lg font-semibold tracking-tight text-primary sm:text-xl">
            {currentTitle}
          </h1>
          <p className="hidden text-[11px] font-medium text-muted sm:block">
            V Associates Admin Portal
          </p>
        </div>
      </div>

      {/* Right section */}
      <div className="flex items-center gap-2 sm:gap-4">
        <Link
          href="/admin/properties"
          aria-label="Search properties"
          className="rounded-lg p-2 text-muted transition hover:bg-background hover:text-primary"
        >
          <Search size={20} />
        </Link>

        <button
          type="button"
          disabled
          title="Notifications are not available yet"
          aria-label="Notifications (not yet available)"
          className="relative cursor-not-allowed rounded-lg p-2 text-muted/50"
        >
          <Bell size={20} />
        </button>

        <Link
          href="/admin/settings"
          aria-label="Account settings"
          className="flex items-center gap-2 rounded-xl p-1.5 transition hover:bg-background"
        >
          <UserCircle size={30} className="text-primary" />
          <span className="hidden text-sm font-semibold text-primary md:block">
            Owner
          </span>
        </Link>
      </div>
    </header>
  );
}
