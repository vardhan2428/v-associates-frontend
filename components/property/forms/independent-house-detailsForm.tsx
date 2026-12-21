"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import type {
  AreaUnit,
  ConstructionStatus,
  FurnishingStatus,
  PropertyFacing,
  PropertyResponse,
  IndependentHouseDetailsResponse,
  UpdateIndependentHouseDetailsRequest,
} from "@/types/property";

import FormField from "@/components/shared/forms/form-field";
import FormSelect from "@/components/shared/forms/form-select";
import { updateIndependentHouseDetails } from "@/services/property.api";

interface IndependentHouseDetailsFormProps {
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
  houseName: z.string().max(150, "House name cannot exceed 150 characters"),
  houseNumber: z.string().max(50, "House number cannot exceed 50 characters"),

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

  balconyAvailable: z.string(),
  gardenAvailable: z.string(),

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
  details: IndependentHouseDetailsResponse | null
): FormValues {
  return {
    houseName: details?.houseName ?? "",
    houseNumber: details?.houseNumber ?? "",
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
    balconyAvailable:
      details?.balconyAvailable == null
        ? ""
        : String(details.balconyAvailable),
    gardenAvailable:
      details?.gardenAvailable == null
        ? ""
        : String(details.gardenAvailable),
    waterSource: details?.waterSource ?? "",
    ageOfPropertyYears: details?.ageOfPropertyYears?.toString() ?? "",
    constructionStatus: details?.constructionStatus ?? "",
    amenities: details?.amenities ?? "",
    remarks: details?.remarks ?? "",
  };
}

export default function IndependentHouseDetailsForm({
  property,
  onSaved,
}: IndependentHouseDetailsFormProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [serverError, setServerError] = useState("");

  const details = property.independentHouseDetails;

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
    houseName = null,
    houseNumber = null,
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
    balconyAvailable = null,
    gardenAvailable = null,
    waterSource = null,
    ageOfPropertyYears = null,
    constructionStatus = null,
    amenities = null,
    remarks = null,
  } = details ?? {};

  useEffect(() => {
    reset(
      getDefaultValues({
        houseName,
        houseNumber,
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
        balconyAvailable,
        gardenAvailable,
        waterSource,
        ageOfPropertyYears,
        constructionStatus,
        amenities,
        remarks,
      })
    );
  }, [
    houseName,
    houseNumber,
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
    balconyAvailable,
    gardenAvailable,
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
      const payload: UpdateIndependentHouseDetailsRequest = {};

      // Text fields.
      if (values.houseName.trim() !== (old?.houseName ?? "")) {
        payload.houseName = values.houseName.trim() || null;
      }

      if (values.houseNumber.trim() !== (old?.houseNumber ?? "")) {
        payload.houseNumber = values.houseNumber.trim() || null;
      }

      if (values.parkingDetails.trim() !== (old?.parkingDetails ?? "")) {
        payload.parkingDetails = values.parkingDetails.trim() || null;
      }

      if (values.waterSource.trim() !== (old?.waterSource ?? "")) {
        payload.waterSource = values.waterSource.trim() || null;
      }

      if (values.amenities.trim() !== (old?.amenities ?? "")) {
        payload.amenities = values.amenities.trim() || null;
      }

      if (values.remarks.trim() !== (old?.remarks ?? "")) {
        payload.remarks = values.remarks.trim() || null;
      }

      // Integer fields.
      const newBedrooms = values.bedrooms.trim();
      if (!newBedrooms) {
        if (old?.bedrooms != null) payload.bedrooms = null;
      } else if (Number(newBedrooms) !== (old?.bedrooms ?? null)) {
        payload.bedrooms = Number(newBedrooms);
      }

      const newBathrooms = values.bathrooms.trim();
      if (!newBathrooms) {
        if (old?.bathrooms != null) payload.bathrooms = null;
      } else if (Number(newBathrooms) !== (old?.bathrooms ?? null)) {
        payload.bathrooms = Number(newBathrooms);
      }

      const newFloors = values.floors.trim();
      if (!newFloors) {
        if (old?.floors != null) payload.floors = null;
      } else if (Number(newFloors) !== (old?.floors ?? null)) {
        payload.floors = Number(newFloors);
      }

      const newAge = values.ageOfPropertyYears.trim();
      if (!newAge) {
        if (old?.ageOfPropertyYears != null) {
          payload.ageOfPropertyYears = null;
        }
      } else if (
        Number(newAge) !== (old?.ageOfPropertyYears ?? null)
      ) {
        payload.ageOfPropertyYears = Number(newAge);
      }

      // Decimal fields.
      const newBuiltUpArea = values.builtUpArea.trim();
      if (!newBuiltUpArea) {
        if (old?.builtUpArea != null) payload.builtUpArea = null;
      } else if (
        Number(newBuiltUpArea) !== (old?.builtUpArea ?? null)
      ) {
        payload.builtUpArea = Number(newBuiltUpArea);
      }

      const newPlotArea = values.plotArea.trim();
      if (!newPlotArea) {
        if (old?.plotArea != null) payload.plotArea = null;
      } else if (Number(newPlotArea) !== (old?.plotArea ?? null)) {
        payload.plotArea = Number(newPlotArea);
      }

      // Enum fields.
      const newAreaUnit = values.areaUnit || null;
      if (newAreaUnit !== (old?.areaUnit ?? null)) {
        payload.areaUnit = newAreaUnit as AreaUnit | null;
      }

      const newFacing = values.facing || null;
      if (newFacing !== (old?.facing ?? null)) {
        payload.facing = newFacing as PropertyFacing | null;
      }

      const newFurnishing = values.furnishingStatus || null;
      if (newFurnishing !== (old?.furnishingStatus ?? null)) {
        payload.furnishingStatus =
          newFurnishing as FurnishingStatus | null;
      }

      const newConstruction = values.constructionStatus || null;
      if (newConstruction !== (old?.constructionStatus ?? null)) {
        payload.constructionStatus =
          newConstruction as ConstructionStatus | null;
      }

      // Nullable boolean fields.
      const newParking =
        values.parkingAvailable === ""
          ? null
          : values.parkingAvailable === "true";

      if (newParking !== (old?.parkingAvailable ?? null)) {
        payload.parkingAvailable = newParking;
      }

      const newBalcony =
        values.balconyAvailable === ""
          ? null
          : values.balconyAvailable === "true";

      if (newBalcony !== (old?.balconyAvailable ?? null)) {
        payload.balconyAvailable = newBalcony;
      }

      const newGarden =
        values.gardenAvailable === ""
          ? null
          : values.gardenAvailable === "true";

      if (newGarden !== (old?.gardenAvailable ?? null)) {
        payload.gardenAvailable = newGarden;
      }

      if (Object.keys(payload).length === 0) {
        setSuccess(true);
        return;
      }

      const updatedProperty = await updateIndependentHouseDetails(
        property.id,
        payload
      );

      onSaved(updatedProperty);
      reset(getDefaultValues(updatedProperty.independentHouseDetails));
      setSuccess(true);
    } catch (error) {
      setServerError(
        error instanceof Error
          ? error.message
          : "Failed to save independent house details."
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* House information */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-foreground">
          House Information
        </h3>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <FormField
            label="House Name"
            placeholder="Enter house name"
            {...register("houseName")}
            error={errors.houseName?.message}
          />

          <FormField
            label="House Number"
            placeholder="Enter house number"
            {...register("houseNumber")}
            error={errors.houseNumber?.message}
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

      {/* Area and orientation */}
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

      {/* Facilities */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-foreground">
          Facilities and Features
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
            label="Balcony Available"
            value={watch("balconyAvailable")}
            onChange={(value) =>
              setValue("balconyAvailable", value, { shouldDirty: true })
            }
            options={booleanOptions}
          />

          <FormSelect
            label="Garden Available"
            value={watch("gardenAvailable")}
            onChange={(value) =>
              setValue("gardenAvailable", value, { shouldDirty: true })
            }
            options={booleanOptions}
          />

          <FormField
            label="Parking Details"
            placeholder="Enter parking details"
            {...register("parkingDetails")}
            error={errors.parkingDetails?.message}
          />

          <FormField
            label="Water Source"
            placeholder="Enter water source"
            {...register("waterSource")}
            error={errors.waterSource?.message}
          />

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
              setValue("constructionStatus", value, { shouldDirty: true })
            }
            options={constructionOptions}
            placeholder="Select construction status"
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
          Independent house details saved successfully.
        </p>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSaving || !isDirty}
          className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSaving ? "Saving..." : "Save House Details"}
        </button>
      </div>
    </form>
  );
}
