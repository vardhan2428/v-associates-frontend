import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin } from "lucide-react";
import Container from "@/components/shared/container";
import PropertyGallery from "@/components/public/property-gallery";
import PropertyEnquiryModal from "@/components/public/property-enquiry-modal";
import { getPublicProperty } from "@/services/property.api";
import { getSafeMapEmbedUrl } from "@/lib/maps";
import type { PropertyResponse } from "@/types/property";

type Props = { params: Promise<{ id: string }> };

const loadProperty = cache(async (id: string) => {
  return getPublicProperty(id);
});

const HIDDEN_DETAIL_KEYS = new Set(["id", "propertyId"]);

function priceText(property: PropertyResponse) {
  if (property.expectedPrice == null) return "Price on request";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(property.expectedPrice);
}

function formatDetailValue(value: unknown): string {
  if (typeof value === "boolean") return value ? "Yes" : "No";
  return String(value).replaceAll("_", " ");
}

function detailLines(p: PropertyResponse): Array<{ label: string; value: string }> {
  const data =
    p.apartmentDetails ??
    p.independentHouseDetails ??
    p.villaDetails ??
    p.residentialPlotDetails ??
    p.agriculturalLandDetails ??
    p.commercialPropertyDetails ??
    p.commercialLandDetails;
  if (!data) return [];
  return Object.entries(data)
    .filter(
      ([key, value]) =>
        !HIDDEN_DETAIL_KEYS.has(key) &&
        value !== null &&
        value !== undefined &&
        value !== ""
    )
    .map(([key, value]) => ({
      label: key
        .replace(/([A-Z])/g, " $1")
        .replace(/^./, (c) => c.toUpperCase())
        .trim(),
      value: formatDetailValue(value),
    }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const property = await loadProperty(id).catch(() => null);
  if (!property) {
    return { title: "Property Not Found" };
  }

  const location = [
    property.location?.village,
    property.location?.district,
    property.location?.state,
  ]
    .filter(Boolean)
    .join(", ");
  const title = property.title?.trim() || "Property Listing";
  const description =
    property.description?.slice(0, 155) ||
    `${title}${location ? ` in ${location}` : ""} — ${priceText(property)}.`;
  const primaryImage = property.images?.find((img) => img.isPrimary)?.imageUrl ??
    property.images?.[0]?.imageUrl;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "article",
      images: primaryImage ? [{ url: primaryImage, alt: title }] : undefined,
    },
  };
}

export default async function PropertyDetailsPage({ params }: Props) {
  const { id } = await params;
  const property = await loadProperty(id);
  if (!property) {
    notFound();
  }

  const images =
    property.images
      ?.slice()
      .sort((a, b) => a.displayOrder - b.displayOrder)
      .map((image) => image.imageUrl) ?? [];
  const location = [
    property.location?.village,
    property.location?.mandal,
    property.location?.district,
    property.location?.state,
  ]
    .filter(Boolean)
    .join(", ");
  const details = detailLines(property);
  const mapEmbedUrl = getSafeMapEmbedUrl(property.location?.mapEmbedUrl);

  return (
    <section className="py-10 sm:py-14">
      <Container>
        <Link
          href="/properties"
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-primary"
        >
          <ArrowLeft size={17} />
          Back to Properties
        </Link>

        <div className="grid gap-10 lg:grid-cols-2">
          <PropertyGallery
            images={
              images.length ? images : ["/images/properties/house-1.jpg"]
            }
            title={property.title || "Property"}
          />

          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-brand-green">
              {property.listingPurpose?.replaceAll("_", " ") || "PROPERTY"}
            </p>
            <h1 className="mt-2 font-serif text-3xl font-semibold leading-[1.15] tracking-[-0.01em] text-primary sm:text-4xl">
              {property.title || "Property listing"}
            </h1>
            {location && (
              <p className="mt-3 flex items-center gap-2 text-muted">
                <MapPin size={18} />
                {location}
              </p>
            )}
            <p className="mt-6 font-display text-3xl font-bold tabular-nums text-brand-green">
              {priceText(property)}
              {property.priceNegotiable && (
                <span className="ml-2 text-sm font-normal text-muted">
                  Negotiable
                </span>
              )}
            </p>
            {property.description && (
              <div className="mt-8">
                <h2 className="font-serif text-2xl font-semibold text-primary">
                  About this property
                </h2>
                <p className="mt-3 whitespace-pre-line leading-7 text-muted">
                  {property.description}
                </p>
              </div>
            )}
            <div className="mt-8">
              <PropertyEnquiryModal
                propertyId={property.id}
                propertyTitle={property.title || "Property"}
              />
              <p className="mt-3 text-xs text-muted">
                Contact V Associates for more information.
              </p>
            </div>
          </div>
        </div>

        {details.length > 0 && (
          <section className="mt-12 border-t border-border pt-10">
            <h2 className="font-serif text-2xl font-semibold text-primary">
              Property details
            </h2>
            <dl className="mt-5 grid gap-3 sm:grid-cols-2">
              {details.map(({ label, value }) => (
                <div
                  key={label}
                  className="rounded-lg border border-border p-4 text-sm"
                >
                  <dt className="text-xs font-medium uppercase tracking-wide text-muted">
                    {label}
                  </dt>
                  <dd className="mt-1 font-medium text-foreground">{value}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        {mapEmbedUrl && (
          <section className="mt-12 border-t border-border pt-10">
            <h2 className="font-serif text-2xl font-semibold text-primary">
              Location on map
            </h2>
            <div className="mt-5 overflow-hidden rounded-2xl border border-border bg-surface-muted shadow-sm">
              <iframe
                src={mapEmbedUrl}
                title={`Map location for ${property.title || "property"}`}
                className="h-[340px] w-full border-0 sm:h-[400px]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          </section>
        )}
      </Container>
    </section>
  );
}
