import Image from "next/image";
import Link from "next/link";
import { BedDouble, Bath, Maximize2, MapPin } from "lucide-react";

import FeaturedBadge from "@/components/shared/featured-badge";
import PropertyBadge from "@/components/shared/property-badge";
import { PropertyShareButton } from "@/components/public/property-share-button";
import { Button } from "@/components/ui/button";

export type PropertyCardProps = {
  id: string;
  title: string;
  location: string;
  price: string;
  totalPriceLabel?: string | null;
  image: string;
  images?: string[];
  type: "sale" | "rent";
  purposeLabel?: string;
  category: "residential" | "commercial" | "plot" | "agricultural";
  categoryLabel?: string;
  featured?: boolean;
  bedrooms?: number;
  bathrooms?: number;
  area: string;
  description?: string;
  features?: string[];
  locationDescription?: string;
  nearbyPlaces?: string[];
};

export default function PropertyCard({
  id,
  title,
  location,
  price,
  totalPriceLabel,
  image,
  type,
  purposeLabel,
  category,
  categoryLabel,
  featured,
  bedrooms,
  bathrooms,
  area,
}: PropertyCardProps) {
  const sharePrice = totalPriceLabel
    ? `${price} (${totalPriceLabel})`
    : price;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
      {/* Property image */}
      <div className="relative h-56 shrink-0 overflow-hidden bg-surface-muted">
        <Link
          href={`/properties/${id}`}
          aria-label={`View ${title}`}
          className="block h-full w-full"
        >
          <Image
            src={image}
            alt={title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        <div className="pointer-events-none absolute left-4 right-14 top-4 flex flex-wrap gap-2">
          <PropertyBadge
            label={purposeLabel ?? (type === "sale" ? "For Sale" : "For Rent")}
            variant={type}
          />
          <PropertyBadge
            label={
              categoryLabel ??
              category.charAt(0).toUpperCase() + category.slice(1)
            }
            variant={category}
          />
          {featured && <FeaturedBadge />}
        </div>

        <PropertyShareButton
          id={id}
          title={title}
          price={sharePrice}
          location={location}
          image={image}
          variant="icon"
          className="absolute right-3 top-3 z-10"
        />
      </div>

      {/* Property information */}
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-2">
          <p className="font-display text-xl font-bold tabular-nums text-primary">
            {price}
          </p>
          {totalPriceLabel && (
            <span className="rounded-md bg-brand-green/10 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-brand-green">
              {totalPriceLabel}
            </span>
          )}
        </div>

        <h3 className="line-clamp-1 text-lg font-semibold leading-snug text-foreground transition-colors group-hover:text-brand-green">
          <Link href={`/properties/${id}`} className="hover:underline">
            {title}
          </Link>
        </h3>

        <p
          title={location}
          className="mt-1.5 flex items-start gap-1.5 text-sm leading-5 text-muted"
        >
          <MapPin size={15} className="mt-0.5 shrink-0 text-brand-green" />
          <span className="line-clamp-2">{location}</span>
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-border pt-3.5 text-xs font-medium text-muted">
          {bedrooms !== undefined && (
            <span className="flex items-center gap-1.5">
              <BedDouble size={16} />
              {bedrooms} Beds
            </span>
          )}

          {bathrooms !== undefined && (
            <span className="flex items-center gap-1.5">
              <Bath size={16} />
              {bathrooms} Baths
            </span>
          )}

          <span className="flex items-center gap-1.5 tabular-nums">
            <Maximize2 size={15} />
            {area}
          </span>
        </div>

        <div className="mt-auto pt-5">
          <Button asChild className="w-full">
            <Link href={`/properties/${id}`}>View Property</Link>
          </Button>
        </div>
      </div>
    </article>
  );
}
