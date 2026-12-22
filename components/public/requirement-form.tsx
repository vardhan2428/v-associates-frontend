"use client";

import { useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { submitPublicRequirement } from "@/services/requirement.api";
import type { ListingPurpose, PropertyType } from "@/types/property";

const inputClass =
  "w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-brand-green focus:ring-2 focus:ring-brand-green/15";

const PROPERTY_TYPE_OPTIONS: Array<{ label: string; value: PropertyType }> = [
  { label: "Apartment / Flat", value: "APARTMENT" },
  { label: "Independent House", value: "INDEPENDENT_HOUSE" },
  { label: "Villa", value: "VILLA" },
  { label: "Residential Plot", value: "RESIDENTIAL_PLOT" },
  { label: "Agricultural Land", value: "AGRICULTURAL_LAND" },
  { label: "Commercial Property", value: "COMMERCIAL_PROPERTY" },
  { label: "Commercial Land", value: "COMMERCIAL_LAND" },
];

export default function RequirementForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [propertyType, setPropertyType] = useState<PropertyType | "">("");
  const [listingPurpose, setListingPurpose] = useState<ListingPurpose | "">("SALE");
  const [preferredLocation, setPreferredLocation] = useState("");
  const [budgetMin, setBudgetMin] = useState("");
  const [budgetMax, setBudgetMax] = useState("");
  const [areaRequirement, setAreaRequirement] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    const minVal = budgetMin.trim() ? Number(budgetMin) : undefined;
    const maxVal = budgetMax.trim() ? Number(budgetMax) : undefined;

    if (minVal !== undefined && maxVal !== undefined && maxVal < minVal) {
      setError("Maximum budget cannot be less than minimum budget.");
      setSubmitting(false);
      return;
    }

    try {
      await submitPublicRequirement({
        name: name.trim(),
        email: email.trim() || undefined,
        phone: phone.trim(),
        propertyType: propertyType || undefined,
        listingPurpose: listingPurpose || undefined,
        preferredLocation: preferredLocation.trim() || undefined,
        budgetMin: minVal,
        budgetMax: maxVal,
        areaRequirement: areaRequirement.trim() || undefined,
        message: message.trim() || undefined,
      });
      setSubmitted(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to submit your requirement. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-brand-green/20 bg-brand-green/5 p-10 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-brand-green" />
        <h2 className="mt-4 font-display text-2xl font-bold text-primary">
          Requirement submitted
        </h2>
        <p className="mt-3 text-sm leading-7 text-muted">
          Thank you! Our team has recorded your property requirement and will
          contact you when suitable listings match.
        </p>
        <Button
          type="button"
          variant="outline"
          className="mt-6"
          onClick={() => {
            setSubmitted(false);
            setName("");
            setEmail("");
            setPhone("");
            setPreferredLocation("");
            setBudgetMin("");
            setBudgetMax("");
            setAreaRequirement("");
            setMessage("");
          }}
        >
          Submit another requirement
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto max-w-3xl space-y-6 rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8"
    >
      <div>
        <h2 className="font-display text-2xl font-bold text-primary">
          Tell us what you&apos;re looking for
        </h2>
        <p className="mt-1 text-sm text-muted">
          Share your preferences and we&apos;ll help match you with the right property.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="req-name" className="mb-1.5 block text-sm font-medium">
            Full name *
          </label>
          <input
            id="req-name"
            type="text"
            required
            maxLength={150}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="req-phone" className="mb-1.5 block text-sm font-medium">
            Phone number *
          </label>
          <input
            id="req-phone"
            type="tel"
            required
            maxLength={20}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98765 43210"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="req-email" className="mb-1.5 block text-sm font-medium">
            Email address
          </label>
          <input
            id="req-email"
            type="email"
            maxLength={200}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com (optional)"
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="req-type" className="mb-1.5 block text-sm font-medium">
            Property type
          </label>
          <Select
            id="req-type"
            value={propertyType}
            onChange={(value) => setPropertyType(value as PropertyType | "")}
            ariaLabel="Property type"
            options={[
              { label: "Any type", value: "" },
              ...PROPERTY_TYPE_OPTIONS,
            ]}
          />
        </div>

        <div>
          <label htmlFor="req-purpose" className="mb-1.5 block text-sm font-medium">
            Purpose
          </label>
          <Select
            id="req-purpose"
            value={listingPurpose}
            onChange={(value) =>
              setListingPurpose(value as ListingPurpose | "")
            }
            ariaLabel="Listing purpose"
            options={[
              { label: "Buy", value: "SALE" },
              { label: "Rent", value: "RENT" },
              { label: "Lease", value: "LEASE" },
            ]}
          />
        </div>

        <div>
          <label htmlFor="req-location" className="mb-1.5 block text-sm font-medium">
            Preferred location
          </label>
          <input
            id="req-location"
            type="text"
            maxLength={200}
            value={preferredLocation}
            onChange={(e) => setPreferredLocation(e.target.value)}
            placeholder="e.g., Visakhapatnam"
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="req-budget-min" className="mb-1.5 block text-sm font-medium">
            Min budget (INR)
          </label>
          <input
            id="req-budget-min"
            type="number"
            min={0}
            value={budgetMin}
            onChange={(e) => setBudgetMin(e.target.value)}
            placeholder="e.g., 2500000"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="req-budget-max" className="mb-1.5 block text-sm font-medium">
            Max budget (INR)
          </label>
          <input
            id="req-budget-max"
            type="number"
            min={0}
            value={budgetMax}
            onChange={(e) => setBudgetMax(e.target.value)}
            placeholder="e.g., 7500000"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="req-area" className="mb-1.5 block text-sm font-medium">
            Area requirement
          </label>
          <input
            id="req-area"
            type="text"
            maxLength={120}
            value={areaRequirement}
            onChange={(e) => setAreaRequirement(e.target.value)}
            placeholder="e.g., 200 sq yds / 1500 sq ft"
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label htmlFor="req-message" className="mb-1.5 block text-sm font-medium">
          Additional details
        </label>
        <textarea
          id="req-message"
          rows={4}
          maxLength={2000}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Facing preference, road width, timeline, or any specific needs..."
          className={inputClass}
        />
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-destructive/25 bg-destructive-soft p-3 text-sm text-destructive"
        >
          {error}
        </p>
      )}

      <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={submitting}>
        {submitting ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Submitting...
          </>
        ) : (
          "Submit Requirement"
        )}
      </Button>
    </form>
  );
}
