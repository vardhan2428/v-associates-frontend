"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Save } from "lucide-react";

import type {
  ListingPurpose,
  PropertyResponse,
  UpdateBasicPropertyRequest,
} from "@/types/property";

import FormField from "@/components/shared/forms/form-field";
import FormSelect from "@/components/shared/forms/form-select";
import { updateBasicDetails } from "@/services/property.api";

const basicDetailsSchema = z.object({
  title: z.string().max(200, "Title cannot exceed 200 characters"),
  description: z.string(),
  listingPurpose: z.enum(["SALE", "RENT", "LEASE"]).or(z.literal("")),
  expectedPrice: z.string().refine(
        (value) =>
            value.trim() === "" ||
            (Number.isFinite(Number(value)) && Number(value) > 0),
        "Expected price must be greater than zero"
    ),
  priceNegotiable: z.boolean(),
});

type BasicDetailsFormValues = z.infer<typeof basicDetailsSchema>;

interface BasicDetailsFormProps {
  property: PropertyResponse;
  onSaved: (updatedProperty: PropertyResponse) => void;
}

const listingPurposeOptions = [
  { label: "Sale", value: "SALE" },
  { label: "Rent", value: "RENT" },
  { label: "Lease", value: "LEASE" },
];

export default function BasicDetailsForm({
  property,
  onSaved,
}: BasicDetailsFormProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isDirty },
  } = useForm<BasicDetailsFormValues>({
    resolver: zodResolver(basicDetailsSchema),
    defaultValues: {
      title: property.title ?? "",
      description: property.description ?? "",
      listingPurpose: property.listingPurpose ?? "",
      expectedPrice: property.expectedPrice?.toString() ?? "",
      priceNegotiable: property.priceNegotiable,
    },
  });

  useEffect(() => {
    reset({
      title: property.title ?? "",
      description: property.description ?? "",
      listingPurpose: property.listingPurpose ?? "",
      expectedPrice: property.expectedPrice?.toString() ?? "",
      priceNegotiable: property.priceNegotiable,
    });
  }, [property, reset]);

  const priceNegotiable = watch("priceNegotiable");

  const onSubmit = async (values: BasicDetailsFormValues) => {
    try {
      setIsSaving(true);
      setError(null);
      setSuccess(false);

      const payload: UpdateBasicPropertyRequest = {};

      if (values.title !== (property.title ?? "")) {
        payload.title = values.title.trim() || null;
      }

      if (values.description !== (property.description ?? "")) {
        payload.description = values.description.trim() || null;
      }

      if (values.listingPurpose !== (property.listingPurpose ?? "")) {
        payload.listingPurpose = values.listingPurpose
          ? (values.listingPurpose as ListingPurpose)
          : null;
      }

      const normalizedPrice = values.expectedPrice.trim();
      const originalPrice = property.expectedPrice?.toString() ?? "";

      if (normalizedPrice !== originalPrice) {
        payload.expectedPrice = normalizedPrice
          ? Number(normalizedPrice)
          : null;
      }

      if (values.priceNegotiable !== property.priceNegotiable) {
        payload.priceNegotiable = values.priceNegotiable;
      }

      if (Object.keys(payload).length === 0) {
        setSuccess(true);
        return;
      }

      const updatedProperty = await updateBasicDetails(
        property.id,
        payload
      );

      onSaved(updatedProperty);

      reset({
        title: updatedProperty.title ?? "",
        description: updatedProperty.description ?? "",
        listingPurpose: updatedProperty.listingPurpose ?? "",
        expectedPrice: updatedProperty.expectedPrice?.toString() ?? "",
        priceNegotiable: updatedProperty.priceNegotiable,
      });
      
      setSuccess(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save basic details."
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <FormField
        label="Property Title"
        {...register("title")}
        placeholder="Enter property title"
        error={errors.title?.message}
      />

      <div className="space-y-2">
        <label className="text-sm font-medium">
          Description
        </label>

        <textarea
          {...register("description")}
          rows={4}
          placeholder="Describe the property..."
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      <FormSelect
        label="Listing Purpose"
        value={watch("listingPurpose")}
        options={listingPurposeOptions}
        onChange={(value) =>
          setValue("listingPurpose", value as ListingPurpose, {
            shouldDirty: true,
            shouldValidate: true,
          })
        }
        placeholder="Select listing purpose"
      />

      <div className="space-y-1.5">
        <FormField
          label="Price per Unit / Extent (₹)"
          type="number"
          {...register("expectedPrice")}
          placeholder="Enter price per sq yd, sq ft, or acre"
          error={errors.expectedPrice?.message}
        />
        <p className="text-xs text-muted">
          Enter the rate per unit (for Rent, enter monthly rent). Total amount
          is calculated automatically from the property extent.
        </p>
      </div>

      <div className="flex items-center gap-3">
        <input
          id="priceNegotiable"
          type="checkbox"
          checked={priceNegotiable}
          onChange={(event) =>
            setValue("priceNegotiable", event.target.checked, {
              shouldDirty: true,
            })
          }
          className="h-4 w-4 rounded border-input"
        />

        <label
          htmlFor="priceNegotiable"
          className="text-sm font-medium"
        >
          Price is negotiable
        </label>
      </div>

      {error && (
        <p className="text-sm text-destructive">{error}</p>
      )}

      {success && (
        <p className="text-sm text-success">
          Basic details saved successfully.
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

          {isSaving ? "Saving..." : "Save Basic Details"}
        </button>
      </div>
    </form>
  );
}
