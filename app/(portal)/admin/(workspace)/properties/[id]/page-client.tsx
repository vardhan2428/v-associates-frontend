"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Loader2,
  MapPin,
  Pencil,
  Phone,
  Star,
  Trash2,
  User,
} from "lucide-react";
import { AlertDialog } from "@/components/ui/alert-dialog";
import { Select } from "@/components/ui/select";
import { getMissingPublishFields } from "@/lib/property-publish-check";
import {
  deleteProperty,
  getProperty,
  updatePropertyStatus,
} from "@/services/property.api";
import type { PropertyResponse, PropertyStatus } from "@/types/property";

const STATUS_OPTIONS: Array<{ value: PropertyStatus; label: string }> = [
  { value: "DRAFT", label: "Draft" },
  { value: "AVAILABLE", label: "Available" },
  { value: "UNDER_NEGOTIATION", label: "Under Negotiation" },
  { value: "SOLD", label: "Sold" },
  { value: "RENTED", label: "Rented" },
  { value: "LEASED", label: "Leased" },
  { value: "INACTIVE", label: "Inactive" },
];

export default function AdminPropertyOverviewPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [property, setProperty] = useState<PropertyResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    getProperty(id)
      .then((data) => {
        if (active) setProperty(data);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Unable to load property."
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

  async function handleStatusChange(status: PropertyStatus) {
    if (!property) return;
    if (status === "AVAILABLE") {
      const missing = getMissingPublishFields(property);
      if (missing.length > 0) {
        setError(
          `Complete all mandatory fields before making this property publicly available. Missing: ${missing.join(", ")}`
        );
        return;
      }
    }
    setBusy(true);
    setError("");
    try {
      const updated = await updatePropertyStatus(property.id, status);
      setProperty(updated);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update status."
      );
    } finally {
      setBusy(false);
    }
  }

  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  function handleDelete() {
    if (!property) return;
    setConfirmDeleteOpen(true);
  }

  async function confirmDelete() {
    if (!property) return;
    setBusy(true);
    try {
      await deleteProperty(property.id);
      setConfirmDeleteOpen(false);
      router.replace("/admin/properties");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete property."
      );
      setConfirmDeleteOpen(false);
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center gap-2 text-muted">
        <Loader2 className="h-5 w-5 animate-spin" />
        Loading property...
      </div>
    );
  }

  if (!property) {
    return (
      <div className="space-y-4">
        <Link
          href="/admin/properties"
          className="inline-flex items-center gap-2 text-sm text-muted hover:text-primary"
        >
          <ArrowLeft size={16} />
          Back to properties
        </Link>
        <p role="alert" className="rounded-xl border border-destructive/25 bg-destructive-soft p-4 text-sm text-destructive">
          {error || "Property not found."}
        </p>
      </div>
    );
  }

  const location = [
    property.location?.village,
    property.location?.mandal,
    property.location?.district,
    property.location?.state,
    property.location?.pincode,
  ]
    .filter(Boolean)
    .join(", ");

  const price =
    property.expectedPrice != null
      ? new Intl.NumberFormat("en-IN", {
          style: "currency",
          currency: "INR",
          maximumFractionDigits: 0,
        }).format(property.expectedPrice)
      : "Price not set";

  const detailData =
    property.apartmentDetails ??
    property.independentHouseDetails ??
    property.villaDetails ??
    property.residentialPlotDetails ??
    property.agriculturalLandDetails ??
    property.commercialPropertyDetails ??
    property.commercialLandDetails;

  const detailEntries = detailData
    ? Object.entries(detailData).filter(
        ([key, val]) =>
          key !== "id" &&
          key !== "propertyId" &&
          val !== null &&
          val !== undefined &&
          val !== ""
      )
    : [];

  const missingPublishFields = getMissingPublishFields(property);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <Link
            href="/admin/properties"
            className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-primary"
          >
            <ArrowLeft size={15} />
            Back to Properties
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-2xl font-bold text-primary">
              {property.title?.trim() || "Untitled Property"}
            </h1>
            {property.featured && (
              <span className="inline-flex items-center gap-1 rounded-full bg-warning-soft px-2.5 py-0.5 text-xs font-semibold text-warning">
                <Star size={12} className="fill-accent text-accent" />
                Featured
              </span>
            )}
          </div>
          <p className="text-sm text-muted">
            {property.propertyType.replaceAll("_", " ")} ·{" "}
            {property.listingPurpose?.replaceAll("_", " ") || "Purpose not set"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select
            ariaLabel="Property status"
            value={property.status}
            disabled={busy}
            onChange={(value) => handleStatusChange(value as PropertyStatus)}
            options={STATUS_OPTIONS}
            className="w-44"
            triggerClassName="bg-surface"
          />

          {property.status === "AVAILABLE" && (
            <Link
              href={`/properties/${property.id}`}
              target="_blank"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-sm font-medium text-primary hover:bg-background"
            >
              <ExternalLink size={15} />
              View Live
            </Link>
          )}

          <Link
            href={`/admin/properties/${property.id}/edit`}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-brand-green px-4 text-sm font-semibold text-white hover:opacity-90"
          >
            <Pencil size={15} />
            Edit
          </Link>

          <button
            type="button"
            onClick={handleDelete}
            disabled={busy}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-destructive/25 bg-destructive-soft px-3 text-sm font-medium text-destructive hover:bg-destructive/15 disabled:opacity-50"
          >
            <Trash2 size={15} />
            Delete
          </button>
        </div>
      </div>

      {error && (
        <p role="alert" className="rounded-lg border border-destructive/25 bg-destructive-soft p-3 text-sm text-destructive">
          {error}
        </p>
      )}

      {missingPublishFields.length === 0 ? (
        <div className="flex items-center gap-2.5 rounded-xl border border-success/25 bg-success-soft px-4 py-3 text-sm text-success">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>All mandatory fields are complete — ready for public listing.</span>
        </div>
      ) : (
        <div className="rounded-xl border border-warning/30 bg-warning-soft p-4 text-sm text-warning">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold">
                Missing {missingPublishFields.length} mandatory{" "}
                {missingPublishFields.length === 1 ? "field" : "fields"} for public listing
              </p>
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {missingPublishFields.map((field) => (
                  <li
                    key={field}
                    className="rounded-md border border-warning/25 bg-surface px-2 py-0.5 text-xs font-medium text-warning"
                  >
                    {field}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {property.images.length > 0 && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {property.images
                .slice()
                .sort((a, b) => a.displayOrder - b.displayOrder)
                .map((img) => (
                  <div
                    key={img.id}
                    className="relative aspect-4/3 overflow-hidden rounded-xl border border-border bg-surface"
                  >
                    <Image
                      src={img.imageUrl}
                      alt={`Image ${img.displayOrder}`}
                      fill
                      sizes="250px"
                      className="object-cover"
                    />
                    {img.isPrimary && (
                      <span className="absolute left-2 top-2 rounded bg-primary px-2 py-0.5 text-[10px] font-semibold text-white">
                        Primary
                      </span>
                    )}
                  </div>
                ))}
            </div>
          )}

          <div className="rounded-2xl border border-border bg-surface p-6">
            <h2 className="font-display text-lg font-semibold text-primary">
              Pricing & Description
            </h2>
            <p className="mt-2 text-2xl font-bold text-brand-green">
              {price}
              {property.priceNegotiable && (
                <span className="ml-2 text-sm font-normal text-muted">
                  Negotiable
                </span>
              )}
            </p>
            {location && (
              <p className="mt-3 flex items-center gap-2 text-sm text-muted">
                <MapPin size={16} />
                {location}
              </p>
            )}
            <p className="mt-4 whitespace-pre-line text-sm leading-7 text-muted">
              {property.description || "No description provided."}
            </p>
          </div>

          {detailEntries.length > 0 && (
            <div className="rounded-2xl border border-border bg-surface p-6">
              <h2 className="font-display text-lg font-semibold text-primary">
                Property Details
              </h2>
              <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                {detailEntries.map(([key, val]) => (
                  <div
                    key={key}
                    className="rounded-lg border border-border bg-background p-3 text-sm"
                  >
                    <dt className="text-xs font-medium uppercase tracking-wide text-muted">
                      {key.replace(/([A-Z])/g, " $1").trim()}
                    </dt>
                    <dd className="mt-1 font-medium text-primary">
                      {typeof val === "boolean"
                        ? val
                          ? "Yes"
                          : "No"
                        : String(val).replaceAll("_", " ")}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-border bg-surface p-6">
            <h2 className="font-display text-lg font-semibold text-primary">
              Owner Contact (Private)
            </h2>
            {property.ownerDetails ? (
              <div className="mt-4 space-y-3 text-sm">
                <p className="flex items-center gap-2 text-primary">
                  <User size={16} className="text-brand-green" />
                  {property.ownerDetails.ownerName || "Not provided"}
                </p>
                <p className="flex items-center gap-2 text-muted">
                  <Phone size={16} className="text-brand-green" />
                  {property.ownerDetails.contactNumber || "Not provided"}
                </p>
                {property.ownerDetails.additionalDetails && (
                  <p className="rounded-lg bg-background p-3 text-muted">
                    {property.ownerDetails.additionalDetails}
                  </p>
                )}
              </div>
            ) : (
              <p className="mt-3 text-sm text-muted">
                No owner details added yet.
              </p>
            )}
          </div>
        </div>
      </div>

      <AlertDialog
        open={confirmDeleteOpen}
        title="Delete Property"
        description={`Delete "${property.title || "this property"}"? This action cannot be undone.`}
        confirmLabel="Delete"
        loading={busy}
        onConfirm={confirmDelete}
        onClose={() => setConfirmDeleteOpen(false)}
      />
    </div>
  );
}
