"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2, Mail, Phone, Trash2 } from "lucide-react";
import { AlertDialog } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { deleteEnquiry, getEnquiry, updateEnquiry } from "@/services/enquiry.api";
import type { EnquiryResponse, EnquiryStatus } from "@/types/crm";

export default function EnquiryDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [enquiry, setEnquiry] = useState<EnquiryResponse | null>(null);
  const [status, setStatus] = useState<EnquiryStatus>("NEW");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    getEnquiry(id)
      .then((res) => {
        if (!active) return;
        setEnquiry(res);
        setStatus(res.status);
        setNotes(res.notes ?? "");
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load enquiry.");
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
    if (!enquiry) return;
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const updated = await updateEnquiry(enquiry.id, { status, notes });
      setEnquiry(updated);
      setMessage("Enquiry updated successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update enquiry.");
    } finally {
      setSaving(false);
    }
  }

  function handleDelete() {
    if (!enquiry) return;
    setConfirmDeleteOpen(true);
  }

  async function confirmDelete() {
    if (!enquiry) return;
    setDeleting(true);
    try {
      await deleteEnquiry(enquiry.id);
      setConfirmDeleteOpen(false);
      router.replace("/admin/enquiries");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete enquiry.");
      setConfirmDeleteOpen(false);
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center gap-2 text-muted">
        <Loader2 className="h-5 w-5 animate-spin" />
        Loading enquiry...
      </div>
    );
  }

  if (!enquiry) {
    return (
      <div className="space-y-4">
        <Link href="/admin/enquiries" className="inline-flex items-center gap-2 text-sm text-muted hover:text-primary">
          <ArrowLeft size={16} /> Back to Enquiries
        </Link>
        <p role="alert" className="rounded-xl border border-destructive/25 bg-destructive-soft p-4 text-sm text-destructive">
          {error || "Enquiry not found."}
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link href="/admin/enquiries" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-primary">
            <ArrowLeft size={15} /> Back to Enquiries
          </Link>
          <h1 className="mt-1 font-display text-2xl font-bold text-primary">
            {enquiry.name}
          </h1>
          <p className="text-sm text-muted">
            {enquiry.source === "PROPERTY" ? "Property Enquiry" : "Contact Form"} · Received{" "}
            {new Date(enquiry.createdAt).toLocaleString("en-IN", {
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
        <div className="space-y-4 rounded-2xl border border-border bg-surface p-6">
          <h2 className="font-display text-lg font-semibold text-primary">
            Enquiry Details
          </h2>
          <div className="space-y-2 text-sm">
            <p className="flex items-center gap-2 text-foreground">
              <Phone size={15} className="text-brand-green" />
              <a href={`tel:${enquiry.phone}`} className="hover:underline">
                {enquiry.phone}
              </a>
            </p>
            {enquiry.email && (
              <p className="flex items-center gap-2 text-foreground">
                <Mail size={15} className="text-brand-green" />
                <a href={`mailto:${enquiry.email}`} className="hover:underline">
                  {enquiry.email}
                </a>
              </p>
            )}
          </div>
          {enquiry.propertyId && (
            <p className="text-sm">
              <span className="text-muted">Property: </span>
              <Link
                href={`/admin/properties/${enquiry.propertyId}`}
                className="font-medium text-brand-green hover:underline"
              >
                {enquiry.propertyTitle || "View property"}
              </Link>
            </p>
          )}
          {enquiry.subject && (
            <p className="text-sm">
              <span className="text-muted">Subject: </span>
              <span className="font-medium text-primary">{enquiry.subject}</span>
            </p>
          )}
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted">
              Message
            </p>
            <p className="mt-1 whitespace-pre-line rounded-lg bg-background p-3 text-sm leading-6 text-foreground">
              {enquiry.message}
            </p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4 rounded-2xl border border-border bg-surface p-6">
          <h2 className="font-display text-lg font-semibold text-primary">
            Manage Follow-up
          </h2>
          <div>
            <label htmlFor="enq-status" className="mb-1.5 block text-sm font-medium">
              Status
            </label>
            <Select
              id="enq-status"
              value={status}
              onChange={(value) => setStatus(value as EnquiryStatus)}
              ariaLabel="Enquiry status"
              options={[
                { label: "New", value: "NEW" },
                { label: "Contacted", value: "CONTACTED" },
                { label: "In Progress", value: "IN_PROGRESS" },
                { label: "Resolved", value: "RESOLVED" },
                { label: "Closed", value: "CLOSED" },
              ]}
            />
          </div>
          <div>
            <label htmlFor="enq-notes" className="mb-1.5 block text-sm font-medium">
              Internal notes
            </label>
            <textarea
              id="enq-notes"
              rows={5}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Call summary, follow-up date, client preferences..."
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
        title="Delete Enquiry"
        description="Delete this enquiry permanently? This action cannot be undone."
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={confirmDelete}
        onClose={() => setConfirmDeleteOpen(false)}
      />
    </div>
  );
}
