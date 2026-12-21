"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import type {
  AreaUnit,
  CommercialLandDetailsResponse,
  PropertyResponse,
  UpdateCommercialLandDetailsRequest,
} from "@/types/property";
import { updateCommercialLandDetails } from "@/services/property.api";
import FormField from "@/components/shared/forms/form-field";
import FormSelect from "@/components/shared/forms/form-select";

interface CommercialLandDetailsFormProps {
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
  landCategory: z.string().max(100),
  zoningType: z.string().max(100),

  roadAccess: z.string(),

  roadWidthFeet: z.string().refine((value) => {
    if (!value.trim()) return true;
    const number = Number(value);
    return Number.isFinite(number) && number > 0;
  }, "Road width must be greater than zero"),

  roadFacing: z.string(),
  fencingAvailable: z.string(),

  waterSource: z.string().max(200),
  electricityAvailable: z.string(),
  landLevel: z.string().max(100),

  suitableFor: z.string().max(500),
  approvalType: z.string().max(100),
  approvalNumber: z.string().max(100),

  remarks: z.string().max(1000),
});

type FormValues = z.infer<typeof schema>;

function getDefaultValues(
  details: Partial<CommercialLandDetailsResponse> | null = null
): FormValues {
  return {
    surveyNumber: details?.surveyNumber ?? "",
    subdivisionNumber: details?.subdivisionNumber ?? "",
    landArea: details?.landArea?.toString() ?? "",
    areaUnit: details?.areaUnit ?? "",
    landCategory: details?.landCategory ?? "",
    zoningType: details?.zoningType ?? "",
    roadAccess:
      details?.roadAccess == null ? "" : String(details.roadAccess),
    roadWidthFeet: details?.roadWidthFeet?.toString() ?? "",
    roadFacing:
      details?.roadFacing == null ? "" : String(details.roadFacing),
    fencingAvailable:
      details?.fencingAvailable == null
        ? ""
        : String(details.fencingAvailable),
    waterSource: details?.waterSource ?? "",
    electricityAvailable:
      details?.electricityAvailable == null
        ? ""
        : String(details.electricityAvailable),
    landLevel: details?.landLevel ?? "",
    suitableFor: details?.suitableFor ?? "",
    approvalType: details?.approvalType ?? "",
    approvalNumber: details?.approvalNumber ?? "",
    remarks: details?.remarks ?? "",
  };
}

export default function CommercialLandDetailsForm({
  property,
  onSaved,
}: CommercialLandDetailsFormProps) {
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
    defaultValues: getDefaultValues(property.commercialLandDetails),
  });

 const details = property.commercialLandDetails;

const {
  surveyNumber = null,
  subdivisionNumber = null,
  landArea = null,
  areaUnit = null,
  landCategory = null,
  zoningType = null,
  roadAccess = null,
  roadWidthFeet = null,
  roadFacing = null,
  fencingAvailable = null,
  waterSource = null,
  electricityAvailable = null,
  landLevel = null,
  suitableFor = null,
  approvalType = null,
  approvalNumber = null,
  remarks = null,
} = details ?? {};

useEffect(() => {
  reset(
    getDefaultValues({
      surveyNumber,
      subdivisionNumber,
      landArea,
      areaUnit,
      landCategory,
      zoningType,
      roadAccess,
      roadWidthFeet,
      roadFacing,
      fencingAvailable,
      waterSource,
      electricityAvailable,
      landLevel,
      suitableFor,
      approvalType,
      approvalNumber,
      remarks,
    })
  );
}, [
  surveyNumber,
  subdivisionNumber,
  landArea,
  areaUnit,
  landCategory,
  zoningType,
  roadAccess,
  roadWidthFeet,
  roadFacing,
  fencingAvailable,
  waterSource,
  electricityAvailable,
  landLevel,
  suitableFor,
  approvalType,
  approvalNumber,
  remarks,
  reset,
]);

  async function onSubmit(values: FormValues) {
    setIsSaving(true);
    setSuccess(false);
    setServerError("");

    try {
      const payload: UpdateCommercialLandDetailsRequest = {
        roadAccess:
          values.roadAccess === ""
            ? null
            : values.roadAccess === "true",

        roadFacing:
          values.roadFacing === ""
            ? null
            : values.roadFacing === "true",

        fencingAvailable:
          values.fencingAvailable === ""
            ? null
            : values.fencingAvailable === "true",

        electricityAvailable:
          values.electricityAvailable === ""
            ? null
            : values.electricityAvailable === "true",
      };

      const old = details;

      // Text fields
      const textFields = [
        "surveyNumber",
        "subdivisionNumber",
        "landCategory",
        "zoningType",
        "waterSource",
        "landLevel",
        "suitableFor",
        "approvalType",
        "approvalNumber",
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
        if (oldLandArea !== null) {
          payload.landArea = null;
        }
      } else {
        const newValue = Number(landAreaValue);

        if (newValue !== oldLandArea) {
          payload.landArea = newValue;
        }
      }

      const roadWidthValue = values.roadWidthFeet.trim();
      const oldRoadWidth = old?.roadWidthFeet ?? null;

      if (!roadWidthValue) {
        if (oldRoadWidth !== null) {
          payload.roadWidthFeet = null;
        }
      } else {
        const newValue = Number(roadWidthValue);

        if (newValue !== oldRoadWidth) {
          payload.roadWidthFeet = newValue;
        }
      }

      // Area unit
      const newAreaUnit = values.areaUnit || null;

      if (newAreaUnit !== (old?.areaUnit ?? null)) {
        payload.areaUnit = newAreaUnit as AreaUnit | null;
      }

      // Nullable booleans
      const booleanFields = [
        "roadAccess",
        "roadFacing",
        "fencingAvailable",
        "electricityAvailable",
      ] as const;

      for (const field of booleanFields) {
        const newValue =
          values[field] === ""
            ? null
            : values[field] === "true";

        if (newValue !== (old?.[field] ?? null)) {
          payload[field] = newValue;
        }
      }

      if (Object.keys(payload).length === 0) {
        setSuccess(true);
        return;
      }

      const updatedProperty = await updateCommercialLandDetails(
        property.id,
        payload
      );

      onSaved(updatedProperty);
      reset(getDefaultValues(updatedProperty.commercialLandDetails));
      setSuccess(true);
    } catch (error) {
      setServerError(
        error instanceof Error
          ? error.message
          : "Failed to save commercial land details."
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

          <FormField
            label="Land Category"
            placeholder="Example: Commercial plot, Industrial land"
            {...register("landCategory")}
            error={errors.landCategory?.message}
          />

          <FormField
            label="Zoning Type"
            placeholder="Example: Commercial, Industrial, Mixed-use"
            {...register("zoningType")}
            error={errors.zoningType?.message}
          />
        </div>
      </div>

      {/* Land Area and Road Details */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-foreground">
          Land Area and Road Details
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
            label="Road Facing"
            value={watch("roadFacing")}
            onChange={(value) =>
              setValue("roadFacing", value, { shouldDirty: true })
            }
            options={booleanOptions}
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

      {/* Utilities and Land Features */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-foreground">
          Utilities and Land Features
        </h3>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <FormField
            label="Water Source"
            placeholder="Example: Borewell, municipal water"
            {...register("waterSource")}
            error={errors.waterSource?.message}
          />

          <FormSelect
            label="Electricity Available"
            value={watch("electricityAvailable")}
            onChange={(value) =>
              setValue("electricityAvailable", value, {
                shouldDirty: true,
              })
            }
            options={booleanOptions}
          />

          <FormField
            label="Land Level"
            placeholder="Example: Level, elevated, sloping"
            {...register("landLevel")}
            error={errors.landLevel?.message}
          />

          <FormField
            label="Suitable For"
            placeholder="Example: Commercial complex, warehouse"
            {...register("suitableFor")}
            error={errors.suitableFor?.message}
          />
        </div>
      </div>

      {/* Approval Information */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-foreground">
          Approval Information
        </h3>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <FormField
            label="Approval Type"
            placeholder="Example: VMRDA, DTCP"
            {...register("approvalType")}
            error={errors.approvalType?.message}
          />

          <FormField
            label="Approval Number"
            placeholder="Enter approval number"
            {...register("approvalNumber")}
            error={errors.approvalNumber?.message}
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
            htmlFor="commercialLandRemarks"
            className="text-sm font-medium text-foreground"
          >
            Remarks
          </label>

          <textarea
            id="commercialLandRemarks"
            rows={4}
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
          Commercial land details saved successfully.
        </p>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSaving || !isDirty}
          className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSaving ? "Saving..." : "Save Commercial Land Details"}
        </button>
      </div>
    </form>
  );
}
