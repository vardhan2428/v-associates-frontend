
"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import type {
  PropertyResponse,
  UpdatePropertyLocationRequest,
} from "@/types/property";
import { updatePropertyLocation } from "@/services/property.api";
import FormField from "@/components/shared/forms/form-field";

interface LocationDetailsFormProps {
  property: PropertyResponse;
  onSaved: (updatedProperty: PropertyResponse) => void;
}

const locationSchema = z.object({
  village: z.string().max(100, "Village cannot exceed 100 characters"),
  mandal: z.string().max(100, "Mandal cannot exceed 100 characters"),
  district: z.string().max(100, "District cannot exceed 100 characters"),
  state: z.string().max(100, "State cannot exceed 100 characters"),

  pincode: z.string().refine(
    (value) => value.trim() === "" || /^[1-9][0-9]{5}$/.test(value.trim()),
    "Enter a valid 6-digit Indian PIN code"
  ),

  longitude: z.string().refine((value) => {
    if (value.trim() === "") return true;
    const number = Number(value);
    return Number.isFinite(number) && number >= -180 && number <= 180;
  }, "Longitude must be between -180 and 180"),

  latitude: z.string().refine((value) => {
    if (value.trim() === "") return true;
    const number = Number(value);
    return Number.isFinite(number) && number >= -90 && number <= 90;
  }, "Latitude must be between -90 and 90"),

  remark: z.string().max(1000, "Remark cannot exceed 1000 characters"),
});

type LocationFormValues = z.infer<typeof locationSchema>;

function getDefaultValues(
  property: PropertyResponse
): LocationFormValues {
  const location = property.location;

  return {
    village: location?.village ?? "",
    mandal: location?.mandal ?? "",
    district: location?.district ?? "",
    state: location?.state ?? "",
    pincode: location?.pincode ?? "",
    longitude: location?.longitude?.toString() ?? "",
    latitude: location?.latitude?.toString() ?? "",
    remark: location?.remark ?? "",
  };
}

export default function LocationDetailsForm({
  property,
  onSaved,
}: LocationDetailsFormProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<LocationFormValues>({
    resolver: zodResolver(locationSchema),
    defaultValues: getDefaultValues(property),
  });

  const location = property.location;
  const village = location?.village ?? "";
  const mandal = location?.mandal ?? "";
  const district = location?.district ?? "";
  const state = location?.state ?? "";
  const pincode = location?.pincode ?? "";
  const longitude = location?.longitude?.toString() ?? "";
  const latitude = location?.latitude?.toString() ?? "";
  const remark = location?.remark ?? "";

  // Reset only when location data changes.
  // Changes to other property sections won't discard this form's edits.
  useEffect(() => {
    reset({
      village,
      mandal,
      district,
      state,
      pincode,
      longitude,
      latitude,
      remark,
    });
  }, [village, mandal, district, state, pincode, longitude, latitude, remark, reset]);

  async function onSubmit(values: LocationFormValues) {
    setIsSaving(true);
    setSuccess(false);
    setServerError("");

    try {
      const payload: UpdatePropertyLocationRequest = {};

      const stringFields = [
        "village",
        "mandal",
        "district",
        "state",
        "pincode",
        "remark",
      ] as const;

      // Include only changed string fields.
      // Send null when an existing value has been cleared.
      for (const field of stringFields) {
        const newValue = values[field].trim();
        const oldValue = location?.[field] ?? "";

        if (newValue !== oldValue) {
          payload[field] = newValue || null;
        }
      }

      // Longitude
      const longitudeValue = values.longitude.trim();
      const oldLongitude = location?.longitude ?? null;

      if (longitudeValue === "") {
        if (oldLongitude !== null) {
          payload.longitude = null;
        }
      } else {
        const newLongitude = Number(longitudeValue);

        if (newLongitude !== oldLongitude) {
          payload.longitude = newLongitude;
        }
      }

      // Latitude
      const latitudeValue = values.latitude.trim();
      const oldLatitude = location?.latitude ?? null;

      if (latitudeValue === "") {
        if (oldLatitude !== null) {
          payload.latitude = null;
        }
      } else {
        const newLatitude = Number(latitudeValue);

        if (newLatitude !== oldLatitude) {
          payload.latitude = newLatitude;
        }
      }

      // Nothing changed.
      if (Object.keys(payload).length === 0) {
        setSuccess(true);
        return;
      }

      const updatedProperty = await updatePropertyLocation(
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
          : "Failed to save location details."
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <FormField
          label="Village"
          placeholder="Enter village"
          {...register("village")}
          error={errors.village?.message}
        />

        <FormField
          label="Mandal"
          placeholder="Enter mandal"
          {...register("mandal")}
          error={errors.mandal?.message}
        />

        <FormField
          label="District"
          placeholder="Enter district"
          {...register("district")}
          error={errors.district?.message}
        />

        <FormField
          label="State"
          placeholder="Enter state"
          {...register("state")}
          error={errors.state?.message}
        />

        <FormField
          label="PIN Code"
          placeholder="Enter 6-digit PIN code"
          maxLength={6}
          inputMode="numeric"
          {...register("pincode")}
          error={errors.pincode?.message}
        />

        <div />

        <FormField
          label="Longitude"
          type="number"
          step="any"
          placeholder="Example: 80.6480"
          {...register("longitude")}
          error={errors.longitude?.message}
        />

        <FormField
          label="Latitude"
          type="number"
          step="any"
          placeholder="Example: 16.5062"
          {...register("latitude")}
          error={errors.latitude?.message}
        />
      </div>

      <div className="space-y-2">
        <label
          htmlFor="location-remark"
          className="text-sm font-medium text-foreground"
        >
          Location Remark
        </label>

        <textarea
          id="location-remark"
          rows={3}
          placeholder="Add any additional location information..."
          {...register("remark")}
          aria-invalid={!!errors.remark}
          className={`w-full rounded-lg border bg-background px-3 py-2 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15 ${
            errors.remark ? "border-destructive" : "border-input"
          }`}
        />

        {errors.remark && (
          <p className="text-xs text-destructive">
            {errors.remark.message}
          </p>
        )}
      </div>

      {serverError && (
        <p className="text-sm text-destructive">{serverError}</p>
      )}

      {success && (
        <p className="text-sm text-success">
          Location details saved successfully.
        </p>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSaving || !isDirty}
          className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSaving ? "Saving..." : "Save Location Details"}
        </button>
      </div>
    </form>
  );
}
