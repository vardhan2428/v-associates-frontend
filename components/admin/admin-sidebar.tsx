"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Building2,
  Users,
  ClipboardList,
  Settings,
  Plus,
  PanelLeftClose,
  PanelLeftOpen,
  LogOut,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAuth } from "../providers/auth-provider";

const navigation = [
  { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Properties", href: "/admin/properties", icon: Building2 },
  { label: "Enquiries", href: "/admin/enquiries", icon: Users },
  { label: "Requirements", href: "/admin/requirements", icon: ClipboardList },
  { label: "Settings", href: "/admin/settings", icon: Settings },
];

type AdminSidebarProps = {
  collapsed: boolean;
  onToggle: () => void;
};

export default function AdminSidebar({
  collapsed,
  onToggle,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const { logout } = useAuth();

  return (
    <aside
      className={cn(
        "hidden h-full shrink-0 lg:flex sticky top-0 self-start flex-col border-r border-border bg-surface transition-all duration-300",
        collapsed ? "w-20" : "w-64"
      )}
    >
      {/* Brand */}
      <div className="flex h-20 items-center justify-between border-b border-border px-5">
        {!collapsed && (
          <Link href="/admin/dashboard" className="min-w-0 leading-none">
            <span className="block font-brand text-xl font-semibold leading-[1.1] tracking-[0.005em] text-primary">
              V Associates
            </span>
            <span className="mt-1 block text-[10px] font-medium uppercase tracking-[0.16em] text-brand-green">
              Real Estate & Consultancy
            </span>
          </Link>
        )}

        <button
          type="button"
          onClick={onToggle}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="rounded-lg p-2 text-muted transition hover:bg-background hover:text-primary"
        >
          {collapsed ? (
            <PanelLeftOpen size={20} />
          ) : (
            <PanelLeftClose size={20} />
          )}
        </button>
      </div>

      {/* Add Property */}
      <div className="px-4 py-5">
        <Button
          asChild
          variant="gold"
          className={cn("w-full", collapsed && "px-0")}
        >
          <Link href="/admin/properties/new">
            <Plus size={18} />
            {!collapsed && <span className="ml-2">Add Property</span>}
          </Link>
        </Button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3">
        {navigation.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href ||
            (item.href !== "/admin/dashboard" &&
              pathname.startsWith(`${item.href}/`));

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              title={collapsed ? item.label : undefined}
              className={cn(
                "relative flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition-colors",
                isActive
                  ? "bg-primary/10 font-semibold text-primary"
                  : "font-medium text-muted hover:bg-surface-muted hover:text-primary",
                collapsed && "justify-center px-0"
              )}
            >
              {isActive && (
                <span className="absolute inset-y-2 left-0 w-1 rounded-r-full bg-accent" />
              )}
              <Icon
                size={20}
                className={cn("shrink-0", isActive && "text-brand-green")}
              />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-border p-4">
        <button
          type="button"
          onClick={() => void logout()}
          title={collapsed ? "Sign out" : undefined}
          className={cn(
            "flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-muted transition-colors hover:bg-destructive-soft hover:text-destructive",
            collapsed && "justify-center px-0"
          )}
        >
          <LogOut size={20} className="shrink-0" />
          {!collapsed && <span>Sign out</span>}
        </button>

        {!collapsed && (
          <p className="mt-3 text-xs text-muted">
            V Associates Admin Portal
          </p>
        )}
      </div>
    </aside>
  );
}
