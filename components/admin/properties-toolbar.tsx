"use client";

import { Search, SlidersHorizontal, X } from "lucide-react";
import type { PropertyStatus, PropertyType } from "@/types/property";
import FormSelect from "../shared/forms/form-select";

export type PropertyTypeFilter = PropertyType | "all";

const propertyTypeOptions = [
  { label: "All Property Types", value: "all" },
  { label: "Apartment", value: "APARTMENT" },
  { label: "Independent House", value: "INDEPENDENT_HOUSE" },
  { label: "Villa", value: "VILLA" },
  { label: "Residential Plot", value: "RESIDENTIAL_PLOT" },
  { label: "Agricultural Land", value: "AGRICULTURAL_LAND" },
  { label: "Commercial Property", value: "COMMERCIAL_PROPERTY" },
  { label: "Commercial Land", value: "COMMERCIAL_LAND" },
];

const propertyStatus = [
  { label: "All Statuses", value: "all" },
  { label: "Draft", value: "DRAFT" },
  { label: "Available", value: "AVAILABLE" },
  { label: "Under Negotiation", value: "UNDER_NEGOTIATION" },
  { label: "Sold", value: "SOLD" },
  { label: "Rented", value: "RENTED" },
  { label: "Leased", value: "LEASED" },
  { label: "Inactive", value: "INACTIVE" },
];

const propertyLocations = [
  { label: "All Districts", value: "all" },
  { label: "Visakhapatnam", value: "Visakhapatnam" },
  { label: "Vizianagaram", value: "Vizianagaram" },
  { label: "Srikakulam", value: "Srikakulam" },
];

export type PropertyFilters = {
  search: string;
  propertyType: PropertyTypeFilter;
  status: PropertyStatus | "all";
  location: string;
};

type PropertiesToolbarProps = {
  filters: PropertyFilters;
  onFiltersChange: (filters: PropertyFilters) => void;
};

export default function PropertiesToolbar({
  filters,
  onFiltersChange,
}: PropertiesToolbarProps) {
  const hasFilters =
    filters.search !== "" ||
    filters.propertyType !== "all" ||
    filters.status !== "all" ||
    filters.location !== "all";

  function updateFilter(
    key: keyof PropertyFilters,
    value: string
  ) {
    onFiltersChange({ ...filters, [key]: value });
  }

  function clearFilters() {
    onFiltersChange({
      search: "",
      propertyType: "all",
      status: "all",
      location: "all",
    });
  }

  return (
    <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
      <div className="mb-4 flex items-center gap-2">
        <SlidersHorizontal size={18} className="text-brand-green" />
        <h2 className="font-semibold text-primary">
          Search & Filters
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="relative sm:col-span-2 xl:col-span-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
          />

          <input
            type="search"
            placeholder="Search properties..."
            value={filters.search}
            onChange={(e) =>
              updateFilter("search", e.target.value)
            }
            className="h-11 w-full rounded-xl border border-border bg-background pl-10 pr-3 text-sm text-primary outline-none transition placeholder:text-muted focus:border-brand-green"
          />
        </div>

        <FormSelect
          value={filters.propertyType}
          onChange={(value) =>
            updateFilter("propertyType", value)
          }
          options={propertyTypeOptions}
          ariaLabel="Filter by property type"
          placeholder="Select property type"
          size="lg"
        />

        <FormSelect
          value={filters.status}
          onChange={(value) =>
            updateFilter("status", value)
          }
          options={propertyStatus}
          ariaLabel="Filter by status"
          placeholder="Select status"
          size="lg"
        />

        <FormSelect
          value={filters.location}
          onChange={(value) =>
            updateFilter("location", value)
          }
          options={propertyLocations}
          ariaLabel="Filter by district"
          placeholder="Select district"
          size="lg"
        />
      </div>

      {hasFilters && (
        <div className="mt-3 flex justify-end">
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted transition hover:text-primary"
          >
            <X size={15} />
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}
