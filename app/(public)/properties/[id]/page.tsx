import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Bath,
  BedDouble,
  ChevronRight,
  Compass,
  MapPin,
  Maximize2,
  ShieldCheck,
  Tag,
} from "lucide-react";
import Container from "@/components/shared/container";
import FeaturedBadge from "@/components/shared/featured-badge";
import PropertyGallery from "@/components/public/property-gallery";
import PropertyEnquiryModal from "@/components/public/property-enquiry-modal";
import { PropertyShareButton } from "@/components/public/property-share-button";
import { getPublicProperty } from "@/services/property.api";
import { getPublicSettings } from "@/services/settings.api";
import { getSafeMapEmbedUrl } from "@/lib/maps";
import {
  formatDisplayPrice,
  formatExtent,
  formatLocationLine,
} from "@/lib/public-property-mapper";
import type { AreaUnit, PropertyResponse, PropertyType } from "@/types/property";

type Props = { params: Promise<{ id: string }> };

const loadProperty = cache(async (id: string) => {
  return getPublicProperty(id);
});

const HIDDEN_DETAIL_KEYS = new Set(["id", "propertyId"]);

const PROPERTY_TYPE_LABELS: Record<PropertyType, string> = {
  RESIDENTIAL_PLOT: "Residential Plot",
  AGRICULTURAL_LAND: "Agricultural Land",
  APARTMENT: "Apartment",
  INDEPENDENT_HOUSE: "Independent House",
  VILLA: "Villa",
  COMMERCIAL_PROPERTY: "Commercial Property",
  COMMERCIAL_LAND: "Commercial Land",
};

const PURPOSE_LABELS: Record<string, string> = {
  SALE: "For Sale",
  RENT: "For Rent",
  LEASE: "For Lease",
};

function formatDetailValue(value: unknown): string {
  if (typeof value === "boolean") return value ? "Yes" : "No";
  return String(value).replaceAll("_", " ");
}

function formatLabel(key: string): string {
  return key
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (c) => c.toUpperCase())
    .trim();
}

function resolveExtent(p: PropertyResponse): {
  area: number | null;
  areaUnit: AreaUnit | null;
} {
  if (p.residentialPlotDetails) {
    return {
      area: p.residentialPlotDetails.plotArea,
      areaUnit: p.residentialPlotDetails.areaUnit,
    };
  }
  if (p.agriculturalLandDetails) {
    return {
      area: p.agriculturalLandDetails.landArea,
      areaUnit: p.agriculturalLandDetails.areaUnit,
    };
  }
  if (p.commercialLandDetails) {
    return {
      area: p.commercialLandDetails.landArea,
      areaUnit: p.commercialLandDetails.areaUnit,
    };
  }
  if (p.apartmentDetails) {
    return {
      area: p.apartmentDetails.builtUpArea,
      areaUnit: p.apartmentDetails.areaUnit,
    };
  }
  if (p.independentHouseDetails) {
    return {
      area:
        p.independentHouseDetails.plotArea ??
        p.independentHouseDetails.builtUpArea,
      areaUnit: p.independentHouseDetails.areaUnit,
    };
  }
  if (p.villaDetails) {
    return {
      area: p.villaDetails.plotArea ?? p.villaDetails.builtUpArea,
      areaUnit: p.villaDetails.areaUnit,
    };
  }
  if (p.commercialPropertyDetails) {
    return {
      area: p.commercialPropertyDetails.builtUpArea,
      areaUnit: p.commercialPropertyDetails.areaUnit,
    };
  }
  return { area: null, areaUnit: null };
}

function resolveQuickFacts(p: PropertyResponse, extentText: string) {
  const facts: Array<{
    label: string;
    value: string;
    icon: "area" | "bed" | "bath" | "facing";
  }> = [];

  if (extentText !== "Contact us for details") {
    facts.push({ label: "Extent", value: extentText, icon: "area" });
  }

  const resDetails =
    p.apartmentDetails ?? p.independentHouseDetails ?? p.villaDetails;
  if (resDetails?.bedrooms != null) {
    facts.push({
      label: "Bedrooms",
      value: `${resDetails.bedrooms} BHK`,
      icon: "bed",
    });
  }
  if (resDetails?.bathrooms != null) {
    facts.push({
      label: "Bathrooms",
      value: String(resDetails.bathrooms),
      icon: "bath",
    });
  }

  const facing =
    p.residentialPlotDetails?.plotFacing ??
    p.independentHouseDetails?.facing ??
    p.villaDetails?.facing;
  if (facing) {
    facts.push({
      label: "Facing",
      value: facing.replaceAll("_", " "),
      icon: "facing",
    });
  }

  return facts.slice(0, 4);
}

function detailLines(
  p: PropertyResponse
): Array<{ label: string; value: string }> {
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
      label: formatLabel(key),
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
    property.location?.mandal,
    property.location?.district,
    property.location?.state,
  ]
    .filter(Boolean)
    .join(", ");
  const { area, areaUnit } = resolveExtent(property);
  const { primary, totalLabel } = formatDisplayPrice(
    property.expectedPrice,
    area,
    areaUnit,
    property.listingPurpose
  );
  const extentText = formatExtent(area, areaUnit);

  const title = property.title?.trim() || "Property Listing";
  const summaryParts = [
    primary,
    totalLabel,
    extentText !== "Contact us for details" ? extentText : null,
    location || null,
  ].filter(Boolean);
  const description =
    property.description?.trim().slice(0, 155) ||
    `${title} — ${summaryParts.join(" · ")}.`;

  const primaryImage =
    property.images?.find((img) => img.isPrimary)?.imageUrl ??
    property.images?.[0]?.imageUrl;

  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ).replace(/\/$/, "");
  const pageUrl = `${siteUrl}/properties/${id}`;

  return {
    title,
    description,
    alternates: {
      canonical: pageUrl,
    },
    openGraph: {
      title,
      description,
      url: pageUrl,
      siteName: "V Associates Real Estate and Consultancy",
      locale: "en_IN",
      type: "article",
      images: primaryImage
        ? [{ url: primaryImage, alt: title }]
        : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: primaryImage ? [primaryImage] : undefined,
    },
  };
}

export default async function PropertyDetailsPage({ params }: Props) {
  const { id } = await params;
  const [property, settings] = await Promise.all([
    loadProperty(id),
    getPublicSettings().catch(() => null),
  ]);

  if (!property) {
    notFound();
  }

  const title = property.title?.trim() || "Property listing";
  const images =
    property.images
      ?.slice()
      .sort((a, b) => a.displayOrder - b.displayOrder)
      .map((image) => image.imageUrl) ?? [];

  const shortLocation = formatLocationLine(
    property.location?.village,
    property.location?.mandal,
    property.location?.district
  );
  const fullLocation = [
    property.location?.village,
    property.location?.mandal,
    property.location?.district,
    property.location?.state,
  ]
    .filter(Boolean)
    .join(", ");
  const locationWithPin = property.location?.pincode
    ? `${fullLocation}${fullLocation ? " – " : ""}${property.location.pincode}`
    : fullLocation;

  const { area, areaUnit } = resolveExtent(property);
  const extentText = formatExtent(area, areaUnit);
  const {
    primary: displayPrice,
    totalLabel,
    totalAmount,
  } = formatDisplayPrice(
    property.expectedPrice,
    area,
    areaUnit,
    property.listingPurpose
  );

  const quickFacts = resolveQuickFacts(property, extentText);
  const details = detailLines(property);
  const mapEmbedUrl = getSafeMapEmbedUrl(property.location?.mapEmbedUrl);

  const rawWhatsappDigits = settings?.whatsapp?.replace(/\D/g, "") ?? "";
  const whatsappNumber =
    rawWhatsappDigits.length === 10
      ? `91${rawWhatsappDigits}`
      : rawWhatsappDigits;
  const whatsappUrl = whatsappNumber
    ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
        `Hello V Associates, I am interested in "${title}" (${shortLocation}). Could you share more details?`
      )}`
    : null;

  const purposeLabel =
    (property.listingPurpose && PURPOSE_LABELS[property.listingPurpose]) ||
    "Listing";
  const typeLabel = PROPERTY_TYPE_LABELS[property.propertyType] || "Property";

  return (
    <div className="bg-background pb-16 pt-6 sm:pb-20 sm:pt-8">
      <Container>
        {/* Breadcrumb & back navigation */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <nav
            aria-label="Breadcrumb"
            className="flex min-w-0 items-center gap-1.5 text-xs font-medium text-muted sm:text-sm"
          >
            <Link href="/" className="transition hover:text-primary">
              Home
            </Link>
            <ChevronRight size={14} className="shrink-0 opacity-60" />
            <Link href="/properties" className="transition hover:text-primary">
              Properties
            </Link>
            <ChevronRight size={14} className="shrink-0 opacity-60" />
            <span className="truncate text-primary">{title}</span>
          </nav>

          <Link
            href="/properties"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-primary transition hover:bg-surface-muted sm:text-sm"
          >
            <ArrowLeft size={15} />
            All Properties
          </Link>
        </div>

        {/* Hero grid: Gallery + Sticky Summary Card */}
        <div className="grid items-start gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <PropertyGallery
              images={
                images.length ? images : ["/images/properties/house-1.jpg"]
              }
              title={title}
            />
          </div>

          <aside className="rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-7 lg:sticky lg:top-24 lg:col-span-5">
            {/* Badges */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-green/10 px-3 py-1 text-xs font-semibold text-brand-green">
                <Tag size={12} />
                {purposeLabel}
              </span>
              <span className="rounded-full bg-surface-muted px-3 py-1 text-xs font-semibold text-primary">
                {typeLabel}
              </span>
              {property.featured && <FeaturedBadge />}
            </div>

            {/* Title & location */}
            <h1 className="mt-4 font-serif text-2xl font-semibold leading-[1.18] tracking-[-0.01em] text-primary sm:text-3xl">
              {title}
            </h1>

            {locationWithPin && (
              <p className="mt-3 flex items-start gap-2 text-sm leading-6 text-muted">
                <MapPin size={16} className="mt-1 shrink-0 text-brand-green" />
                <span>{locationWithPin}</span>
              </p>
            )}

            {/* Price & Extent highlight */}
            <div className="mt-6 rounded-xl border border-brand-green/15 bg-surface-muted/70 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                {property.listingPurpose === "RENT"
                  ? "Monthly Rent"
                  : "Expected Price"}
              </p>
              <div className="mt-1 flex flex-wrap items-baseline gap-2.5">
                <p className="font-display text-3xl font-bold tabular-nums text-primary">
                  {displayPrice}
                </p>
                {property.priceNegotiable && (
                  <span className="rounded-md bg-surface px-2 py-0.5 text-xs font-semibold text-brand-green ring-1 ring-brand-green/20">
                    Negotiable
                  </span>
                )}
              </div>

              {(totalAmount || extentText !== "Contact us for details") && (
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-border/80 pt-3 text-xs font-medium text-muted">
                  {totalAmount && (
                    <span>
                      Total:{" "}
                      <strong className="tabular-nums text-brand-green">
                        {totalAmount}
                      </strong>
                    </span>
                  )}
                  {extentText !== "Contact us for details" && (
                    <span>
                      Extent:{" "}
                      <strong className="tabular-nums text-foreground">
                        {extentText}
                      </strong>
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Quick facts */}
            {quickFacts.length > 0 && (
              <div className="mt-5 grid grid-cols-2 gap-2.5">
                {quickFacts.map((fact) => (
                  <div
                    key={fact.label}
                    className="flex items-center gap-2.5 rounded-xl border border-border bg-background/70 px-3 py-2.5"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-green/10 text-brand-green">
                      {fact.icon === "area" && <Maximize2 size={15} />}
                      {fact.icon === "bed" && <BedDouble size={15} />}
                      {fact.icon === "bath" && <Bath size={15} />}
                      {fact.icon === "facing" && <Compass size={15} />}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium text-muted">
                        {fact.label}
                      </p>
                      <p className="truncate text-sm font-semibold tabular-nums text-primary">
                        {fact.value}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Actions */}
            <div className="mt-6 space-y-2.5">
              <PropertyEnquiryModal
                propertyId={property.id}
                propertyTitle={title}
              />

              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#169c46] px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#12823a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#169c46] focus-visible:ring-offset-2"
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
              )}

              <PropertyShareButton
                id={property.id}
                title={title}
                price={
                  totalLabel
                    ? `${displayPrice} (${totalLabel})`
                    : displayPrice
                }
                location={shortLocation}
                image={images[0] || "/images/properties/house-1.jpg"}
                variant="button"
              />
            </div>

            <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-xs text-muted">
              <ShieldCheck size={14} className="shrink-0 text-brand-green" />
              Direct V Associates consultancy &amp; site visit support
            </p>
          </aside>
        </div>

        {/* Lower sections */}
        <div className="mt-10 space-y-8">
          {property.description && (
            <section className="rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8">
              <div className="mb-2 inline-flex items-center gap-2.5">
                <span
                  className="h-px w-6 rounded-full bg-accent"
                  aria-hidden="true"
                />
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-green">
                  Overview
                </p>
              </div>
              <h2 className="font-serif text-2xl font-semibold text-primary sm:text-[1.75rem]">
                About this property
              </h2>
              <p className="mt-4 max-w-4xl whitespace-pre-line text-[15px] leading-7 text-muted">
                {property.description}
              </p>
            </section>
          )}

          {details.length > 0 && (
            <section className="rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8">
              <div className="mb-2 inline-flex items-center gap-2.5">
                <span
                  className="h-px w-6 rounded-full bg-accent"
                  aria-hidden="true"
                />
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-green">
                  Specifications
                </p>
              </div>
              <h2 className="font-serif text-2xl font-semibold text-primary sm:text-[1.75rem]">
                Property details
              </h2>
              <dl className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {details.map(({ label, value }) => (
                  <div
                    key={label}
                    className="rounded-xl border border-border bg-background/60 p-4 transition hover:border-brand-green/30 hover:bg-surface-muted/50"
                  >
                    <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
                      {label}
                    </dt>
                    <dd className="mt-1.5 text-sm font-semibold tabular-nums text-foreground">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {(locationWithPin || property.location?.remark || mapEmbedUrl) && (
            <section className="rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8">
              <div className="mb-2 inline-flex items-center gap-2.5">
                <span
                  className="h-px w-6 rounded-full bg-accent"
                  aria-hidden="true"
                />
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-green">
                  Location
                </p>
              </div>
              <h2 className="font-serif text-2xl font-semibold text-primary sm:text-[1.75rem]">
                Location &amp; map
              </h2>

              {locationWithPin && (
                <p className="mt-3 flex items-start gap-2 text-sm text-muted">
                  <MapPin
                    size={17}
                    className="mt-0.5 shrink-0 text-brand-green"
                  />
                  <span>{locationWithPin}</span>
                </p>
              )}

              {property.location?.remark && (
                <p className="mt-2 whitespace-pre-line text-sm leading-6 text-muted">
                  {property.location.remark}
                </p>
              )}

              {mapEmbedUrl && (
                <div className="mt-5 overflow-hidden rounded-2xl border border-border bg-surface-muted">
                  <iframe
                    src={mapEmbedUrl}
                    title={`Map location for ${title}`}
                    className="h-[340px] w-full border-0 sm:h-[420px]"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                  />
                </div>
              )}
            </section>
          )}
        </div>
      </Container>
    </div>
  );
}
