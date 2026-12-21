import { Suspense } from "react";
import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import Container from "@/components/shared/container";
import ContactForm from "@/components/public/contact-form";
import { getPublicSettings } from "@/services/settings.api";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Get in touch with V Associates Real Estate and Consultancy for property enquiries across North Coastal Andhra Pradesh.",
};

async function ContactDetails() {
  let settings = null;
  try {
    settings = await getPublicSettings();
  } catch {
    settings = null;
  }

  return (
    <div className="space-y-6 rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-green">
          Reach us
        </p>
        <h2 className="mt-2 font-display text-2xl font-bold text-primary">
          {settings?.businessName || "V Associates Real Estate and Consultancy"}
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted">
          {settings?.tagline ||
            "Serving Visakhapatnam, Vizianagaram, and Srikakulam."}
        </p>
      </div>

      <div className="space-y-4 border-t border-border pt-6 text-sm">
        {settings?.phone && (
          <div className="flex items-start gap-3">
            <Phone className="mt-0.5 h-5 w-5 shrink-0 text-brand-green" />
            <div>
              <p className="font-medium text-primary">Phone</p>
              <a
                href={`tel:${settings.phone}`}
                className="text-muted hover:text-brand-green"
              >
                {settings.phone}
              </a>
            </div>
          </div>
        )}

        {settings?.email && (
          <div className="flex items-start gap-3">
            <Mail className="mt-0.5 h-5 w-5 shrink-0 text-brand-green" />
            <div>
              <p className="font-medium text-primary">Email</p>
              <a
                href={`mailto:${settings.email}`}
                className="text-muted hover:text-brand-green"
              >
                {settings.email}
              </a>
            </div>
          </div>
        )}

        {settings?.address && (
          <div className="flex items-start gap-3">
            <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-brand-green" />
            <div>
              <p className="font-medium text-primary">Office</p>
              <p className="whitespace-pre-line text-muted">{settings.address}</p>
            </div>
          </div>
        )}

        <div className="flex items-start gap-3">
          <Clock className="mt-0.5 h-5 w-5 shrink-0 text-brand-green" />
          <div>
            <p className="font-medium text-primary">Office hours</p>
            <p className="text-muted">
              {settings?.officeHours || "Monday – Saturday, 9:30 AM – 6:30 PM"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ContactPage() {
  return (
    <>
      <section className="bg-primary py-14 text-white sm:py-20">
        <Container>
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-3 inline-flex items-center justify-center gap-2.5">
              <span className="h-px w-6 rounded-full bg-accent" aria-hidden="true" />
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">
                Contact Us
              </p>
              <span className="h-px w-6 rounded-full bg-accent" aria-hidden="true" />
            </div>
            <h1 className="font-serif text-3xl font-semibold leading-[1.12] tracking-[-0.01em] sm:text-5xl">
              Let&apos;s Talk Property
            </h1>
            <p className="mt-4 text-[15px] leading-7 text-white/85 sm:text-base sm:leading-8">
              Have questions about a listing or need real estate advice? Send us
              a message and our team will respond promptly.
            </p>
          </div>
        </Container>
      </section>

      <section className="py-14 sm:py-16">
        <Container>
          <div className="grid gap-8 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <Suspense
                fallback={
                  <div className="h-64 animate-pulse rounded-2xl border border-border bg-surface" />
                }
              >
                <ContactDetails />
              </Suspense>
            </div>

            <div className="lg:col-span-3">
              <ContactForm />
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
