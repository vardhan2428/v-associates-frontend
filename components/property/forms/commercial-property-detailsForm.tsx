"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import type {
  PropertyResponse,
  CommercialPropertyDetailsResponse,
  UpdateCommercialPropertyDetailsRequest,
} from "@/types/property";

import FormField from "@/components/shared/forms/form-field";
import FormSelect from "@/components/shared/forms/form-select";
import { updateCommercialPropertyDetails } from "@/services/property.api";

interface CommercialPropertyDetailsFormProps {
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
  commercialPropertyName: z.string().max(
    150,
    "Commercial property name cannot exceed 150 characters"
  ),

  propertyCategory: z.string().max(
    100,
    "Property category cannot exceed 100 characters"
  ),

  unitNumber: z.string().max(
    50,
    "Unit number cannot exceed 50 characters"
  ),

  floorNumber: z.string().refine((value) => {
    if (!value.trim()) return true;
    return Number.isInteger(Number(value)) && Number(value) >= 0;
  }, "Floor number cannot be negative"),

  totalFloors: z.string().refine((value) => {
    if (!value.trim()) return true;
    return Number.isInteger(Number(value)) && Number(value) >= 1;
  }, "Total floors must be at least 1"),

  builtUpArea: z.string().refine((value) => {
    if (!value.trim()) return true;
    return Number.isFinite(Number(value)) && Number(value) > 0;
  }, "Built-up area must be greater than zero"),

  carpetArea: z.string().refine((value) => {
    if (!value.trim()) return true;
    return Number.isFinite(Number(value)) && Number(value) > 0;
  }, "Carpet area must be greater than zero"),

  areaUnit: z.string(),
  furnishingStatus: z.string(),
  parkingAvailable: z.string(),

  parkingDetails: z.string().max(
    500,
    "Parking details cannot exceed 500 characters"
  ),

  liftAvailable: z.string(),
  washroomAvailable: z.string(),
  powerBackup: z.string(),
  roadFacing: z.string(),

  suitableFor: z.string().max(
    500,
    "Suitable for cannot exceed 500 characters"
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
  details: CommercialPropertyDetailsResponse | null
): FormValues {
  return {
    commercialPropertyName: details?.commercialPropertyName ?? "",
    propertyCategory: details?.propertyCategory ?? "",
    unitNumber: details?.unitNumber ?? "",

    floorNumber: details?.floorNumber?.toString() ?? "",
    totalFloors: details?.totalFloors?.toString() ?? "",

    builtUpArea: details?.builtUpArea?.toString() ?? "",
    carpetArea: details?.carpetArea?.toString() ?? "",

    areaUnit: details?.areaUnit ?? "",
    furnishingStatus: details?.furnishingStatus ?? "",

    parkingAvailable:
      details?.parkingAvailable == null
        ? ""
        : String(details.parkingAvailable),

    parkingDetails: details?.parkingDetails ?? "",

    liftAvailable:
      details?.liftAvailable == null
        ? ""
        : String(details.liftAvailable),

    washroomAvailable:
      details?.washroomAvailable == null
        ? ""
        : String(details.washroomAvailable),

    powerBackup:
      details?.powerBackup == null
        ? ""
        : String(details.powerBackup),

    roadFacing:
      details?.roadFacing == null
        ? ""
        : String(details.roadFacing),

    suitableFor: details?.suitableFor ?? "",

    ageOfPropertyYears:
      details?.ageOfPropertyYears?.toString() ?? "",

    constructionStatus: details?.constructionStatus ?? "",

    amenities: details?.amenities ?? "",
    remarks: details?.remarks ?? "",
  };
}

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

export default function CommercialPropertyDetailsForm({
  property,
  onSaved,
}: CommercialPropertyDetailsFormProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [serverError, setServerError] = useState("");

  const details = property.commercialPropertyDetails;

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
    commercialPropertyName = null,
    propertyCategory = null,
    unitNumber = null,
    floorNumber = null,
    totalFloors = null,
    builtUpArea = null,
    carpetArea = null,
    areaUnit = null,
    furnishingStatus = null,
    parkingAvailable = null,
    parkingDetails = null,
    liftAvailable = null,
    washroomAvailable = null,
    powerBackup = null,
    roadFacing = null,
    suitableFor = null,
    ageOfPropertyYears = null,
    constructionStatus = null,
    amenities = null,
    remarks = null,
  } = details ?? {};

  useEffect(() => {
    reset(
      getDefaultValues({
        commercialPropertyName,
        propertyCategory,
        unitNumber,
        floorNumber,
        totalFloors,
        builtUpArea,
        carpetArea,
        areaUnit,
        furnishingStatus,
        parkingAvailable,
        parkingDetails,
        liftAvailable,
        washroomAvailable,
        powerBackup,
        roadFacing,
        suitableFor,
        ageOfPropertyYears,
        constructionStatus,
        amenities,
        remarks,
      })
    );
  }, [
    commercialPropertyName,
    propertyCategory,
    unitNumber,
    floorNumber,
    totalFloors,
    builtUpArea,
    carpetArea,
    areaUnit,
    furnishingStatus,
    parkingAvailable,
    parkingDetails,
    liftAvailable,
    washroomAvailable,
    powerBackup,
    roadFacing,
    suitableFor,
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
      const payload: UpdateCommercialPropertyDetailsRequest = {};

      // Text fields.
      const textFields = [
        [
          "commercialPropertyName",
          values.commercialPropertyName,
          old?.commercialPropertyName,
        ],
        ["propertyCategory", values.propertyCategory, old?.propertyCategory],
        ["unitNumber", values.unitNumber, old?.unitNumber],
        ["parkingDetails", values.parkingDetails, old?.parkingDetails],
        ["suitableFor", values.suitableFor, old?.suitableFor],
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
        ["floorNumber", values.floorNumber, old?.floorNumber],
        ["totalFloors", values.totalFloors, old?.totalFloors],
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
        ["carpetArea", values.carpetArea, old?.carpetArea],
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
        ["liftAvailable", values.liftAvailable, old?.liftAvailable],
        ["washroomAvailable", values.washroomAvailable, old?.washroomAvailable],
        ["powerBackup", values.powerBackup, old?.powerBackup],
        ["roadFacing", values.roadFacing, old?.roadFacing],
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

      const updatedProperty = await updateCommercialPropertyDetails(
        property.id,
        payload
      );

      onSaved(updatedProperty);
      reset(
        getDefaultValues(updatedProperty.commercialPropertyDetails)
      );
      setSuccess(true);
    } catch (error) {
      setServerError(
        error instanceof Error
          ? error.message
          : "Failed to save commercial property details."
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">

      {/* Commercial Property Information */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-foreground">
          Commercial Property Information
        </h3>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <FormField
            label="Commercial Property Name"
            placeholder="Enter commercial property name"
            {...register("commercialPropertyName")}
            error={errors.commercialPropertyName?.message}
          />

          <FormField
            label="Property Category"
            placeholder="e.g. Office, Retail, Showroom, Warehouse"
            {...register("propertyCategory")}
            error={errors.propertyCategory?.message}
          />

          <FormField
            label="Unit Number"
            placeholder="Enter unit number"
            {...register("unitNumber")}
            error={errors.unitNumber?.message}
          />

          <FormField
            label="Suitable For"
            placeholder="e.g. Office, Retail, Clinic"
            {...register("suitableFor")}
            error={errors.suitableFor?.message}
          />
        </div>
      </div>

      {/* Floor and Area Details */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-foreground">
          Floor and Area Details
        </h3>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <FormField
            label="Floor Number"
            type="number"
            min="0"
            step="1"
            placeholder="Enter floor number"
            {...register("floorNumber")}
            error={errors.floorNumber?.message}
          />

          <FormField
            label="Total Floors"
            type="number"
            min="1"
            step="1"
            placeholder="Enter total floors"
            {...register("totalFloors")}
            error={errors.totalFloors?.message}
          />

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
            label="Carpet Area"
            type="number"
            min="0"
            step="any"
            placeholder="Enter carpet area"
            {...register("carpetArea")}
            error={errors.carpetArea?.message}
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
            label="Lift Available"
            value={watch("liftAvailable")}
            onChange={(value) =>
              setValue("liftAvailable", value, {
                shouldDirty: true,
              })
            }
            options={booleanOptions}
          />

          <FormSelect
            label="Washroom Available"
            value={watch("washroomAvailable")}
            onChange={(value) =>
              setValue("washroomAvailable", value, {
                shouldDirty: true,
              })
            }
            options={booleanOptions}
          />

          <FormSelect
            label="Power Backup"
            value={watch("powerBackup")}
            onChange={(value) =>
              setValue("powerBackup", value, {
                shouldDirty: true,
              })
            }
            options={booleanOptions}
          />

          <FormSelect
            label="Road Facing"
            value={watch("roadFacing")}
            onChange={(value) =>
              setValue("roadFacing", value, {
                shouldDirty: true,
              })
            }
            options={booleanOptions}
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
            placeholder="Enter amenities..."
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
          Commercial property details saved successfully.
        </p>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSaving || !isDirty}
          className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSaving ? "Saving..." : "Save Commercial Property Details"}
        </button>
      </div>
    </form>
  );
}