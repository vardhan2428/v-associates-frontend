"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  X,
  ClipboardList,
  Settings,
  ChevronRight,
  LogOut,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { useAuth } from "../providers/auth-provider";

type AdminMoreMenuProps = {
  isOpen: boolean;
  onClose: () => void;
};

const moreNavigation = [
  {
    label: "Requirements",
    description: "Manage customer property requirements",
    href: "/admin/requirements",
    icon: ClipboardList,
  },
  {
    label: "Settings",
    description: "Manage your account and preferences",
    href: "/admin/settings",
    icon: Settings,
  },
];

export default function AdminMoreMenu({
  isOpen,
  onClose,
}: AdminMoreMenuProps) {
  const pathname = usePathname();
  const { logout } = useAuth();

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-primary/50 backdrop-blur-sm lg:hidden"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="more-menu-title"
        className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-3xl bg-surface px-5 pb-[calc(env(safe-area-inset-bottom)+1.5rem)] pt-5 shadow-2xl animate-in slide-in-from-bottom duration-300"
      >
        {/* Header */}
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2
              id="more-menu-title"
              className="font-display text-xl font-bold text-primary"
            >
              More
            </h2>
            <p className="mt-1 text-sm text-muted">
              Explore other management modules
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="rounded-full bg-background p-2 text-muted transition hover:text-primary"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <div className="space-y-2">
          {moreNavigation.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href ||
              pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={cn(
                  "flex items-center gap-4 rounded-xl border border-transparent p-4 transition",
                  isActive
                    ? "border-brand-green/20 bg-brand-green/10"
                    : "hover:bg-background"
                )}
              >
                <div
                  className={cn(
                    "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
                    isActive
                      ? "bg-brand-green/15 text-brand-green"
                      : "bg-background text-primary"
                  )}
                >
                  <Icon size={21} />
                </div>

                <div className="min-w-0 flex-1">
                  <p
                    className={cn(
                      "text-sm font-semibold",
                      isActive ? "text-brand-green" : "text-primary"
                    )}
                  >
                    {item.label}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    {item.description}
                  </p>
                </div>

                <ChevronRight size={18} className="shrink-0 text-muted" />
              </Link>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => {
            onClose();
            void logout();
          }}
          className="mt-5 flex w-full items-center gap-4 rounded-xl border border-destructive/25 p-4 text-sm font-semibold text-destructive transition hover:bg-destructive-soft"
        >
          <LogOut size={21} />
          <span>Sign out</span>
        </button>

        <p className="mt-6 text-center text-xs text-muted">
          V Associates Real Estate and Consultancy
        </p>
      </div>
    </div>
  );
}
