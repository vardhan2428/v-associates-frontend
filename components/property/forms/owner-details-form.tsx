"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Save } from "lucide-react";

import FormField from "@/components/shared/forms/form-field";
import type {
  PropertyResponse,
  UpdateOwnerDetailsRequest,
} from "@/types/property";
import { updateOwnerDetails } from "@/services/property.api";

const ownerDetailsSchema = z.object({
  ownerName: z.string().max(150, "Owner name cannot exceed 150 characters"),
  contactNumber: z
    .string()
    .refine(
      (value) =>
        value.trim() === "" ||
        /^\+?[0-9][0-9 -]{5,18}[0-9]$/.test(value.trim()),
      "Enter a valid contact number"
    ),
  additionalDetails: z
    .string()
    .max(1000, "Additional details cannot exceed 1000 characters"),
});

type OwnerDetailsFormValues = z.infer<typeof ownerDetailsSchema>;

interface OwnerDetailsFormProps {
  property: PropertyResponse;
  onSaved: (updatedProperty: PropertyResponse) => void;
}

export default function OwnerDetailsForm({
  property,
  onSaved,
}: OwnerDetailsFormProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<OwnerDetailsFormValues>({
    resolver: zodResolver(ownerDetailsSchema),
    defaultValues: {
      ownerName: property.ownerDetails?.ownerName ?? "",
      contactNumber: property.ownerDetails?.contactNumber ?? "",
      additionalDetails: property.ownerDetails?.additionalDetails ?? "",
    },
  });

  useEffect(() => {
    reset({
      ownerName: property.ownerDetails?.ownerName ?? "",
      contactNumber: property.ownerDetails?.contactNumber ?? "",
      additionalDetails: property.ownerDetails?.additionalDetails ?? "",
    });
  }, [property, reset]);

  const onSubmit = async (values: OwnerDetailsFormValues) => {
    try {
      setIsSaving(true);
      setError(null);
      setSuccess(false);

      const current = property.ownerDetails;

      const payload: UpdateOwnerDetailsRequest = {};

      if (values.ownerName !== (current?.ownerName ?? "")) {
        payload.ownerName = values.ownerName.trim() || null;
      }

      if (values.contactNumber !== (current?.contactNumber ?? "")) {
        payload.contactNumber = values.contactNumber.trim() || null;
      }

      if (
        values.additionalDetails !==
        (current?.additionalDetails ?? "")
      ) {
        payload.additionalDetails =
          values.additionalDetails.trim() || null;
      }

      if (Object.keys(payload).length === 0) {
        setSuccess(true);
        return;
      }

      const updatedProperty = await updateOwnerDetails(
        property.id,
        payload
      );

      onSaved(updatedProperty);

      reset({
        ownerName: updatedProperty.ownerDetails?.ownerName ?? "",
        contactNumber:
          updatedProperty.ownerDetails?.contactNumber ?? "",
        additionalDetails:
          updatedProperty.ownerDetails?.additionalDetails ?? "",
      });

      setSuccess(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save owner details."
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <FormField
        label="Owner Name"
        {...register("ownerName")}
        placeholder="Enter owner name"
        error={errors.ownerName?.message}
      />

      <FormField
        label="Contact Number"
        type="tel"
        {...register("contactNumber")}
        placeholder="Enter contact number"
        error={errors.contactNumber?.message}
      />

      <div className="space-y-2">
        <label className="text-sm font-medium text-foreground">
          Additional Details
        </label>

        <textarea
          {...register("additionalDetails")}
          rows={4}
          placeholder="Enter any additional owner information..."
          className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15"
        />

        {errors.additionalDetails && (
          <p className="text-xs text-destructive">
            {errors.additionalDetails.message}
          </p>
        )}
      </div>

      {error && (
        <p className="text-sm text-destructive">{error}</p>
      )}

      {success && (
        <p className="text-sm text-success">
          Owner details saved successfully.
        </p>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSaving || !isDirty}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSaving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}

          {isSaving ? "Saving..." : "Save Owner Details"}
        </button>
      </div>
    </form>
  );
}
