"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { Select } from "@/components/ui/select";
import { getEnquiries } from "@/services/enquiry.api";
import type { EnquiryResponse, EnquirySource, EnquiryStatus } from "@/types/crm";

const STATUS_BADGES: Record<EnquiryStatus, string> = {
  NEW: "bg-info-soft text-info",
  CONTACTED: "bg-warning-soft text-warning",
  IN_PROGRESS: "bg-primary/10 text-primary",
  RESOLVED: "bg-success-soft text-success",
  CLOSED: "bg-surface-muted text-muted",
};

export default function EnquiriesPage() {
  const [items, setItems] = useState<EnquiryResponse[]>([]);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<EnquiryStatus | "all">("all");
  const [source, setSource] = useState<EnquirySource | "all">("all");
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
        const res = await getEnquiries({
          page,
          size: 15,
          search: search || undefined,
          status: status === "all" ? undefined : status,
          source: source === "all" ? undefined : source,
        });
        if (!active) return;
        setItems(res.content);
        setTotalPages(res.totalPages);
        setTotalElements(res.totalElements);
        setError("");
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Failed to load enquiries."
        );
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [page, search, status, source]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-primary sm:text-3xl">
          Enquiries
        </h1>
        <p className="mt-1 text-sm text-muted">
          {loading ? "Loading..." : `${totalElements} total enquiries`}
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
            placeholder="Search name, email, phone..."
            className="h-10 w-full rounded-lg border border-border bg-background pl-9 pr-3 text-sm outline-none focus:border-brand-green"
          />
        </div>

        <Select
          value={status}
          onChange={(value) => {
            setStatus(value as EnquiryStatus | "all");
            setPage(0);
          }}
          ariaLabel="Filter by status"
          options={[
            { label: "All Statuses", value: "all" },
            { label: "New", value: "NEW" },
            { label: "Contacted", value: "CONTACTED" },
            { label: "In Progress", value: "IN_PROGRESS" },
            { label: "Resolved", value: "RESOLVED" },
            { label: "Closed", value: "CLOSED" },
          ]}
        />

        <Select
          value={source}
          onChange={(value) => {
            setSource(value as EnquirySource | "all");
            setPage(0);
          }}
          ariaLabel="Filter by source"
          options={[
            { label: "All Sources", value: "all" },
            { label: "Property Enquiry", value: "PROPERTY" },
            { label: "Contact Form", value: "CONTACT" },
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
          <p className="font-medium text-primary">No enquiries found</p>
          <p className="mt-1 text-sm text-muted">
            Enquiries submitted from property pages and the contact form will appear here.
          </p>
        </div>
      )}

      {items.length > 0 && (
        <div className="overflow-x-auto rounded-2xl border border-border bg-surface shadow-sm">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-border bg-background text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3 font-semibold">Lead</th>
                <th className="px-4 py-3 font-semibold">Source / Property</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Received</th>
                <th className="px-4 py-3 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {items.map((enquiry) => (
                <tr key={enquiry.id} className="hover:bg-background/60">
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-primary">{enquiry.name}</p>
                    <p className="text-xs text-muted">
                      {enquiry.email ? `${enquiry.phone} · ${enquiry.email}` : enquiry.phone}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 text-muted">
                    <span className="font-medium text-foreground">
                      {enquiry.source === "PROPERTY" ? "Property" : "Contact"}
                    </span>
                    <p className="max-w-xs truncate text-xs">
                      {enquiry.propertyTitle || enquiry.subject || enquiry.message}
                    </p>
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_BADGES[enquiry.status]}`}
                    >
                      {enquiry.status.replaceAll("_", " ")}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-muted">
                    {new Date(enquiry.createdAt).toLocaleDateString("en-IN", {
                      dateStyle: "medium",
                    })}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <Link
                      href={`/admin/enquiries/${enquiry.id}`}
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
