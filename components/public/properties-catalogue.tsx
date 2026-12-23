"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Container from "@/components/shared/container";
import SectionHeading from "@/components/shared/section-heading";
import PropertyGrid from "@/components/public/property-grid";
import PropertyFilters, {
  type PropertyFiltersState,
} from "@/components/public/property-filters";
import type { PropertyCardProps } from "@/components/public/property-card";
import { getPublicProperties } from "@/services/property.api";
import { toPublicCard } from "@/lib/public-property-mapper";
import type { ListingPurpose, PropertyType } from "@/types/property";

const SORT_MAP: Record<string, string> = {
  newest: "createdAt,desc",
  "price-low": "expectedPrice,asc",
  "price-high": "expectedPrice,desc",
};

const CATEGORY_TYPES: Record<string, PropertyType[]> = {
  // Exact backend PropertyType values
  APARTMENT: ["APARTMENT"],
  INDEPENDENT_HOUSE: ["INDEPENDENT_HOUSE"],
  VILLA: ["VILLA"],
  RESIDENTIAL_PLOT: ["RESIDENTIAL_PLOT"],
  AGRICULTURAL_LAND: ["AGRICULTURAL_LAND"],
  COMMERCIAL_PROPERTY: ["COMMERCIAL_PROPERTY"],
  COMMERCIAL_LAND: ["COMMERCIAL_LAND"],
  // Legacy grouped category query params kept for backward compatibility
  residential: ["APARTMENT", "INDEPENDENT_HOUSE", "VILLA"],
  commercial: ["COMMERCIAL_PROPERTY", "COMMERCIAL_LAND"],
  plot: ["RESIDENTIAL_PLOT"],
  agricultural: ["AGRICULTURAL_LAND"],
};

const PURPOSE_MAP: Record<string, ListingPurpose> = {
  sale: "SALE",
  rent: "RENT",
};

export default function PropertiesCatalogue() {
  const searchParams = useSearchParams();
  const initialFilters: PropertyFiltersState = {
    search: searchParams.get("search") ?? "",
    location: searchParams.get("location") ?? "all",
    category: searchParams.get("category") ?? "all",
    purpose: searchParams.get("purpose") ?? "all",
    featuredOnly: searchParams.get("featured") === "true",
    sort: searchParams.get("sort") ?? "newest",
  };

  const [filters, setFilters] = useState<PropertyFiltersState>(initialFilters);
  const [search, setSearch] = useState(initialFilters.search.trim());
  const [items, setItems] = useState<PropertyCardProps[]>([]);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(filters.search.trim());
      setPage(0);
    }, 300);
    return () => clearTimeout(timer);
  }, [filters.search]);

  function handleFilterChange(next: PropertyFiltersState) {
    setFilters(next);
    if (
      next.location !== filters.location ||
      next.sort !== filters.sort ||
      next.category !== filters.category ||
      next.purpose !== filters.purpose ||
      next.featuredOnly !== filters.featuredOnly
    ) {
      setPage(0);
    }
  }

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const data = await getPublicProperties({
          page,
          size: 12,
          search: search || undefined,
          district: filters.location === "all" ? undefined : filters.location,
          propertyTypes:
            filters.category === "all"
              ? undefined
              : CATEGORY_TYPES[filters.category],
          listingPurpose:
            filters.purpose === "all"
              ? undefined
              : PURPOSE_MAP[filters.purpose],
          featured: filters.featuredOnly ? true : undefined,
          sort: SORT_MAP[filters.sort] ?? "createdAt,desc",
        });
        if (!active) return;
        setItems(data.content.map(toPublicCard));
        setTotalElements(data.totalElements);
        setTotalPages(data.totalPages);
        setError("");
      } catch (e: unknown) {
        if (!active) return;
        setError(
          e instanceof Error ? e.message : "Unable to load properties."
        );
        setItems([]);
        setTotalElements(0);
        setTotalPages(0);
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [
    page,
    search,
    filters.location,
    filters.category,
    filters.purpose,
    filters.featuredOnly,
    filters.sort,
  ]);

  return (
    <>
      <section className="bg-primary py-14 text-white sm:py-20">
        <Container>
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-3 inline-flex items-center justify-center gap-2.5">
              <span className="h-px w-6 rounded-full bg-accent" aria-hidden="true" />
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">
                Our Property Listings
              </p>
              <span className="h-px w-6 rounded-full bg-accent" aria-hidden="true" />
            </div>
            <h1 className="font-serif text-3xl font-semibold leading-[1.12] tracking-[-0.01em] sm:text-5xl">
              Explore Properties
            </h1>
            <p className="mt-4 text-[15px] leading-7 text-white/85 sm:text-base sm:leading-8">
              Discover Residential Properties, Pommercial Spaces, Plots and
              Agricultural Lands across North Andhra Pradesh.
            </p>
          </div>
        </Container>
      </section>

      <section className="py-14 sm:py-16">
        <Container>
          <SectionHeading
            eyebrow="Find Your Property"
            title="Available Properties"
            description="Browse property listings and discover opportunities that match your needs."
          />

          <div className="mt-8">
            <PropertyFilters
              initialValues={initialFilters}
              onFilterChange={handleFilterChange}
            />
          </div>

          <div className="mb-5 mt-8">
            <p className="text-sm text-muted">
              Showing{" "}
              <span className="font-semibold text-primary">
                {totalElements}
              </span>{" "}
              {totalElements === 1 ? "property" : "properties"}
            </p>
          </div>

          {error ? (
            <p
              role="alert"
              className="rounded-lg border border-destructive/25 bg-destructive-soft p-4 text-sm text-destructive"
            >
              {error}
            </p>
          ) : loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="animate-pulse overflow-hidden rounded-2xl border border-border bg-surface"
                >
                  <div className="h-56 bg-background" />
                  <div className="space-y-3 p-5">
                    <div className="h-6 w-1/2 rounded bg-background" />
                    <div className="h-5 w-3/4 rounded bg-background" />
                    <div className="h-4 w-2/3 rounded bg-background" />
                  </div>
                </div>
              ))}
            </div>
          ) : items.length ? (
            <PropertyGrid properties={items} />
          ) : (
            <p className="py-8 text-center text-muted">
              No properties match these filters.
            </p>
          )}

          {totalPages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-4">
              <button
                type="button"
                disabled={page === 0 || loading}
                onClick={() => setPage((p) => p - 1)}
                className="rounded-lg border border-border px-5 py-2.5 text-sm disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-sm text-muted">
                Page {page + 1} of {totalPages}
              </span>
              <button
                type="button"
                disabled={page + 1 >= totalPages || loading}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-lg border border-border px-5 py-2.5 text-sm disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </Container>
      </section>
    </>
  );
}
