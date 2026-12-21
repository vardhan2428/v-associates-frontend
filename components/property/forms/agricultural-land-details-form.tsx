"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import type {
  AreaUnit,
  PropertyResponse,
  UpdateAgriculturalLandDetailsRequest,
} from "@/types/property";
import { updateAgriculturalLandDetails } from "@/services/property.api";
import FormField from "@/components/shared/forms/form-field";
import FormSelect from "@/components/shared/forms/form-select";

interface AgriculturalLandDetailsFormProps {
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

const booleanOptions = [
  { label: "Not specified", value: "" },
  { label: "Yes", value: "true" },
  { label: "No", value: "false" },
];

const schema = z.object({
  surveyNumber: z.string().max(50),
  subdivisionNumber: z.string().max(50),

  landArea: z.string().refine((value) => {
    if (!value.trim()) return true;
    const number = Number(value);
    return Number.isFinite(number) && number > 0;
  }, "Land area must be greater than zero"),

  areaUnit: z.string(),
  landType: z.string().max(100),
  soilType: z.string().max(100),
  waterSource: z.string().max(200),
  roadAccess: z.string(),

  roadWidthFeet: z.string().refine((value) => {
    if (!value.trim()) return true;
    const number = Number(value);
    return Number.isFinite(number) && number > 0;
  }, "Road width must be greater than zero"),

  fencingAvailable: z.string(),
  cultivationDetails: z.string().max(2000),
  remarks: z.string().max(1000),
});

type FormValues = z.infer<typeof schema>;

function getDefaultValues(property: PropertyResponse): FormValues {
  const details = property.agriculturalLandDetails;

  return {
    surveyNumber: details?.surveyNumber ?? "",
    subdivisionNumber: details?.subdivisionNumber ?? "",
    landArea: details?.landArea?.toString() ?? "",
    areaUnit: details?.areaUnit ?? "",
    landType: details?.landType ?? "",
    soilType: details?.soilType ?? "",
    waterSource: details?.waterSource ?? "",
    roadAccess:
      details?.roadAccess == null ? "" : String(details.roadAccess),
    roadWidthFeet: details?.roadWidthFeet?.toString() ?? "",
    fencingAvailable:
      details?.fencingAvailable == null
        ? ""
        : String(details.fencingAvailable),
    cultivationDetails: details?.cultivationDetails ?? "",
    remarks: details?.remarks ?? "",
  };
}

export default function AgriculturalLandDetailsForm({
  property,
  onSaved,
}: AgriculturalLandDetailsFormProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: getDefaultValues(property),
  });

const details = property.agriculturalLandDetails;

useEffect(() => {
  reset({
    surveyNumber: details?.surveyNumber ?? "",
    subdivisionNumber: details?.subdivisionNumber ?? "",
    landArea: details?.landArea?.toString() ?? "",
    areaUnit: details?.areaUnit ?? "",
    landType: details?.landType ?? "",
    soilType: details?.soilType ?? "",
    waterSource: details?.waterSource ?? "",
    roadAccess: details?.roadAccess == null ? "" : String(details.roadAccess),
    roadWidthFeet: details?.roadWidthFeet?.toString() ?? "",
    fencingAvailable: details?.fencingAvailable == null ? "" : String(details.fencingAvailable),
    cultivationDetails: details?.cultivationDetails ?? "",
    remarks: details?.remarks ?? "",
  });
}, [
  details?.surveyNumber,
  details?.subdivisionNumber,
  details?.landArea,
  details?.areaUnit,
  details?.landType,
  details?.soilType,
  details?.waterSource,
  details?.roadAccess,
  details?.roadWidthFeet,
  details?.fencingAvailable,
  details?.cultivationDetails,
  details?.remarks,
  reset,
]);

  async function onSubmit(values: FormValues) {
    setIsSaving(true);
    setSuccess(false);
    setServerError("");

    try {
      const payload: UpdateAgriculturalLandDetailsRequest = {
        roadAccess: values.roadAccess === "" ? null : values.roadAccess === "true",
        fencingAvailable:values.fencingAvailable === "" ? null : values.fencingAvailable === "true",
      };
      const old = details;

      // Text fields
      const textFields = [
        "surveyNumber",
        "subdivisionNumber",
        "landType",
        "soilType",
        "waterSource",
        "cultivationDetails",
        "remarks",
      ] as const;

      for (const field of textFields) {
        const newValue = values[field].trim();
        const oldValue = old?.[field] ?? "";

        if (newValue !== oldValue) {
          payload[field] = newValue || null;
        }
      }

      // Numeric fields
      const landAreaValue = values.landArea.trim();
      const oldLandArea = old?.landArea ?? null;

      if (!landAreaValue) {
        if (oldLandArea !== null) payload.landArea = null;
      } else {
        const newValue = Number(landAreaValue);
        if (newValue !== oldLandArea) payload.landArea = newValue;
      }

      const roadWidthValue = values.roadWidthFeet.trim();
      const oldRoadWidth = old?.roadWidthFeet ?? null;

      if (!roadWidthValue) {
        if (oldRoadWidth !== null) payload.roadWidthFeet = null;
      } else {
        const newValue = Number(roadWidthValue);
        if (newValue !== oldRoadWidth) payload.roadWidthFeet = newValue;
      }

      // Area unit
      const newAreaUnit = values.areaUnit || null;

      if (newAreaUnit !== (old?.areaUnit ?? null)) {
        payload.areaUnit = newAreaUnit as AreaUnit | null;
      }

      // Nullable booleans
      const newRoadAccess =
        values.roadAccess === ""
          ? null
          : values.roadAccess === "true";

      if (newRoadAccess !== (old?.roadAccess ?? null)) {
        payload.roadAccess = newRoadAccess;
      }

      const newFencingAvailable =
        values.fencingAvailable === ""
          ? null
          : values.fencingAvailable === "true";

      if (newFencingAvailable !== (old?.fencingAvailable ?? null)) {
        payload.fencingAvailable = newFencingAvailable;
      }

      if (Object.keys(payload).length === 0) {
        setSuccess(true);
        return;
      }

      const updatedProperty = await updateAgriculturalLandDetails(
        property.id,
        payload
      );

      onSaved(updatedProperty);
      reset(getDefaultValues(updatedProperty));
      setSuccess(true);
    } catch (error) {
      setServerError(
        error instanceof Error
          ? error.message
          : "Failed to save agricultural land details."
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Land Identification */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-foreground">
          Land Identification
        </h3>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <FormField
            label="Survey Number"
            placeholder="Enter survey number"
            {...register("surveyNumber")}
            error={errors.surveyNumber?.message}
          />

          <FormField
            label="Subdivision Number"
            placeholder="Enter subdivision number"
            {...register("subdivisionNumber")}
            error={errors.subdivisionNumber?.message}
          />
        </div>
      </div>

      {/* Land Characteristics */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-foreground">
          Land Characteristics
        </h3>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <FormField
            label="Land Area"
            type="number"
            min="0"
            step="any"
            placeholder="Enter land area"
            {...register("landArea")}
            error={errors.landArea?.message}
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

          <FormField
            label="Land Type"
            placeholder="Example: Agricultural, Dry, Wet"
            {...register("landType")}
            error={errors.landType?.message}
          />

          <FormField
            label="Soil Type"
            placeholder="Example: Red soil, Black soil"
            {...register("soilType")}
            error={errors.soilType?.message}
          />

          <FormField
            label="Water Source"
            placeholder="Example: Borewell, Canal, Well"
            {...register("waterSource")}
            error={errors.waterSource?.message}
          />
        </div>
      </div>

      {/* Access and Facilities */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-foreground">
          Access and Facilities
        </h3>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <FormSelect
            label="Road Access"
            value={watch("roadAccess")}
            onChange={(value) =>
              setValue("roadAccess", value, { shouldDirty: true })
            }
            options={booleanOptions}
          />

          <FormField
            label="Road Width (Feet)"
            type="number"
            min="0"
            step="any"
            placeholder="Enter road width"
            {...register("roadWidthFeet")}
            error={errors.roadWidthFeet?.message}
          />

          <FormSelect
            label="Fencing Available"
            value={watch("fencingAvailable")}
            onChange={(value) =>
              setValue("fencingAvailable", value, { shouldDirty: true })
            }
            options={booleanOptions}
          />
        </div>
      </div>

      {/* Additional Information */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-foreground">
          Additional Information
        </h3>

        <div className="space-y-2">
          <label
            htmlFor="cultivationDetails"
            className="text-sm font-medium text-foreground"
          >
            Cultivation Details
          </label>

          <textarea
            id="cultivationDetails"
            rows={4}
            placeholder="Describe current or previous cultivation..."
            {...register("cultivationDetails")}
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
          />

          {errors.cultivationDetails && (
            <p className="text-xs text-destructive">
              {errors.cultivationDetails.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <label
            htmlFor="agriculturalRemarks"
            className="text-sm font-medium text-foreground"
          >
            Remarks
          </label>

          <textarea
            id="agriculturalRemarks"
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
          Agricultural land details saved successfully.
        </p>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSaving || !isDirty}
          className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSaving ? "Saving..." : "Save Agricultural Land Details"}
        </button>
      </div>
    </form>
  );
}
