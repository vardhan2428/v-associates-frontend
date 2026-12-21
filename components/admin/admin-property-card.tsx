import Image from "next/image";
import Link from "next/link";
import {
  MapPin,
  Pencil,
  Trash2,
  Eye,
  Image as ImageIcon,
} from "lucide-react";
import type {
  PropertyStatus,
} from "@/types/property";

export type AdminProperty = {
  id: string;
  title: string;
  location: string;
  price: string;
  category: string;
  status: PropertyStatus;
  image: string | null;

  // Optional property details
  bedrooms?: number;
  bathrooms?: number;
  area?: string;
};

type AdminPropertyCardProps = {
  property: AdminProperty;
  onDelete?: (id: string, title: string) => void;
  deleting?: boolean;
};

const statusLabels: Record<PropertyStatus, string> = {
  DRAFT: "Draft",
  PUBLISHED: "Published",
  AVAILABLE: "Available",
  UNDER_NEGOTIATION: "Under Negotiation",
  SOLD: "Sold",
  RENTED: "Rented",
  LEASED: "Leased",
  INACTIVE: "Inactive",
};

const statusStyles: Record<PropertyStatus, string> = {
  DRAFT: "bg-surface-muted text-muted",
  PUBLISHED: "bg-success-soft text-success",
  AVAILABLE: "bg-success-soft text-success",
  UNDER_NEGOTIATION: "bg-warning-soft text-warning",
  SOLD: "bg-info-soft text-info",
  RENTED: "bg-info-soft text-info",
  LEASED: "bg-info-soft text-info",
  INACTIVE: "bg-surface-muted text-muted",
};

export default function AdminPropertyCard({
  property,
  onDelete,
  deleting = false,
}: AdminPropertyCardProps) {
  return (
    <article className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm transition hover:shadow-md">
      {/* Property Image */}
      <div className="relative aspect-16/10 overflow-hidden bg-background">
        {property.image ? (
          <Image
            src={property.image}
            alt={property.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
            className="object-cover transition duration-300 hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-muted">
            <ImageIcon size={36} strokeWidth={1.3} />
            <span className="text-xs">No image available</span>
          </div>
        )}

        <span
          className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[property.status]}`}
        >
          {statusLabels[property.status]}
        </span>
      </div>

      {/* Property Details */}
      <div className="space-y-4 p-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-brand-green">
            {property.category}
          </p>

          <h3 className="mt-1 line-clamp-1 font-display text-lg font-semibold text-primary">
            {property.title}
          </h3>

          <p className="mt-2 flex items-center gap-1.5 text-sm text-muted">
            <MapPin size={15} className="shrink-0" />
            {property.location}
          </p>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-border pt-3">
          <p className="font-display text-lg font-bold text-primary">
            {property.price}
          </p>

          <div className="flex items-center gap-1">
            <Link
              href={`/admin/properties/${property.id}`}
              aria-label="View property"
              className="rounded-lg p-2 text-muted transition hover:bg-background hover:text-brand-green"
            >
              <Eye size={17} />
            </Link>

            <Link
              href={`/admin/properties/${property.id}/edit`}
              aria-label="Edit property"
              className="rounded-lg p-2 text-muted transition hover:bg-background hover:text-brand-green"
            >
              <Pencil size={17} />
            </Link>

            <button
              type="button"
              disabled={deleting || !onDelete}
              onClick={() => onDelete?.(property.id, property.title)}
              aria-label="Delete property"
              className="rounded-lg p-2 text-muted transition hover:bg-destructive-soft hover:text-destructive disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Trash2 size={17} />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
