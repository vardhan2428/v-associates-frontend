"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2, Mail, Phone, Trash2 } from "lucide-react";
import { AlertDialog } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import {
  deleteRequirement,
  getRequirement,
  updateRequirement,
} from "@/services/requirement.api";
import type { RequirementResponse, RequirementStatus } from "@/types/crm";

export default function RequirementDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [item, setItem] = useState<RequirementResponse | null>(null);
  const [status, setStatus] = useState<RequirementStatus>("NEW");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    getRequirement(id)
      .then((res) => {
        if (!active) return;
        setItem(res);
        setStatus(res.status);
        setNotes(res.notes ?? "");
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load requirement."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!item) return;
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const updated = await updateRequirement(item.id, { status, notes });
      setItem(updated);
      setMessage("Requirement updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update requirement."
      );
    } finally {
      setSaving(false);
    }
  }

  function handleDelete() {
    if (!item) return;
    setConfirmDeleteOpen(true);
  }

  async function confirmDelete() {
    if (!item) return;
    setDeleting(true);
    try {
      await deleteRequirement(item.id);
      setConfirmDeleteOpen(false);
      router.replace("/admin/requirements");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete requirement."
      );
      setConfirmDeleteOpen(false);
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center gap-2 text-muted">
        <Loader2 className="h-5 w-5 animate-spin" />
        Loading requirement...
      </div>
    );
  }

  if (!item) {
    return (
      <div className="space-y-4">
        <Link href="/admin/requirements" className="inline-flex items-center gap-2 text-sm text-muted hover:text-primary">
          <ArrowLeft size={16} /> Back to Requirements
        </Link>
        <p role="alert" className="rounded-xl border border-destructive/25 bg-destructive-soft p-4 text-sm text-destructive">
          {error || "Requirement not found."}
        </p>
      </div>
    );
  }

  const fmt = (v: number | null) =>
    v == null
      ? "—"
      : new Intl.NumberFormat("en-IN", {
          style: "currency",
          currency: "INR",
          maximumFractionDigits: 0,
        }).format(v);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link href="/admin/requirements" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-primary">
            <ArrowLeft size={15} /> Back to Requirements
          </Link>
          <h1 className="mt-1 font-display text-2xl font-bold text-primary">
            {item.name}
          </h1>
          <p className="text-sm text-muted">
            Submitted{" "}
            {new Date(item.createdAt).toLocaleString("en-IN", {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={handleDelete}
          className="border-destructive/25 text-destructive hover:bg-destructive-soft"
        >
          <Trash2 className="mr-2 h-4 w-4" />
          Delete
        </Button>
      </div>

      {message && (
        <p className="rounded-lg border border-success/25 bg-success-soft p-3 text-sm text-success">
          {message}
        </p>
      )}
      {error && (
        <p role="alert" className="rounded-lg border border-destructive/25 bg-destructive-soft p-3 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-4 rounded-2xl border border-border bg-surface p-6 text-sm">
          <h2 className="font-display text-lg font-semibold text-primary">
            Requirement Details
          </h2>
          <p className="flex items-center gap-2">
            <Phone size={15} className="text-brand-green" />
            <a href={`tel:${item.phone}`} className="hover:underline">
              {item.phone}
            </a>
          </p>
          {item.email && (
            <p className="flex items-center gap-2">
              <Mail size={15} className="text-brand-green" />
              <a href={`mailto:${item.email}`} className="hover:underline">
                {item.email}
              </a>
            </p>
          )}
          <dl className="grid grid-cols-2 gap-3 border-t border-border pt-4">
            <div>
              <dt className="text-xs uppercase text-muted">Type</dt>
              <dd className="mt-0.5 font-medium text-primary">
                {item.propertyType?.replaceAll("_", " ") || "Any"}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase text-muted">Purpose</dt>
              <dd className="mt-0.5 font-medium text-primary">
                {item.listingPurpose || "Any"}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase text-muted">Location</dt>
              <dd className="mt-0.5 font-medium text-primary">
                {item.preferredLocation || "Flexible"}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase text-muted">Area</dt>
              <dd className="mt-0.5 font-medium text-primary">
                {item.areaRequirement || "—"}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase text-muted">Min Budget</dt>
              <dd className="mt-0.5 font-medium text-primary">
                {fmt(item.budgetMin)}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase text-muted">Max Budget</dt>
              <dd className="mt-0.5 font-medium text-primary">
                {fmt(item.budgetMax)}
              </dd>
            </div>
          </dl>
          {item.message && (
            <div className="border-t border-border pt-4">
              <p className="text-xs font-medium uppercase text-muted">Notes from client</p>
              <p className="mt-1 whitespace-pre-line rounded-lg bg-background p-3 leading-6">
                {item.message}
              </p>
            </div>
          )}
        </div>

        <form onSubmit={handleSave} className="space-y-4 rounded-2xl border border-border bg-surface p-6">
          <h2 className="font-display text-lg font-semibold text-primary">
            Manage Follow-up
          </h2>
          <div>
            <label htmlFor="req-status" className="mb-1.5 block text-sm font-medium">
              Status
            </label>
            <Select
              id="req-status"
              value={status}
              onChange={(value) => setStatus(value as RequirementStatus)}
              ariaLabel="Requirement status"
              options={[
                { label: "New", value: "NEW" },
                { label: "Reviewing", value: "REVIEWING" },
                { label: "Matched", value: "MATCHED" },
                { label: "Closed", value: "CLOSED" },
              ]}
            />
          </div>
          <div>
            <label htmlFor="req-notes" className="mb-1.5 block text-sm font-medium">
              Internal notes
            </label>
            <textarea
              id="req-notes"
              rows={6}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Matched properties, call notes, follow-up plan..."
              className="w-full rounded-lg border border-border bg-background p-3 text-sm"
            />
          </div>
          <Button type="submit" disabled={saving}>
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        </form>
      </div>

      <AlertDialog
        open={confirmDeleteOpen}
        title="Delete Requirement"
        description="Delete this requirement permanently? This action cannot be undone."
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={confirmDelete}
        onClose={() => setConfirmDeleteOpen(false)}
      />
    </div>
  );
}
