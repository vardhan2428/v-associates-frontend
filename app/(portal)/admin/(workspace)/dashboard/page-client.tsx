"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Building2,
  ClipboardList,
  Loader2,
  MessageSquare,
  Plus,
} from "lucide-react";
import { getDashboardSummary } from "@/services/dashboard.api";
import DashboardQuickActions from "@/components/admin/dashboard-quick-actions";
import type { DashboardSummaryResponse } from "@/types/crm";

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardSummaryResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getDashboardSummary()
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load dashboard."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center gap-2 text-muted">
        <Loader2 className="h-5 w-5 animate-spin" />
        Loading dashboard...
      </div>
    );
  }

  if (error || !data) {
    return (
      <p
        role="alert"
        className="rounded-xl border border-destructive/25 bg-destructive-soft p-4 text-sm text-destructive"
      >
        {error || "Unable to load dashboard summary."}
      </p>
    );
  }

  const stats = [
    {
      label: "Total Properties",
      value: data.totalProperties,
      sub: `${data.availableProperties} available · ${data.draftProperties} drafts`,
      icon: Building2,
      href: "/admin/properties",
    },
    {
      label: "New Enquiries",
      value: data.newEnquiries,
      sub: `${data.totalEnquiries} total enquiries`,
      icon: MessageSquare,
      href: "/admin/enquiries",
    },
    {
      label: "Open Requirements",
      value: data.openRequirements,
      sub: `${data.totalRequirements} total requirements`,
      icon: ClipboardList,
      href: "/admin/requirements",
    },
  ];

  return (
    <div className="space-y-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-primary sm:text-3xl">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-muted">
            Overview of your listings, enquiries, and buyer requirements.
          </p>
        </div>

        <Link
          href="/admin/properties/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-gold px-5 py-2.5 text-sm font-semibold text-primary-deep transition hover:bg-accent-hover"
        >
          <Plus size={18} />
          Add Property
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {stats.map(({ label, value, sub, icon: Icon, href }) => (
          <Link
            key={label}
            href={href}
            className="rounded-2xl border border-border bg-surface p-5 shadow-sm transition hover:border-brand-green/40 hover:shadow-md"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-muted">{label}</p>
                <p className="mt-2 font-display text-3xl font-bold tabular-nums text-primary">
                  {value}
                </p>
                <p className="mt-1 text-xs text-muted">{sub}</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-green/10 text-brand-green">
                <Icon size={20} />
              </div>
            </div>
          </Link>
        ))}
      </div>

      <DashboardQuickActions />

      <section className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-primary">
            Recent Enquiries
          </h2>
          <Link
            href="/admin/enquiries"
            className="text-sm font-medium text-brand-green hover:underline"
          >
            View all
          </Link>
        </div>

        {data.recentEnquiries.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted">
            No enquiries yet.
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {data.recentEnquiries.map((enquiry) => (
              <li key={enquiry.id} className="py-3">
                <Link
                  href={`/admin/enquiries/${enquiry.id}`}
                  className="flex items-start justify-between gap-3 hover:opacity-80"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-primary">
                      {enquiry.name}
                    </p>
                    <p className="truncate text-xs text-muted">
                      {enquiry.propertyTitle || enquiry.subject || "Contact enquiry"}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-brand-green/10 px-2.5 py-0.5 text-xs font-semibold text-brand-green">
                    {enquiry.status.replaceAll("_", " ")}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
