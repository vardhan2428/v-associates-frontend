"use client";

import { useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { submitPublicEnquiry } from "@/services/enquiry.api";

type PropertyEnquiryFormProps = {
  propertyId: string;
  propertyTitle: string;
  onSuccess?: () => void;
};

const inputClass =
  "w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-brand-green focus:ring-2 focus:ring-brand-green/15";

export default function PropertyEnquiryForm({
  propertyId,
  propertyTitle,
  onSuccess,
}: PropertyEnquiryFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState(
    `I am interested in "${propertyTitle}". Please share more details.`
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      await submitPublicEnquiry({
        propertyId,
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        subject: `Enquiry: ${propertyTitle}`.slice(0, 200),
        message: message.trim(),
        source: "PROPERTY",
      });
      setSubmitted(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to submit your enquiry. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="rounded-2xl border border-brand-green/20 bg-brand-green/5 p-6 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-brand-green" />
        <h3 className="mt-3 text-lg font-semibold text-primary">
          Enquiry sent
        </h3>
        <p className="mt-2 text-sm text-muted">
          Thank you for reaching out about {propertyTitle}. Our team will get
          back to you shortly.
        </p>
        {onSuccess && (
          <Button type="button" className="mt-5" onClick={onSuccess}>
            Close
          </Button>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 p-3">
      <div>
        <label
          htmlFor="enquiry-name"
          className="mb-1.5 block text-sm font-medium text-foreground"
        >
          Full name *
        </label>
        <input
          id="enquiry-name"
          type="text"
          required
          maxLength={150}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your full name"
          className={inputClass}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="enquiry-phone"
            className="mb-1.5 block text-sm font-medium text-foreground"
          >
            Phone number *
          </label>
          <input
            id="enquiry-phone"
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
          <label
            htmlFor="enquiry-email"
            className="mb-1.5 block text-sm font-medium text-foreground"
          >
            Email address *
          </label>
          <input
            id="enquiry-email"
            type="email"
            required
            maxLength={200}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="enquiry-message"
          className="mb-1.5 block text-sm font-medium text-foreground"
        >
          Message *
        </label>
        <textarea
          id="enquiry-message"
          rows={4}
          required
          maxLength={2000}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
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

      <Button type="submit" size="lg" className="w-full" disabled={submitting}>
        {submitting ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Sending enquiry...
          </>
        ) : (
          "Submit Enquiry"
        )}
      </Button>
    </form>
  );
}
