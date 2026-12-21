"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Building2,
  Plus,
  Users,
  Menu,
} from "lucide-react";

import { cn } from "@/lib/utils";

type AdminMobileNavProps = {
  onMoreClick: () => void;
};

const navigation = [
  {
    label: "Home",
    href: "/admin/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Properties",
    href: "/admin/properties",
    icon: Building2,
  },
];

export default function AdminMobileNav({
  onMoreClick,
}: AdminMobileNavProps) {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface px-2 pb-[env(safe-area-inset-bottom)] pt-2 lg:hidden">
      <div className="mx-auto flex h-16 max-w-lg items-center justify-around">
        {/* Home and Properties */}
        {navigation.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href ||
            (item.href === "/admin/properties" &&
              pathname.startsWith("/admin/properties/") &&
              pathname !== "/admin/properties/new");

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "relative flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-lg py-1 transition-colors",
                isActive ? "font-semibold text-primary" : "text-muted hover:text-primary"
              )}
            >
              {isActive && (
                <span className="absolute top-0 h-0.5 w-8 rounded-full bg-accent" />
              )}
              <Icon size={21} className={cn(isActive && "text-brand-green")} />
              <span className="text-[10px]">
                {item.label}
              </span>
            </Link>
          );
        })}

        {/* Add Property */}
        <Link
          href="/admin/properties/new"
          aria-current={pathname === "/admin/properties/new" ? "page" : undefined}
          className={cn(
            "relative flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-lg py-1 transition-colors",
            pathname === "/admin/properties/new"
              ? "font-semibold text-primary"
              : "text-muted hover:text-primary"
          )}
        >
          {pathname === "/admin/properties/new" && (
            <span className="absolute top-0 h-0.5 w-8 rounded-full bg-accent" />
          )}
          <Plus
            size={21}
            className={cn(pathname === "/admin/properties/new" && "text-brand-green")}
          />
          <span className="text-[10px]">
            Add Property
          </span>
        </Link>

        {/* Enquiries */}
        <Link
          href="/admin/enquiries"
          aria-current={pathname.startsWith("/admin/enquiries") ? "page" : undefined}
          className={cn(
            "relative flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-lg py-1 transition-colors",
            pathname.startsWith("/admin/enquiries")
              ? "font-semibold text-primary"
              : "text-muted hover:text-primary"
          )}
        >
          {pathname.startsWith("/admin/enquiries") && (
            <span className="absolute top-0 h-0.5 w-8 rounded-full bg-accent" />
          )}
          <Users
            size={21}
            className={cn(pathname.startsWith("/admin/enquiries") && "text-brand-green")}
          />
          <span className="text-[10px]">Enquiries</span>
        </Link>

        {/* More */}
        <button
          type="button"
          onClick={onMoreClick}
          className="flex min-w-0 flex-1 flex-col items-center justify-center gap-1 text-muted transition hover:text-primary"
        >
          <Menu size={21} />
          <span className="text-[10px] font-medium">More</span>
        </button>
      </div>
    </nav>
  );
}
