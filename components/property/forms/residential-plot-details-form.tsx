"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import type {
  AreaUnit,
  PropertyFacing,
  PropertyResponse,
  ResidentialPlotDetailsResponse,
  UpdateResidentialPlotDetailsRequest,
} from "@/types/property";
import FormField from "@/components/shared/forms/form-field";
import FormSelect from "@/components/shared/forms/form-select";
import { updateResidentialPlotDetails } from "@/services/property.api";

interface ResidentialPlotDetailsFormProps {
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

const cornerPlotOptions = [
  { label: "Not specified", value: "" },
  { label: "Yes", value: "true" },
  { label: "No", value: "false" },
];

const schema = z.object({
  plotNumber: z.string().max(50, "Plot number cannot exceed 50 characters"),
  layoutName: z.string().max(150, "Layout name cannot exceed 150 characters"),
  plotArea: z.string().refine((value) => {
    if (!value.trim()) return true;
    const number = Number(value);
    return Number.isFinite(number) && number > 0;
  }, "Plot area must be greater than zero"),
  areaUnit: z.string(),
  plotFacing: z.string(),
  roadWidthFeet: z.string().refine((value) => {
    if (!value.trim()) return true;
    const number = Number(value);
    return Number.isFinite(number) && number > 0;
  }, "Road width must be greater than zero"),
  cornerPlot: z.string(),
  approvalType: z.string().max(100, "Approval type cannot exceed 100 characters"),
  approvalNumber: z.string().max(100, "Approval number cannot exceed 100 characters"),
  boundaryDetails: z.string().max(1000, "Boundary details cannot exceed 1000 characters"),
  remarks: z.string().max(1000, "Remarks cannot exceed 1000 characters"),
});

type FormValues = z.infer<typeof schema>;

function getDefaultValues(
  details: ResidentialPlotDetailsResponse | null
): FormValues {
  return {
    plotNumber: details?.plotNumber ?? "",
    layoutName: details?.layoutName ?? "",
    plotArea: details?.plotArea?.toString() ?? "",
    areaUnit: details?.areaUnit ?? "",
    plotFacing: details?.plotFacing ?? "",
    roadWidthFeet: details?.roadWidthFeet?.toString() ?? "",
    cornerPlot:
      details?.cornerPlot == null ? "" : String(details.cornerPlot),
    approvalType: details?.approvalType ?? "",
    approvalNumber: details?.approvalNumber ?? "",
    boundaryDetails: details?.boundaryDetails ?? "",
    remarks: details?.remarks ?? "",
  };
}

export default function ResidentialPlotDetailsForm({
  property,
  onSaved,
}: ResidentialPlotDetailsFormProps) {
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
    defaultValues: getDefaultValues(property.residentialPlotDetails),
  });

const details = property.residentialPlotDetails;

useEffect(() => {
  reset(
    getDefaultValues({
      plotNumber: details?.plotNumber ?? null,
      layoutName: details?.layoutName ?? null,
      plotArea: details?.plotArea ?? null,
      areaUnit: details?.areaUnit ?? null,
      plotFacing: details?.plotFacing ?? null,
      roadWidthFeet: details?.roadWidthFeet ?? null,
      cornerPlot: details?.cornerPlot ?? null,
      approvalType: details?.approvalType ?? null,
      approvalNumber: details?.approvalNumber ?? null,
      boundaryDetails: details?.boundaryDetails ?? null,
      remarks: details?.remarks ?? null,
    })
  );
}, [
  details?.plotNumber,
  details?.layoutName,
  details?.plotArea,
  details?.areaUnit,
  details?.plotFacing,
  details?.roadWidthFeet,
  details?.cornerPlot,
  details?.approvalType,
  details?.approvalNumber,
  details?.boundaryDetails,
  details?.remarks,
  reset,
]);

  async function onSubmit(values: FormValues) {
    setIsSaving(true);
    setSuccess(false);
    setServerError("");

    try {
      const payload: UpdateResidentialPlotDetailsRequest = {};

      const old = details;

      // Text fields: send only changed values.
      if (values.plotNumber.trim() !== (old?.plotNumber ?? "")) {
        payload.plotNumber = values.plotNumber.trim() || null;
      }

      if (values.layoutName.trim() !== (old?.layoutName ?? "")) {
        payload.layoutName = values.layoutName.trim() || null;
      }

      if (values.approvalType.trim() !== (old?.approvalType ?? "")) {
        payload.approvalType = values.approvalType.trim() || null;
      }

      if (values.approvalNumber.trim() !== (old?.approvalNumber ?? "")) {
        payload.approvalNumber = values.approvalNumber.trim() || null;
      }

      if (values.boundaryDetails.trim() !== (old?.boundaryDetails ?? "")) {
        payload.boundaryDetails = values.boundaryDetails.trim() || null;
      }

      if (values.remarks.trim() !== (old?.remarks ?? "")) {
        payload.remarks = values.remarks.trim() || null;
      }

      // Numeric fields.
      const plotAreaValue = values.plotArea.trim();
      const oldPlotArea = old?.plotArea ?? null;

      if (!plotAreaValue) {
        if (oldPlotArea !== null) payload.plotArea = null;
      } else {
        const newValue = Number(plotAreaValue);
        if (newValue !== oldPlotArea) payload.plotArea = newValue;
      }

      const roadWidthValue = values.roadWidthFeet.trim();
      const oldRoadWidth = old?.roadWidthFeet ?? null;

      if (!roadWidthValue) {
        if (oldRoadWidth !== null) payload.roadWidthFeet = null;
      } else {
        const newValue = Number(roadWidthValue);
        if (newValue !== oldRoadWidth) payload.roadWidthFeet = newValue;
      }

      // Enum fields.
      const newAreaUnit = values.areaUnit || null;
      if (newAreaUnit !== (old?.areaUnit ?? null)) {
        payload.areaUnit = newAreaUnit as AreaUnit | null;
      }

      const newFacing = values.plotFacing || null;
      if (newFacing !== (old?.plotFacing ?? null)) {
        payload.plotFacing = newFacing as PropertyFacing | null;
      }

      // Nullable boolean.
      const newCornerPlot =
        values.cornerPlot === "" ? null : values.cornerPlot === "true";

      if (newCornerPlot !== (old?.cornerPlot ?? null)) {
        payload.cornerPlot = newCornerPlot;
      }

      if (Object.keys(payload).length === 0) {
        setSuccess(true);
        return;
      }

      const updatedProperty = await updateResidentialPlotDetails(
        property.id,
        payload
      );

      onSaved(updatedProperty);
      reset(getDefaultValues(updatedProperty.residentialPlotDetails));
      setSuccess(true);
    } catch (error) {
      setServerError(
        error instanceof Error
          ? error.message
          : "Failed to save residential plot details."
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Plot Information */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-foreground">
          Plot Information
        </h3>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <FormField
            label="Plot Number"
            placeholder="Enter plot number"
            {...register("plotNumber")}
            error={errors.plotNumber?.message}
          />

          <FormField
            label="Layout Name"
            placeholder="Enter layout name"
            {...register("layoutName")}
            error={errors.layoutName?.message}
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
            label="Plot Facing"
            value={watch("plotFacing")}
            onChange={(value) =>
              setValue("plotFacing", value, { shouldDirty: true })
            }
            options={facingOptions}
            placeholder="Select plot facing"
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
            label="Corner Plot"
            value={watch("cornerPlot")}
            onChange={(value) =>
              setValue("cornerPlot", value, { shouldDirty: true })
            }
            options={cornerPlotOptions}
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
            placeholder="Example: DTCP, VMRDA, RERA"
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
            htmlFor="boundaryDetails"
            className="text-sm font-medium text-foreground"
          >
            Boundary Details
          </label>
          <textarea
            id="boundaryDetails"
            rows={3}
            placeholder="Describe the plot boundaries..."
            {...register("boundaryDetails")}
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
          />
          {errors.boundaryDetails && (
            <p className="text-xs text-destructive">
              {errors.boundaryDetails.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <label
            htmlFor="remarks"
            className="text-sm font-medium text-foreground"
          >
            Remarks
          </label>
          <textarea
            id="remarks"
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
          Residential plot details saved successfully.
        </p>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSaving || !isDirty}
          className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSaving ? "Saving..." : "Save Plot Details"}
        </button>
      </div>
    </form>
  );
}
