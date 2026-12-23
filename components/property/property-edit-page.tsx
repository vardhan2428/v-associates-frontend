"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2, AlertCircle, CheckCircle2, Star, Trash2, Eye } from "lucide-react";
import { AlertDialog } from "@/components/ui/alert-dialog";
import { Select } from "@/components/ui/select";
import { getMissingPublishFields } from "@/lib/property-publish-check";

import type { PropertyResponse, PropertyStatus } from "@/types/property";

import PropertySection from "@/components/property/property-section";
import BasicDetailsForm from "@/components/property/forms/basic-details-form";
import {
  deleteProperty,
  getProperty,
  updatePropertyFeatured,
  updatePropertyStatus,
} from "@/services/property.api";
import OwnerDetailsForm from "./forms/owner-details-form";
import LocationDetailsForm from "./forms/location-details-form";
import ResidentialPlotDetailsForm from "./forms/residential-plot-details-form";
import PropertyImagesForm from "./property-images-form";
import AgriculturalLandDetailsForm from "./forms/agricultural-land-details-form";
import ApartmentDetailsForm from "./forms/apartment-details-form";
import IndependentHouseDetailsForm from "./forms/independent-house-detailsForm";
import VillaDetailsForm from "./forms/villa-details-form";
import CommercialPropertyDetailsForm from "./forms/commercial-property-detailsForm";
import CommercialLandDetailsForm from "./forms/commercial-land-details-form";

const STATUS_OPTIONS: Array<{ value: PropertyStatus; label: string }> = [
  { value: "DRAFT", label: "Draft" },
  { value: "AVAILABLE", label: "Available (Public)" },
  { value: "UNDER_NEGOTIATION", label: "Under Negotiation" },
  { value: "SOLD", label: "Sold" },
  { value: "RENTED", label: "Rented" },
  { value: "LEASED", label: "Leased" },
  { value: "INACTIVE", label: "Inactive" },
];

export default function PropertyEditPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const propertyId = params.id;

  const [property, setProperty] = useState<PropertyResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [isUpdatingFeatured, setIsUpdatingFeatured] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleStatusChange(nextStatus: PropertyStatus) {
    if (!property || nextStatus === property.status) return;
    if (nextStatus === "AVAILABLE") {
      const missing = getMissingPublishFields(property);
      if (missing.length > 0) {
        setActionMessage(null);
        setActionError(
          `Complete all mandatory fields before making this property publicly available. Missing: ${missing.join(", ")}`
        );
        return;
      }
    }
    setIsUpdatingStatus(true);
    setActionError(null);
    setActionMessage(null);
    try {
      const updated = await updatePropertyStatus(property.id, nextStatus);
      setProperty(updated);
      setActionMessage(`Status updated to ${nextStatus.replaceAll("_", " ")}.`);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Failed to update status."
      );
    } finally {
      setIsUpdatingStatus(false);
    }
  }

  async function handleToggleFeatured() {
    if (!property) return;
    setIsUpdatingFeatured(true);
    setActionError(null);
    setActionMessage(null);
    try {
      const updated = await updatePropertyFeatured(
        property.id,
        !property.featured
      );
      setProperty(updated);
      setActionMessage(
        updated.featured ? "Marked as featured." : "Removed from featured."
      );
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Failed to update featured flag."
      );
    } finally {
      setIsUpdatingFeatured(false);
    }
  }

  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  function handleDelete() {
    if (!property) return;
    setConfirmDeleteOpen(true);
  }

  async function confirmDelete() {
    if (!property) return;
    setIsDeleting(true);
    setActionError(null);
    try {
      await deleteProperty(property.id);
      setConfirmDeleteOpen(false);
      router.replace("/admin/properties");
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Failed to delete property."
      );
      setConfirmDeleteOpen(false);
      setIsDeleting(false);
    }
  }

  useEffect(() => {
    let isMounted = true;

    async function fetchProperty() {
      try {
        setIsLoading(true);
        setError(null);

        const data = await getProperty(propertyId);

        if (isMounted) {
          setProperty(data);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load property details."
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    fetchProperty();

    return () => {
      isMounted = false;
    };
  }, [propertyId]);

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center gap-3">
        <Loader2 className="h-5 w-5 animate-spin" />
        <p className="text-sm text-muted-foreground">
          Loading property details...
        </p>
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <AlertCircle className="h-8 w-8 text-destructive" />
        <h2 className="text-lg font-semibold">
          Unable to load property
        </h2>
        <p className="max-w-md text-center text-sm text-muted-foreground">
          {error ?? "The requested property could not be found."}
        </p>
      </div>
    );
  }

  const propertyTypeLabels: Record<string, string> = {
    RESIDENTIAL_PLOT: "Residential Plot",
    AGRICULTURAL_LAND: "Agricultural Land",
    APARTMENT: "Apartment / Flat",
    INDEPENDENT_HOUSE: "Independent House",
    VILLA: "Villa",
    COMMERCIAL_PROPERTY: "Commercial Property",
    COMMERCIAL_LAND: "Commercial Land",
  };

  const missingPublishFields = getMissingPublishFields(property);
  const isReadyToPublish = missingPublishFields.length === 0;

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-6">
      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-primary">
            {property.title?.trim() || "Edit Property"}
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            {propertyTypeLabels[property.propertyType]} ·{" "}
            {property.status.replaceAll("_", " ")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select
            ariaLabel="Property status"
            value={property.status}
            disabled={isUpdatingStatus}
            onChange={(value) => handleStatusChange(value as PropertyStatus)}
            options={STATUS_OPTIONS}
            className="w-48"
          />

          <button
            type="button"
            onClick={handleToggleFeatured}
            disabled={isUpdatingFeatured}
            aria-pressed={property.featured}
            className={`inline-flex h-10 items-center gap-1.5 rounded-lg border px-3 text-sm font-semibold transition disabled:opacity-50 ${
              property.featured
                ? "border-brand-green bg-brand-green text-white shadow-sm hover:bg-primary-hover"
                : "border-border bg-background text-muted hover:border-brand-green hover:text-primary"
            }`}
          >
            <Star size={15} className={property.featured ? "fill-current" : "text-brand-green"} />
            {property.featured ? "Featured" : "Feature"}
          </button>

          <Link
            href={`/admin/properties/${property.id}`}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-sm font-medium text-primary transition hover:bg-surface"
          >
            <Eye size={15} />
            Overview
          </Link>

          <button
            type="button"
            onClick={handleDelete}
            disabled={isDeleting}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-destructive/25 bg-destructive-soft px-3 text-sm font-medium text-destructive transition hover:bg-destructive/15 disabled:opacity-50"
          >
            <Trash2 size={15} />
            {isDeleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>

      {actionMessage && (
        <p className="rounded-lg border border-success/25 bg-success-soft p-3 text-sm text-success">
          {actionMessage}
        </p>
      )}

      {actionError && (
        <p role="alert" className="rounded-lg border border-destructive/25 bg-destructive-soft p-3 text-sm text-destructive">
          {actionError}
        </p>
      )}

      {isReadyToPublish ? (
        <div className="flex items-start gap-3 rounded-xl border border-success/25 bg-success-soft p-4 text-sm text-success">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <p className="font-semibold">Ready for public listing</p>
            <p className="mt-0.5 text-xs opacity-90">
              All mandatory public fields, owner details, location, and images are complete.
            </p>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-warning/30 bg-warning-soft p-4 text-sm text-warning">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold">
                {missingPublishFields.length} mandatory{" "}
                {missingPublishFields.length === 1 ? "field" : "fields"} missing before publishing
              </p>
              <p className="mt-1 text-xs opacity-90">
                Complete every field below before changing status to Available (Public):
              </p>
              <ul className="mt-2.5 flex flex-wrap gap-1.5">
                {missingPublishFields.map((field) => (
                  <li
                    key={field}
                    className="rounded-md border border-warning/25 bg-surface px-2.5 py-1 text-xs font-medium text-warning"
                  >
                    {field}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-4">
        <PropertySection
          title="Basic Details"
          description="Property title, description, listing purpose and price"
          defaultOpen
          isSaved={!!property.title}
        >
          <BasicDetailsForm
            property={property}
            onSaved={setProperty}
          />
        </PropertySection>

        <PropertySection
          title="Owner Details"
          description="Property owner's name and contact information"
          isSaved={!!property.ownerDetails?.ownerName}
        >
          <OwnerDetailsForm
            property={property}
            onSaved={setProperty}
          />
        </PropertySection>

        <PropertySection
          title="Location Details"
          description="Add the property's address and geographical coordinates."
          isSaved={!!(
            property.location?.village ||
            property.location?.district ||
            property.location?.pincode
          )}
        >
          <LocationDetailsForm
            property={property}
            onSaved={setProperty}
          />
        </PropertySection>

        {property.propertyType === "RESIDENTIAL_PLOT" && (
          <PropertySection
            title="Residential Plot Details"
            description="Add plot area, orientation, approval and boundary information."
            isSaved={!!(
              property.residentialPlotDetails?.plotNumber ||
              property.residentialPlotDetails?.plotArea
            )}
          >
            <ResidentialPlotDetailsForm
              property={property}
              onSaved={setProperty}
            />
          </PropertySection>
        )}

        {property.propertyType === "AGRICULTURAL_LAND" && (
          <PropertySection
            title="Agricultural Land Details"
            description="Add survey, land characteristics, water source and access information."
            isSaved={!!(
              property.agriculturalLandDetails?.surveyNumber ||
              property.agriculturalLandDetails?.landArea
            )}
          >
            <AgriculturalLandDetailsForm
              property={property}
              onSaved={setProperty}
            />
          </PropertySection>
        )}

        {property.propertyType === "APARTMENT" && (
          <PropertySection
            title="Apartment Details"
            description="Add apartment, room configuration, area and facility information."
            isSaved={!!property.apartmentDetails}
          >
            <ApartmentDetailsForm
              property={property}
              onSaved={setProperty}
            />
          </PropertySection>
        )}

        {property.propertyType === "INDEPENDENT_HOUSE" && (
          <PropertySection
            title="Independent House Details"
            description="Add house configuration, area, facilities and construction information."
            isSaved={!!property.independentHouseDetails}
          >
            <IndependentHouseDetailsForm
              property={property}
              onSaved={setProperty}
            />
          </PropertySection>
        )}

        {property.propertyType === "VILLA" && (
          <PropertySection
            title="Villa Details"
            description="Add villa configuration, area, facilities, amenities and construction information."
            isSaved={!!property.villaDetails}
          >
            <VillaDetailsForm
              property={property}
              onSaved={setProperty}
            />
          </PropertySection>
        )}

        {property.propertyType === "COMMERCIAL_PROPERTY" && (
          <PropertySection
            title="Commercial Property Details"
            description="Add commercial property information, floor configuration, area, facilities and construction details."
            isSaved={!!property.commercialPropertyDetails}
          >
            <CommercialPropertyDetailsForm
              property={property}
              onSaved={setProperty}
            />
          </PropertySection>
        )}

        {property.propertyType === "COMMERCIAL_LAND" && (
          <PropertySection
            title="Commercial Land Details"
            description="Add commercial land information, area, facilities and construction details."
            isSaved={!!property.commercialLandDetails}
          >
            <CommercialLandDetailsForm
              property={property}
              onSaved={setProperty}
            />
          </PropertySection>
        )}

        <PropertySection
          title="Property Images"
          description="Upload and manage property photos. You can add up to four images."
          isSaved={property.images.length > 0}
        >
          <PropertyImagesForm
            property={property}
            onSaved={setProperty}
          />
        </PropertySection>
      </div>

      <AlertDialog
        open={confirmDeleteOpen}
        title="Delete Property"
        description={`Delete "${property.title || "this property"}"? This action cannot be undone.`}
        confirmLabel="Delete"
        loading={isDeleting}
        onConfirm={confirmDelete}
        onClose={() => setConfirmDeleteOpen(false)}
      />
    </div>
  );
}
