"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  Plus,
  RefreshCw,
} from "lucide-react";

import { AlertDialog } from "@/components/ui/alert-dialog";
import PropertiesToolbar, {
  type PropertyFilters,
} from "@/components/admin/properties-toolbar";

import AdminPropertyCard, {
  type AdminProperty,
} from "@/components/admin/admin-property-card";

import type {
  PropertyType,
  PageResponse,
  PropertySummary,
} from "@/types/property";
import { deleteProperty, getAllProperties } from "@/services/property.api";
import {
  formatDisplayPrice,
  formatExtent,
  formatLocationLine,
} from "@/lib/public-property-mapper";

const PAGE_SIZE = 9;

function formatPropertyType(type: PropertyType): string {
  const labels: Record<PropertyType, string> = {
    RESIDENTIAL_PLOT: "Residential Plot",
    AGRICULTURAL_LAND: "Agricultural Land",
    APARTMENT: "Apartment",
    INDEPENDENT_HOUSE: "Independent House",
    VILLA: "Villa",
    COMMERCIAL_PROPERTY: "Commercial Property",
    COMMERCIAL_LAND: "Commercial Land",
  };

  return labels[type];
}

function mapProperty(
  property: PropertySummary
): AdminProperty {
  const { primary, totalLabel } = formatDisplayPrice(
    property.expectedPrice,
    property.area,
    property.areaUnit,
    property.listingPurpose
  );

  const leaseSuffix =
    property.listingPurpose === "LEASE" ? " (Lease)" : "";
  const negSuffix = property.priceNegotiable ? " · Negotiable" : "";

  return {
    id: property.id,
    title: property.title?.trim() || "Untitled Property",
    location: formatLocationLine(
      property.village,
      property.mandal,
      property.district
    ),
    price: `${primary}${leaseSuffix}${negSuffix}`,
    pricePerExtent: totalLabel,
    area:
      property.area != null && property.area > 0
        ? formatExtent(property.area, property.areaUnit)
        : undefined,
    category: formatPropertyType(property.propertyType),
    status: property.status,
    featured: property.featured,
    image: property.primaryImageUrl,
  };
}

export default function PropertiesPage() {
  const [filters, setFilters] = useState<PropertyFilters>({
    search: "",
    propertyType: "all",
    status: "all",
    location: "all",
  });

  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [properties, setProperties] = useState<AdminProperty[]>([]);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [page, setPage] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<{
    id: string;
    title: string;
  } | null>(null);

  function handleDeleteProperty(id: string, title: string) {
    setPendingDelete({ id, title });
  }

  async function confirmDeleteProperty() {
    if (!pendingDelete) return;
    const { id } = pendingDelete;
    setDeletingId(id);
    setError(null);
    try {
      await deleteProperty(id);
      setPendingDelete(null);
      setRetryCount((count) => count + 1);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete property."
      );
      setPendingDelete(null);
    } finally {
      setDeletingId(null);
    }
  }

  // Debounce search input
  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedSearch(filters.search.trim());
      setPage(0);
    }, 350);

    return () => clearTimeout(timeout);
  }, [filters.search]);

  // Reset pagination when other filters change
  function handleFiltersChange(nextFilters: PropertyFilters) {
    setFilters(nextFilters);

    if (
      nextFilters.propertyType !== filters.propertyType ||
      nextFilters.status !== filters.status ||
      nextFilters.location !== filters.location
    ) {
      setPage(0);
    }
  }

  // Fetch properties from backend
  useEffect(() => {
    let cancelled = false;

    async function fetchProperties() {
      setLoading(true);
      setError(null);

      try {
        const response: PageResponse<PropertySummary> =
          await getAllProperties({
            page,
            size: PAGE_SIZE,
            sort: "createdAt,desc",
            search: debouncedSearch || undefined,
            propertyType:
              filters.propertyType === "all"
                ? undefined
                : filters.propertyType,
            status:
              filters.status === "all"
                ? undefined
                : filters.status,
            district:
              filters.location === "all"
                ? undefined
                : filters.location,
          });

        if (cancelled) return;

        setProperties(response.content.map(mapProperty));
        setTotalElements(response.totalElements);
        setTotalPages(response.totalPages);
      } catch (err) {
        if (cancelled) return;

        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while fetching properties."
        );

        setProperties([]);
        setTotalElements(0);
        setTotalPages(0);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchProperties();

    return () => {
      cancelled = true;
    };
  }, [
    page,
    filters.propertyType,
    filters.status,
    filters.location,
    debouncedSearch,
    retryCount,
  ]);

  return (
    <div className="space-y-7">
      {/* Page Heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-primary sm:text-3xl">
            Properties
          </h1>

          <p className="mt-2 text-sm text-muted">
            Manage and organize your property listings.
          </p>
        </div>

        <Link
          href="/admin/properties/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-gold px-5 py-3 text-sm font-semibold text-primary-deep transition hover:bg-accent-hover"
        >
          <Plus size={18} />
          Add Property
        </Link>
      </div>

      {/* Property Count */}
      <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-muted">
              Matching Properties
            </p>

            <h2 className="mt-2 font-display text-3xl font-bold text-primary">
              {loading ? "—" : totalElements}
            </h2>
          </div>

          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-green/10 text-brand-green">
            <Building2 size={21} />
          </div>
        </div>
      </div>

      {/* Search & Filters */}
      <PropertiesToolbar
        filters={filters}
        onFiltersChange={handleFiltersChange}
      />

      {/* Property Listings */}
      <section className="space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-display text-lg font-semibold text-primary">
            All Properties
          </h2>

          <p className="text-sm text-muted">
            {loading
              ? "Loading properties..."
              : `${totalElements} properties found`}
          </p>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="animate-pulse overflow-hidden rounded-2xl border border-border bg-surface"
              >
                <div className="aspect-16/10 bg-background" />

                <div className="space-y-3 p-4">
                  <div className="h-3 w-1/3 rounded bg-background" />
                  <div className="h-5 w-3/4 rounded bg-background" />
                  <div className="h-4 w-1/2 rounded bg-background" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="rounded-2xl border border-destructive/25 bg-surface px-4 py-12 text-center">
            <h3 className="font-semibold text-primary">
              Failed to load properties
            </h3>

            <p className="mt-2 text-sm text-muted">
              {error}
            </p>

            <button
              type="button"
              onClick={() => setRetryCount((count) => count + 1)}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-green px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
            >
              <RefreshCw size={16} />
              Try again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && properties.length === 0 && (
          <div className="rounded-2xl border border-dashed border-border bg-surface px-4 py-12 text-center">
            <h3 className="font-semibold text-primary">
              No properties found
            </h3>

            <p className="mt-2 text-sm text-muted">
              Try changing your search or filters.
            </p>
          </div>
        )}

        {/* Property Cards */}
        {!loading && !error && properties.length > 0 && (
          <>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {properties.map((property) => (
                <AdminPropertyCard
                  key={property.id}
                  property={property}
                  deleting={deletingId === property.id}
                  onDelete={handleDeleteProperty}
                />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-muted">
                  Page {page + 1} of {totalPages}
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={page === 0 || loading}
                    onClick={() => setPage((current) => current - 1)}
                    className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-sm font-medium text-primary transition hover:bg-background disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft size={16} />
                    Previous
                  </button>

                  <button
                    type="button"
                    disabled={page >= totalPages - 1 || loading}
                    onClick={() => setPage((current) => current + 1)}
                    className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-sm font-medium text-primary transition hover:bg-background disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </section>

      <AlertDialog
        open={pendingDelete !== null}
        title="Delete Property"
        description={
          pendingDelete
            ? `Delete "${pendingDelete.title}"? This action cannot be undone.`
            : ""
        }
        confirmLabel="Delete"
        loading={deletingId !== null}
        onConfirm={confirmDeleteProperty}
        onClose={() => setPendingDelete(null)}
      />
    </div>
  );
}
