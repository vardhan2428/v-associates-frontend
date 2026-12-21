"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  LandPlot,
  Wheat,
  Building2,
  House,
  Castle,
  Store,
  Map,
  ArrowRight,
  Loader2,
} from "lucide-react";

import type { PropertyType } from "@/types/property";
import { createPropertyDraft } from "@/services/property.api";

const propertyTypes: {
  label: string;
  description: string;
  value: PropertyType;
  icon: typeof Building2;
}[] = [
  {
    label: "Residential Plot",
    description: "Residential land and plots",
    value: "RESIDENTIAL_PLOT",
    icon: LandPlot,
  },
  {
    label: "Agricultural Land",
    description: "Agricultural and farming land",
    value: "AGRICULTURAL_LAND",
    icon: Wheat,
  },
  {
    label: "Apartment / Flat",
    description: "Apartments and residential flats",
    value: "APARTMENT",
    icon: Building2,
  },
  {
    label: "Independent House",
    description: "Individual residential houses",
    value: "INDEPENDENT_HOUSE",
    icon: House,
  },
  {
    label: "Villa",
    description: "Luxury villas and gated homes",
    value: "VILLA",
    icon: Castle,
  },
  {
    label: "Commercial Property",
    description: "Shops, offices and commercial buildings",
    value: "COMMERCIAL_PROPERTY",
    icon: Store,
  },
  {
    label: "Commercial Land",
    description: "Commercial plots and land",
    value: "COMMERCIAL_LAND",
    icon: Map,
  },
];

export default function PropertyTypeSelector() {
  const router = useRouter();

  const [creatingType, setCreatingType] =
    useState<PropertyType | null>(null);

  const [error, setError] = useState("");

  const handleSelect = async (propertyType: PropertyType) => {
    if (creatingType) return;

    try {
      setCreatingType(propertyType);
      setError("");

      const property = await createPropertyDraft({
        propertyType,
      });

      router.push(`/admin/properties/${property.id}/edit`);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to create property. Please try again."
      );

      setCreatingType(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">
          Add Property
        </h1>

        <p className="mt-1 text-sm text-muted-foreground">
          Select the type of property you want to add.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {propertyTypes.map((property) => {
          const Icon = property.icon;
          const isCreating = creatingType === property.value;
          const isDisabled = creatingType !== null;

          return (
            <button
              key={property.value}
              type="button"
              disabled={isDisabled}
              onClick={() => handleSelect(property.value)}
              className="group flex min-h-36 flex-col justify-between rounded-xl border border-border bg-card p-5 text-left transition hover:border-brand-green hover:bg-brand-green/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green disabled:cursor-not-allowed disabled:opacity-60"
            >
              <div className="flex items-start justify-between">
                <div className="flex size-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Icon size={22} />
                </div>

                {isCreating ? (
                  <Loader2
                    size={18}
                    className="animate-spin text-primary"
                  />
                ) : (
                  <ArrowRight
                    size={18}
                    className="text-muted-foreground transition group-hover:translate-x-1 group-hover:text-primary"
                  />
                )}
              </div>

              <div className="mt-5">
                <h2 className="font-semibold text-foreground">
                  {property.label}
                </h2>

                <p className="mt-1 text-sm text-muted-foreground">
                  {isCreating
                    ? "Creating draft..."
                    : property.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
