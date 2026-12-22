"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { Select } from "@/components/ui/select";
import { getRequirements } from "@/services/requirement.api";
import type { RequirementResponse, RequirementStatus } from "@/types/crm";
import type { PropertyType } from "@/types/property";

const STATUS_BADGES: Record<RequirementStatus, string> = {
  NEW: "bg-info-soft text-info",
  REVIEWING: "bg-warning-soft text-warning",
  MATCHED: "bg-success-soft text-success",
  CLOSED: "bg-surface-muted text-muted",
};

function formatBudget(min: number | null, max: number | null): string {
  const fmt = (v: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(v);
  if (min != null && max != null) return `${fmt(min)} – ${fmt(max)}`;
  if (min != null) return `From ${fmt(min)}`;
  if (max != null) return `Up to ${fmt(max)}`;
  return "Flexible";
}

export default function RequirementsPage() {
  const [items, setItems] = useState<RequirementResponse[]>([]);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<RequirementStatus | "all">("all");
  const [propertyType, setPropertyType] = useState<PropertyType | "all">("all");
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(0);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await getRequirements({
          page,
          size: 15,
          search: search || undefined,
          status: status === "all" ? undefined : status,
          propertyType: propertyType === "all" ? undefined : propertyType,
        });
        if (!active) return;
        setItems(res.content);
        setTotalPages(res.totalPages);
        setTotalElements(res.totalElements);
        setError("");
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Failed to load requirements."
        );
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [page, search, status, propertyType]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-primary sm:text-3xl">
          Requirements
        </h1>
        <p className="mt-1 text-sm text-muted">
          {loading ? "Loading..." : `${totalElements} buyer/renter requirements`}
        </p>
      </div>

      <div className="grid gap-3 rounded-2xl border border-border bg-surface p-4 sm:grid-cols-3">
        <div className="relative">
          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search name, location, phone..."
            className="h-10 w-full rounded-lg border border-border bg-background pl-9 pr-3 text-sm outline-none focus:border-brand-green"
          />
        </div>

        <Select
          value={status}
          onChange={(value) => {
            setStatus(value as RequirementStatus | "all");
            setPage(0);
          }}
          ariaLabel="Filter by status"
          options={[
            { label: "All Statuses", value: "all" },
            { label: "New", value: "NEW" },
            { label: "Reviewing", value: "REVIEWING" },
            { label: "Matched", value: "MATCHED" },
            { label: "Closed", value: "CLOSED" },
          ]}
        />

        <Select
          value={propertyType}
          onChange={(value) => {
            setPropertyType(value as PropertyType | "all");
            setPage(0);
          }}
          ariaLabel="Filter by property type"
          options={[
            { label: "All Property Types", value: "all" },
            { label: "Apartment", value: "APARTMENT" },
            { label: "Independent House", value: "INDEPENDENT_HOUSE" },
            { label: "Villa", value: "VILLA" },
            { label: "Residential Plot", value: "RESIDENTIAL_PLOT" },
            { label: "Agricultural Land", value: "AGRICULTURAL_LAND" },
            { label: "Commercial Property", value: "COMMERCIAL_PROPERTY" },
            { label: "Commercial Land", value: "COMMERCIAL_LAND" },
          ]}
        />
      </div>

      {error && (
        <p role="alert" className="rounded-xl border border-destructive/25 bg-destructive-soft p-4 text-sm text-destructive">
          {error}
        </p>
      )}

      {!loading && !error && items.length === 0 && (
        <div className="rounded-2xl border border-dashed border-border bg-surface p-12 text-center">
          <p className="font-medium text-primary">No requirements found</p>
          <p className="mt-1 text-sm text-muted">
            Submissions from the public Requirement form will appear here.
          </p>
        </div>
      )}

      {items.length > 0 && (
        <div className="overflow-x-auto rounded-2xl border border-border bg-surface shadow-sm">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-border bg-background text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3 font-semibold">Client</th>
                <th className="px-4 py-3 font-semibold">Preference</th>
                <th className="px-4 py-3 font-semibold">Budget</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {items.map((req) => (
                <tr key={req.id} className="hover:bg-background/60">
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-primary">{req.name}</p>
                    <p className="text-xs text-muted">
                      {req.email ? `${req.phone} · ${req.email}` : req.phone}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 text-muted">
                    <p className="font-medium text-foreground">
                      {req.propertyType?.replaceAll("_", " ") || "Any type"}
                      {req.listingPurpose ? ` · ${req.listingPurpose}` : ""}
                    </p>
                    <p className="text-xs">
                      {req.preferredLocation || "Location flexible"}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 text-xs font-medium text-primary">
                    {formatBudget(req.budgetMin, req.budgetMax)}
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_BADGES[req.status]}`}
                    >
                      {req.status}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <Link
                      href={`/admin/requirements/${req.id}`}
                      className="text-sm font-medium text-brand-green hover:underline"
                    >
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-border pt-4">
          <p className="text-sm text-muted">
            Page {page + 1} of {totalPages}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page === 0}
              onClick={() => setPage((p) => p - 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-sm disabled:opacity-40"
            >
              <ChevronLeft size={16} /> Prev
            </button>
            <button
              type="button"
              disabled={page + 1 >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-sm disabled:opacity-40"
            >
              Next <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
