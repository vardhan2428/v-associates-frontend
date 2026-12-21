"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import type {
  PropertyResponse,
  VillaDetailsResponse,
  UpdateVillaDetailsRequest,
} from "@/types/property";

import FormField from "@/components/shared/forms/form-field";
import FormSelect from "@/components/shared/forms/form-select";
import { updateVillaDetails } from "@/services/property.api";

interface VillaDetailsFormProps {
  property: PropertyResponse;
  onSaved: (updatedProperty: PropertyResponse) => void;
}

const areaUnitOptions = [
  { label: "Square Yards", value: "SQ_YARDS" },
  { label: "Square Feet", value: "SQ_FEET" },
  { label: "Square Meters", value: "SQ_METERS" },
  { label: "Acres", value: "ACRES" },
  { label: "Cents", value: "CENTS" },
];

const facingOptions = [
  { label: "North", value: "NORTH" },
  { label: "South", value: "SOUTH" },
  { label: "East", value: "EAST" },
  { label: "West", value: "WEST" },
  { label: "North East", value: "NORTH_EAST" },
  { label: "North West", value: "NORTH_WEST" },
  { label: "South East", value: "SOUTH_EAST" },
  { label: "South West", value: "SOUTH_WEST" },
];

const furnishingOptions = [
  { label: "Furnished", value: "FURNISHED" },
  { label: "Semi Furnished", value: "SEMI_FURNISHED" },
  { label: "Unfurnished", value: "UNFURNISHED" },
];

const constructionOptions = [
  { label: "Ready to Move", value: "READY_TO_MOVE" },
  { label: "Under Construction", value: "UNDER_CONSTRUCTION" },
];

const booleanOptions = [
  { label: "Not specified", value: "" },
  { label: "Yes", value: "true" },
  { label: "No", value: "false" },
];

const schema = z.object({
  villaName: z.string().max(
    150,
    "Villa name cannot exceed 150 characters"
  ),

  villaNumber: z.string().max(
    50,
    "Villa number cannot exceed 50 characters"
  ),

  bedrooms: z.string().refine((value) => {
    if (!value.trim()) return true;
    return Number.isInteger(Number(value)) && Number(value) >= 0;
  }, "Bedrooms cannot be negative"),

  bathrooms: z.string().refine((value) => {
    if (!value.trim()) return true;
    return Number.isInteger(Number(value)) && Number(value) >= 0;
  }, "Bathrooms cannot be negative"),

  floors: z.string().refine((value) => {
    if (!value.trim()) return true;
    return Number.isInteger(Number(value)) && Number(value) >= 1;
  }, "Floors must be at least 1"),

  builtUpArea: z.string().refine((value) => {
    if (!value.trim()) return true;
    return Number.isFinite(Number(value)) && Number(value) > 0;
  }, "Built-up area must be greater than zero"),

  plotArea: z.string().refine((value) => {
    if (!value.trim()) return true;
    return Number.isFinite(Number(value)) && Number(value) > 0;
  }, "Plot area must be greater than zero"),

  areaUnit: z.string(),
  facing: z.string(),
  furnishingStatus: z.string(),
  parkingAvailable: z.string(),

  parkingDetails: z.string().max(
    500,
    "Parking details cannot exceed 500 characters"
  ),

  privateGarden: z.string(),
  privatePool: z.string(),
  terraceAvailable: z.string(),
  clubhouseAccess: z.string(),
  gatedCommunity: z.string(),

  waterSource: z.string().max(
    200,
    "Water source cannot exceed 200 characters"
  ),

  ageOfPropertyYears: z.string().refine((value) => {
    if (!value.trim()) return true;
    return Number.isInteger(Number(value)) && Number(value) >= 0;
  }, "Property age cannot be negative"),

  constructionStatus: z.string(),

  amenities: z.string().max(
    2000,
    "Amenities cannot exceed 2000 characters"
  ),

  remarks: z.string().max(
    1000,
    "Remarks cannot exceed 1000 characters"
  ),
});

type FormValues = z.infer<typeof schema>;

function getDefaultValues(
  details: VillaDetailsResponse | null
): FormValues {
  return {
    villaName: details?.villaName ?? "",
    villaNumber: details?.villaNumber ?? "",

    bedrooms: details?.bedrooms?.toString() ?? "",
    bathrooms: details?.bathrooms?.toString() ?? "",
    floors: details?.floors?.toString() ?? "",

    builtUpArea: details?.builtUpArea?.toString() ?? "",
    plotArea: details?.plotArea?.toString() ?? "",

    areaUnit: details?.areaUnit ?? "",
    facing: details?.facing ?? "",
    furnishingStatus: details?.furnishingStatus ?? "",

    parkingAvailable:
      details?.parkingAvailable == null
        ? ""
        : String(details.parkingAvailable),

    parkingDetails: details?.parkingDetails ?? "",

    privateGarden:
      details?.privateGarden == null
        ? ""
        : String(details.privateGarden),

    privatePool:
      details?.privatePool == null
        ? ""
        : String(details.privatePool),

    terraceAvailable:
      details?.terraceAvailable == null
        ? ""
        : String(details.terraceAvailable),

    clubhouseAccess:
      details?.clubhouseAccess == null
        ? ""
        : String(details.clubhouseAccess),

    gatedCommunity:
      details?.gatedCommunity == null
        ? ""
        : String(details.gatedCommunity),

    waterSource: details?.waterSource ?? "",

    ageOfPropertyYears:
      details?.ageOfPropertyYears?.toString() ?? "",

    constructionStatus: details?.constructionStatus ?? "",

    amenities: details?.amenities ?? "",
    remarks: details?.remarks ?? "",
  };
}

// Returns undefined when unchanged, null when cleared.
function getTextPatch(
  value: string,
  previous: string | null | undefined
): string | null | undefined {
  const normalized = value.trim();

  if (normalized === (previous ?? "")) return undefined;

  return normalized || null;
}

function getNumberPatch(
  value: string,
  previous: number | null | undefined
): number | null | undefined {
  const normalized = value.trim();

  if (!normalized) {
    return previous != null ? null : undefined;
  }

  const number = Number(normalized);

  return number !== (previous ?? null) ? number : undefined;
}

function getEnumPatch<T extends string>(
  value: string,
  previous: T | null | undefined
): T | null | undefined {
  const normalized = (value || null) as T | null;

  return normalized !== (previous ?? null)
    ? normalized
    : undefined;
}

function getBooleanPatch(
  value: string,
  previous: boolean | null | undefined
): boolean | null | undefined {
  const normalized =
    value === "" ? null : value === "true";

  return normalized !== (previous ?? null)
    ? normalized
    : undefined;
}

export default function VillaDetailsForm({
  property,
  onSaved,
}: VillaDetailsFormProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [serverError, setServerError] = useState("");

  const details = property.villaDetails;

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: getDefaultValues(details),
  });

  // Track only this section's fields.
  const {
    villaName = null,
    villaNumber = null,
    bedrooms = null,
    bathrooms = null,
    floors = null,
    builtUpArea = null,
    plotArea = null,
    areaUnit = null,
    facing = null,
    furnishingStatus = null,
    parkingAvailable = null,
    parkingDetails = null,
    privateGarden = null,
    privatePool = null,
    terraceAvailable = null,
    clubhouseAccess = null,
    gatedCommunity = null,
    waterSource = null,
    ageOfPropertyYears = null,
    constructionStatus = null,
    amenities = null,
    remarks = null,
  } = details ?? {};

  useEffect(() => {
    reset(
      getDefaultValues({
        villaName,
        villaNumber,
        bedrooms,
        bathrooms,
        floors,
        builtUpArea,
        plotArea,
        areaUnit,
        facing,
        furnishingStatus,
        parkingAvailable,
        parkingDetails,
        privateGarden,
        privatePool,
        terraceAvailable,
        clubhouseAccess,
        gatedCommunity,
        waterSource,
        ageOfPropertyYears,
        constructionStatus,
        amenities,
        remarks,
      })
    );
  }, [
    villaName,
    villaNumber,
    bedrooms,
    bathrooms,
    floors,
    builtUpArea,
    plotArea,
    areaUnit,
    facing,
    furnishingStatus,
    parkingAvailable,
    parkingDetails,
    privateGarden,
    privatePool,
    terraceAvailable,
    clubhouseAccess,
    gatedCommunity,
    waterSource,
    ageOfPropertyYears,
    constructionStatus,
    amenities,
    remarks,
    reset,
  ]);

  async function onSubmit(values: FormValues) {
    setIsSaving(true);
    setSuccess(false);
    setServerError("");

    try {
      const old = details;
      const payload: UpdateVillaDetailsRequest = {};

      // Text fields.
      const textFields = [
        ["villaName", values.villaName, old?.villaName],
        ["villaNumber", values.villaNumber, old?.villaNumber],
        ["parkingDetails", values.parkingDetails, old?.parkingDetails],
        ["waterSource", values.waterSource, old?.waterSource],
        ["amenities", values.amenities, old?.amenities],
        ["remarks", values.remarks, old?.remarks],
      ] as const;

      for (const [key, value, previous] of textFields) {
        const next = getTextPatch(value, previous);

        if (next !== undefined) {
          Object.assign(payload, { [key]: next });
        }
      }

      // Integer fields.
      const integerFields = [
        ["bedrooms", values.bedrooms, old?.bedrooms],
        ["bathrooms", values.bathrooms, old?.bathrooms],
        ["floors", values.floors, old?.floors],
        [
          "ageOfPropertyYears",
          values.ageOfPropertyYears,
          old?.ageOfPropertyYears,
        ],
      ] as const;

      for (const [key, value, previous] of integerFields) {
        const next = getNumberPatch(value, previous);

        if (next !== undefined) {
          Object.assign(payload, { [key]: next });
        }
      }

      // Decimal fields.
      const decimalFields = [
        ["builtUpArea", values.builtUpArea, old?.builtUpArea],
        ["plotArea", values.plotArea, old?.plotArea],
      ] as const;

      for (const [key, value, previous] of decimalFields) {
        const next = getNumberPatch(value, previous);

        if (next !== undefined) {
          Object.assign(payload, { [key]: next });
        }
      }

      // Enum fields.
      const enumFields = [
        ["areaUnit", values.areaUnit, old?.areaUnit],
        ["facing", values.facing, old?.facing],
        [
          "furnishingStatus",
          values.furnishingStatus,
          old?.furnishingStatus,
        ],
        [
          "constructionStatus",
          values.constructionStatus,
          old?.constructionStatus,
        ],
      ] as const;

      for (const [key, value, previous] of enumFields) {
        const next = getEnumPatch(value, previous);

        if (next !== undefined) {
          Object.assign(payload, { [key]: next });
        }
      }

      // Nullable boolean fields.
      const booleanFields = [
        ["parkingAvailable", values.parkingAvailable, old?.parkingAvailable],
        ["privateGarden", values.privateGarden, old?.privateGarden],
        ["privatePool", values.privatePool, old?.privatePool],
        ["terraceAvailable", values.terraceAvailable, old?.terraceAvailable],
        ["clubhouseAccess", values.clubhouseAccess, old?.clubhouseAccess],
        ["gatedCommunity", values.gatedCommunity, old?.gatedCommunity],
      ] as const;

      for (const [key, value, previous] of booleanFields) {
        const next = getBooleanPatch(value, previous);

        if (next !== undefined) {
          Object.assign(payload, { [key]: next });
        }
      }

      if (Object.keys(payload).length === 0) {
        setSuccess(true);
        return;
      }

      const updatedProperty = await updateVillaDetails(
        property.id,
        payload
      );

      onSaved(updatedProperty);
      reset(getDefaultValues(updatedProperty.villaDetails));
      setSuccess(true);
    } catch (error) {
      setServerError(
        error instanceof Error
          ? error.message
          : "Failed to save villa details."
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">

      {/* Villa Information */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-foreground">
          Villa Information
        </h3>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <FormField
            label="Villa Name"
            placeholder="Enter villa name"
            {...register("villaName")}
            error={errors.villaName?.message}
          />

          <FormField
            label="Villa Number"
            placeholder="Enter villa number"
            {...register("villaNumber")}
            error={errors.villaNumber?.message}
          />
        </div>
      </div>

      {/* Room Configuration */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-foreground">
          Room Configuration
        </h3>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <FormField
            label="Bedrooms"
            type="number"
            min="0"
            step="1"
            placeholder="Number of bedrooms"
            {...register("bedrooms")}
            error={errors.bedrooms?.message}
          />

          <FormField
            label="Bathrooms"
            type="number"
            min="0"
            step="1"
            placeholder="Number of bathrooms"
            {...register("bathrooms")}
            error={errors.bathrooms?.message}
          />

          <FormField
            label="Floors"
            type="number"
            min="1"
            step="1"
            placeholder="Number of floors"
            {...register("floors")}
            error={errors.floors?.message}
          />
        </div>
      </div>

      {/* Area and Orientation */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-foreground">
          Area and Orientation
        </h3>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <FormField
            label="Built-up Area"
            type="number"
            min="0"
            step="any"
            placeholder="Enter built-up area"
            {...register("builtUpArea")}
            error={errors.builtUpArea?.message}
          />

          <FormField
            label="Plot Area"
            type="number"
            min="0"
            step="any"
            placeholder="Enter plot area"
            {...register("plotArea")}
            error={errors.plotArea?.message}
          />

          <FormSelect
            label="Area Unit"
            value={watch("areaUnit")}
            onChange={(value) =>
              setValue("areaUnit", value, { shouldDirty: true })
            }
            options={areaUnitOptions}
            placeholder="Select area unit"
          />

          <FormSelect
            label="Facing"
            value={watch("facing")}
            onChange={(value) =>
              setValue("facing", value, { shouldDirty: true })
            }
            options={facingOptions}
            placeholder="Select facing"
          />
        </div>
      </div>

      {/* Facilities and Features */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-foreground">
          Facilities and Features
        </h3>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <FormSelect
            label="Furnishing Status"
            value={watch("furnishingStatus")}
            onChange={(value) =>
              setValue("furnishingStatus", value, {
                shouldDirty: true,
              })
            }
            options={furnishingOptions}
            placeholder="Select furnishing status"
          />

          <FormSelect
            label="Parking Available"
            value={watch("parkingAvailable")}
            onChange={(value) =>
              setValue("parkingAvailable", value, {
                shouldDirty: true,
              })
            }
            options={booleanOptions}
          />

          <FormField
            label="Parking Details"
            placeholder="Enter parking details"
            {...register("parkingDetails")}
            error={errors.parkingDetails?.message}
          />

          <FormSelect
            label="Private Garden"
            value={watch("privateGarden")}
            onChange={(value) =>
              setValue("privateGarden", value, {
                shouldDirty: true,
              })
            }
            options={booleanOptions}
          />

          <FormSelect
            label="Private Pool"
            value={watch("privatePool")}
            onChange={(value) =>
              setValue("privatePool", value, {
                shouldDirty: true,
              })
            }
            options={booleanOptions}
          />

          <FormSelect
            label="Terrace Available"
            value={watch("terraceAvailable")}
            onChange={(value) =>
              setValue("terraceAvailable", value, {
                shouldDirty: true,
              })
            }
            options={booleanOptions}
          />

          <FormSelect
            label="Clubhouse Access"
            value={watch("clubhouseAccess")}
            onChange={(value) =>
              setValue("clubhouseAccess", value, {
                shouldDirty: true,
              })
            }
            options={booleanOptions}
          />

          <FormSelect
            label="Gated Community"
            value={watch("gatedCommunity")}
            onChange={(value) =>
              setValue("gatedCommunity", value, {
                shouldDirty: true,
              })
            }
            options={booleanOptions}
          />

          <FormField
            label="Water Source"
            placeholder="Enter water source"
            {...register("waterSource")}
            error={errors.waterSource?.message}
          />
        </div>
      </div>

      {/* Construction Information */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-foreground">
          Construction Information
        </h3>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <FormField
            label="Property Age (Years)"
            type="number"
            min="0"
            step="1"
            placeholder="Enter property age"
            {...register("ageOfPropertyYears")}
            error={errors.ageOfPropertyYears?.message}
          />

          <FormSelect
            label="Construction Status"
            value={watch("constructionStatus")}
            onChange={(value) =>
              setValue("constructionStatus", value, {
                shouldDirty: true,
              })
            }
            options={constructionOptions}
            placeholder="Select construction status"
          />
        </div>
      </div>

      {/* Additional Information */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-foreground">
          Additional Information
        </h3>

        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">
            Amenities
          </label>

          <textarea
            rows={3}
            placeholder="Enter villa amenities..."
            {...register("amenities")}
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
          />

          {errors.amenities && (
            <p className="text-xs text-destructive">
              {errors.amenities.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">
            Remarks
          </label>

          <textarea
            rows={3}
            placeholder="Add any additional remarks..."
            {...register("remarks")}
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
          />

          {errors.remarks && (
            <p className="text-xs text-destructive">
              {errors.remarks.message}
            </p>
          )}
        </div>
      </div>

      {serverError && (
        <p className="text-sm text-destructive">
          {serverError}
        </p>
      )}

      {success && (
        <p className="text-sm text-success">
          Villa details saved successfully.
        </p>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSaving || !isDirty}
          className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSaving ? "Saving..." : "Save Villa Details"}
        </button>
      </div>
    </form>
  );
}