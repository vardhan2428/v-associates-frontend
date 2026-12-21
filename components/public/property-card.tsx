import Image from "next/image";
import Link from "next/link";
import { BedDouble, Bath, Maximize2, MapPin } from "lucide-react";

import PropertyBadge from "@/components/shared/property-badge";
import { Button } from "@/components/ui/button";

export type PropertyCardProps = {
  id: string;
  title: string;
  location: string;
  price: string;
  image: string;
  images?: string[];
  type: "sale" | "rent";
  category: "residential" | "commercial" | "plot" | "agricultural";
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
  image,
  type,
  category,
  bedrooms,
  bathrooms,
  area,
}: PropertyCardProps) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
      {/* Property image */}
      <div className="relative h-56 shrink-0 overflow-hidden">
        <Image
          src={image}
          alt={title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />

        <div className="absolute left-4 top-4 flex gap-2">
          <PropertyBadge
            label={type === "sale" ? "For Sale" : "For Rent"}
            variant={type}
          />
          <PropertyBadge
            label={
              category.charAt(0).toUpperCase() + category.slice(1)
            }
            variant={category}
          />
        </div>
      </div>

      {/* Property information */}
      <div className="flex flex-1 flex-col p-5">
        <p className="mb-1.5 font-display text-xl font-bold tabular-nums text-primary">
          {price}
        </p>

        <h3 className="line-clamp-1 text-lg font-semibold leading-snug text-foreground transition-colors group-hover:text-brand-green">
          {title}
        </h3>

        <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted">
          <MapPin size={15} className="shrink-0 text-brand-green" />
          <span className="truncate">{location}</span>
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

          <span className="flex items-center gap-1.5">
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
