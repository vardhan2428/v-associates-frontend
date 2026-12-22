
"use client";

import { useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Select } from "@/components/ui/select";
import type { PropertyType } from "@/types/property";

export const PROPERTY_TYPE_OPTIONS: Array<{
  label: string;
  value: PropertyType;
}> = [
  { label: "Apartment", value: "APARTMENT" },
  { label: "Independent House", value: "INDEPENDENT_HOUSE" },
  { label: "Villa", value: "VILLA" },
  { label: "Residential Plot", value: "RESIDENTIAL_PLOT" },
  { label: "Agricultural Land", value: "AGRICULTURAL_LAND" },
  { label: "Commercial Property", value: "COMMERCIAL_PROPERTY" },
  { label: "Commercial Land", value: "COMMERCIAL_LAND" },
];

export type PropertyFiltersState = {
  search: string;
  location: string;
  category: string;
  purpose: string;
  sort: string;
};

type PropertyFiltersProps = {
  initialValues?: PropertyFiltersState;
  onFilterChange: (filters: PropertyFiltersState) => void;
};

const defaultFilters: PropertyFiltersState = {
  search: "",
  location: "all",
  category: "all",
  purpose: "all",
  sort: "newest",
};

const selectClass =
  "w-full rounded-lg border border-border bg-background px-3 py-3 text-sm text-foreground outline-none focus:border-brand-green";

export default function PropertyFilters({
  initialValues,
  onFilterChange,
}: PropertyFiltersProps) {
  const [filters, setFilters] = useState<PropertyFiltersState>(
    initialValues ?? defaultFilters
  );

  function updateFilter(
    key: keyof PropertyFiltersState,
    value: string
  ) {
    const updatedFilters = { ...filters, [key]: value };
    setFilters(updatedFilters);
    onFilterChange(updatedFilters);
  }

  function resetFilters() {
    setFilters(defaultFilters);
    onFilterChange(defaultFilters);
  }

  const hasActiveFilters =
    filters.search !== "" ||
    filters.location !== "all" ||
    filters.category !== "all" ||
    filters.purpose !== "all" ||
    filters.sort !== "newest";

  return (
    <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <SlidersHorizontal size={19} className="text-brand-green" />
          <h2 className="font-semibold text-primary">Find Properties</h2>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="flex items-center gap-1 text-sm font-medium text-muted hover:text-primary"
          >
            <X size={15} />
            Clear filters
          </button>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            type="search"
            value={filters.search}
            onChange={(event) =>
              updateFilter("search", event.target.value)
            }
            placeholder="Search by property name..."
            className={`${selectClass} pl-10`}
          />
        </div>

        <Select
          value={filters.location}
          onChange={(value) => updateFilter("location", value)}
          ariaLabel="Filter by location"
          size="lg"
          options={[
            { label: "All Locations", value: "all" },
            { label: "Visakhapatnam", value: "Visakhapatnam" },
            { label: "Vizianagaram", value: "Vizianagaram" },
            { label: "Srikakulam", value: "Srikakulam" },
          ]}
        />

        <Select
          value={filters.category}
          onChange={(value) => updateFilter("category", value)}
          ariaLabel="Filter by property type"
          size="lg"
          options={[
            { label: "All Types", value: "all" },
            ...PROPERTY_TYPE_OPTIONS,
          ]}
        />

        <Select
          value={filters.purpose}
          onChange={(value) => updateFilter("purpose", value)}
          ariaLabel="Filter by purpose"
          size="lg"
          options={[
            { label: "Buy & Rent", value: "all" },
            { label: "For Sale", value: "sale" },
            { label: "For Rent", value: "rent" },
          ]}
        />
      </div>

      <div className="mt-4 flex flex-col gap-2 sm:max-w-xs">
        <label className="text-sm font-medium text-foreground">
          Sort Properties
        </label>

        <Select
          value={filters.sort}
          onChange={(value) => updateFilter("sort", value)}
          ariaLabel="Sort properties"
          size="lg"
          options={[
            { label: "Newest First", value: "newest" },
            { label: "Price: Low to High", value: "price-low" },
            { label: "Price: High to Low", value: "price-high" },
          ]}
        />
      </div>
    </div>
  );
}
