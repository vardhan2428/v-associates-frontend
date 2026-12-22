import { Suspense } from "react";
import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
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

  const rawWhatsappDigits = settings?.whatsapp?.replace(/\D/g, "") ?? "";
  const whatsappNumber =
    rawWhatsappDigits.length === 10
      ? `91${rawWhatsappDigits}`
      : rawWhatsappDigits;
  const whatsappUrl = whatsappNumber
    ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
        "Hello V Associates, I would like to enquire about your properties."
      )}`
    : null;

  return (
    <div className="space-y-6 rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-green">
          Reach us
        </p>
        <h2 className="mt-2 font-display text-2xl font-bold text-primary">
          {settings?.businessName || "V Associates Real Estate & Consultancy"}
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted">
          {settings?.tagline ||
            "Serving Visakhapatnam, Vizianagaram and Srikakulam."}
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

        {whatsappUrl && (
          <div className="pt-1">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#169c46] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#12823a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#169c46] focus-visible:ring-offset-2 sm:w-auto"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-4 w-4 shrink-0"
                aria-hidden="true"
              >
                <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.47 0 .1 5.37.1 11.96c0 2.11.55 4.17 1.6 5.99L0 24l6.2-1.63a11.93 11.93 0 0 0 5.86 1.5h.01c6.59 0 11.96-5.37 11.96-11.96 0-3.2-1.24-6.2-3.51-8.43Zm-8.46 18.37h-.01a9.9 9.9 0 0 1-5.05-1.38l-.36-.22-3.68.97.98-3.58-.23-.37a9.9 9.9 0 0 1-1.52-5.31c0-5.48 4.46-9.94 9.94-9.94 2.65 0 5.15 1.03 7.02 2.91a9.88 9.88 0 0 1 2.91 7.03c0 5.48-4.46 9.87-9.99 9.87Zm5.45-7.43c-.3-.15-1.76-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35Z" />
              </svg>
              Chat on WhatsApp
            </a>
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
              Let&apos;s Talk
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
