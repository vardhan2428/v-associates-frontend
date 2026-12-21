"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import type {
  AreaUnit,
  FurnishingStatus,
  PropertyResponse,
  ApartmentDetailsResponse,
  UpdateApartmentDetailsRequest,
} from "@/types/property";

import FormField from "@/components/shared/forms/form-field";
import FormSelect from "@/components/shared/forms/form-select";
import { updateApartmentDetails } from "@/services/property.api";

interface ApartmentDetailsFormProps {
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

const booleanOptions = [
  { label: "Not specified", value: "" },
  { label: "Yes", value: "true" },
  { label: "No", value: "false" },
];

const schema = z.object({
  apartmentName: z.string().max(150, "Apartment name cannot exceed 150 characters"),
  flatNumber: z.string().max(50, "Flat number cannot exceed 50 characters"),
  floorNumber: z.string().refine((value) => {
    if (!value.trim()) return true;
    return Number.isInteger(Number(value)) && Number(value) >= 0;
  }, "Floor number cannot be negative"),
  totalFloors: z.string().refine((value) => {
    if (!value.trim()) return true;
    return Number.isInteger(Number(value)) && Number(value) >= 1;
  }, "Total floors must be at least 1"),
  bedrooms: z.string().refine((value) => {
    if (!value.trim()) return true;
    return Number.isInteger(Number(value)) && Number(value) >= 0;
  }, "Bedrooms cannot be negative"),
  bathrooms: z.string().refine((value) => {
    if (!value.trim()) return true;
    return Number.isInteger(Number(value)) && Number(value) >= 0;
  }, "Bathrooms cannot be negative"),
  balconies: z.string().refine((value) => {
    if (!value.trim()) return true;
    return Number.isInteger(Number(value)) && Number(value) >= 0;
  }, "Balconies cannot be negative"),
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
  parkingDetails: z.string().max(500, "Parking details cannot exceed 500 characters"),
  liftAvailable: z.string(),
  amenities: z.string().max(2000, "Amenities cannot exceed 2000 characters"),
  ageOfPropertyYears: z.string().refine((value) => {
    if (!value.trim()) return true;
    return Number.isInteger(Number(value)) && Number(value) >= 0;
  }, "Property age cannot be negative"),
  remarks: z.string().max(1000, "Remarks cannot exceed 1000 characters"),
});

type FormValues = z.infer<typeof schema>;

function getDefaultValues(
  details: ApartmentDetailsResponse | null
): FormValues {
  return {
    apartmentName: details?.apartmentName ?? "",
    flatNumber: details?.flatNumber ?? "",
    floorNumber: details?.floorNumber?.toString() ?? "",
    totalFloors: details?.totalFloors?.toString() ?? "",
    bedrooms: details?.bedrooms?.toString() ?? "",
    bathrooms: details?.bathrooms?.toString() ?? "",
    balconies: details?.balconies?.toString() ?? "",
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
    amenities: details?.amenities ?? "",
    ageOfPropertyYears: details?.ageOfPropertyYears?.toString() ?? "",
    remarks: details?.remarks ?? "",
  };
}

export default function ApartmentDetailsForm({
  property,
  onSaved,
}: ApartmentDetailsFormProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [serverError, setServerError] = useState("");

  const details = property.apartmentDetails;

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

  // Track only apartment fields so other section updates don't reset this form.
  const {
  apartmentName = null,
  flatNumber = null,
  floorNumber = null,
  totalFloors = null,
  bedrooms = null,
  bathrooms = null,
  balconies = null,
  builtUpArea = null,
  carpetArea = null,
  areaUnit = null,
  furnishingStatus = null,
  parkingAvailable = null,
  parkingDetails = null,
  liftAvailable = null,
  amenities = null,
  ageOfPropertyYears = null,
  remarks = null,
} = details ?? {};

  useEffect(() => {
    reset(
      getDefaultValues({
        apartmentName,
        flatNumber,
        floorNumber,
        totalFloors,
        bedrooms,
        bathrooms,
        balconies,
        builtUpArea,
        carpetArea,
        areaUnit,
        furnishingStatus,
        parkingAvailable,
        parkingDetails,
        liftAvailable,
        amenities,
        ageOfPropertyYears,
        remarks,
      })
    );
  }, [
    apartmentName,
    flatNumber,
    floorNumber,
    totalFloors,
    bedrooms,
    bathrooms,
    balconies,
    builtUpArea,
    carpetArea,
    areaUnit,
    furnishingStatus,
    parkingAvailable,
    parkingDetails,
    liftAvailable,
    amenities,
    ageOfPropertyYears,
    remarks,
    reset,
  ]);

  async function onSubmit(values: FormValues) {
    setIsSaving(true);
    setSuccess(false);
    setServerError("");

    try {
      const old = details;
      const payload: UpdateApartmentDetailsRequest = {};

      // Text fields.
      const textFields = [
        "apartmentName",
        "flatNumber",
        "parkingDetails",
        "amenities",
        "remarks",
      ] as const;

      for (const field of textFields) {
        const newValue = values[field].trim();
        const oldValue = old?.[field] ?? "";

        if (newValue !== oldValue) {
          payload[field] = newValue || null;
        }
      }

      // Integer fields.
      const integerFields = [
        "floorNumber",
        "totalFloors",
        "bedrooms",
        "bathrooms",
        "balconies",
        "ageOfPropertyYears",
      ] as const;

      for (const field of integerFields) {
        const input = values[field].trim();
        const oldValue = old?.[field] ?? null;

        if (!input) {
          if (oldValue !== null) payload[field] = null;
        } else {
          const newValue = Number(input);
          if (newValue !== oldValue) payload[field] = newValue;
        }
      }

      // Decimal fields.
      const decimalFields = ["builtUpArea", "carpetArea"] as const;

      for (const field of decimalFields) {
        const input = values[field].trim();
        const oldValue = old?.[field] ?? null;

        if (!input) {
          if (oldValue !== null) payload[field] = null;
        } else {
          const newValue = Number(input);
          if (newValue !== oldValue) payload[field] = newValue;
        }
      }

      // Enum fields.
      const newAreaUnit = values.areaUnit || null;
      if (newAreaUnit !== (old?.areaUnit ?? null)) {
        payload.areaUnit = newAreaUnit as AreaUnit | null;
      }

      const newFurnishing = values.furnishingStatus || null;
      if (newFurnishing !== (old?.furnishingStatus ?? null)) {
        payload.furnishingStatus = newFurnishing as FurnishingStatus | null;
      }

      // Nullable boolean fields.
      const newParking =
        values.parkingAvailable === ""
          ? null
          : values.parkingAvailable === "true";

      if (newParking !== (old?.parkingAvailable ?? null)) {
        payload.parkingAvailable = newParking;
      }

      const newLift =
        values.liftAvailable === ""
          ? null
          : values.liftAvailable === "true";

      if (newLift !== (old?.liftAvailable ?? null)) {
        payload.liftAvailable = newLift;
      }

      if (Object.keys(payload).length === 0) {
        setSuccess(true);
        return;
      }

      const updatedProperty = await updateApartmentDetails(
        property.id,
        payload
      );

      onSaved(updatedProperty);
      reset(getDefaultValues(updatedProperty.apartmentDetails));
      setSuccess(true);
    } catch (error) {
      setServerError(
        error instanceof Error
          ? error.message
          : "Failed to save apartment details."
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Apartment information */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-foreground">
          Apartment Information
        </h3>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <FormField
            label="Apartment Name"
            placeholder="Enter apartment name"
            {...register("apartmentName")}
            error={errors.apartmentName?.message}
          />

          <FormField
            label="Flat Number"
            placeholder="Enter flat number"
            {...register("flatNumber")}
            error={errors.flatNumber?.message}
          />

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
        </div>
      </div>

      {/* Room configuration */}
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
            label="Balconies"
            type="number"
            min="0"
            step="1"
            placeholder="Number of balconies"
            {...register("balconies")}
            error={errors.balconies?.message}
          />
        </div>
      </div>

      {/* Area details */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-foreground">
          Area Details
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

      {/* Furnishing and facilities */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-foreground">
          Furnishing and Facilities
        </h3>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <FormSelect
            label="Furnishing Status"
            value={watch("furnishingStatus")}
            onChange={(value) =>
              setValue("furnishingStatus", value, { shouldDirty: true })
            }
            options={furnishingOptions}
            placeholder="Select furnishing status"
          />

          <FormSelect
            label="Parking Available"
            value={watch("parkingAvailable")}
            onChange={(value) =>
              setValue("parkingAvailable", value, { shouldDirty: true })
            }
            options={booleanOptions}
          />

          <FormSelect
            label="Lift Available"
            value={watch("liftAvailable")}
            onChange={(value) =>
              setValue("liftAvailable", value, { shouldDirty: true })
            }
            options={booleanOptions}
          />

          <FormField
            label="Age of Property (Years)"
            type="number"
            min="0"
            step="1"
            placeholder="Enter property age"
            {...register("ageOfPropertyYears")}
            error={errors.ageOfPropertyYears?.message}
          />

          <FormField
            label="Parking Details"
            placeholder="Enter parking details"
            {...register("parkingDetails")}
            error={errors.parkingDetails?.message}
          />
        </div>
      </div>

      {/* Additional information */}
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
        <p className="text-sm text-destructive">{serverError}</p>
      )}

      {success && (
        <p className="text-sm text-success">
          Apartment details saved successfully.
        </p>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSaving || !isDirty}
          className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSaving ? "Saving..." : "Save Apartment Details"}
        </button>
      </div>
    </form>
  );
}
