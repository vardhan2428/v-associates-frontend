import type { PropertyCardProps } from "@/components/public/property-card";
import type {
  AreaUnit,
  ListingPurpose,
  PropertySummary,
  PropertyType,
} from "@/types/property";

const PROPERTY_TYPE_LABELS: Record<PropertyType, string> = {
  RESIDENTIAL_PLOT: "Residential Plot",
  AGRICULTURAL_LAND: "Agricultural Land",
  APARTMENT: "Apartment",
  INDEPENDENT_HOUSE: "Independent House",
  VILLA: "Villa",
  COMMERCIAL_PROPERTY: "Commercial Property",
  COMMERCIAL_LAND: "Commercial Land",
};

const UNIT_SHORT: Record<AreaUnit, string> = {
  SQ_YARDS: "sq yd",
  SQ_FEET: "sq ft",
  SQ_METERS: "sq m",
  ACRES: "acres",
  CENTS: "cents",
};

const UNIT_SINGULAR: Record<AreaUnit, string> = {
  SQ_YARDS: "sq yd",
  SQ_FEET: "sq ft",
  SQ_METERS: "sq m",
  ACRES: "acre",
  CENTS: "cent",
};

export function formatInr(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatAreaUnit(
  unit: AreaUnit | null | undefined,
  quantity?: number | null
): string {
  if (!unit) return "";
  if (quantity === 1) return UNIT_SINGULAR[unit];
  return UNIT_SHORT[unit];
}

export function formatExtent(
  area: number | null | undefined,
  areaUnit: AreaUnit | null | undefined
): string {
  if (area == null || area <= 0) return "Contact us for details";
  const formattedArea = new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 2,
  }).format(area);
  const unitLabel = formatAreaUnit(areaUnit, area);
  return unitLabel ? `${formattedArea} ${unitLabel}` : formattedArea;
}

/**
 * In this system, `expectedPrice` stores the **price per unit / extent**
 * (e.g. ₹22,500 per sq yd). Total amount is `expectedPrice * area` for Sale/Lease.
 */
export function computeTotalPrice(
  unitPrice: number | null | undefined,
  area: number | null | undefined,
  listingPurpose?: ListingPurpose | null
): number | null {
  if (unitPrice == null || unitPrice <= 0) return null;
  if (listingPurpose === "RENT") return unitPrice;
  if (area == null || area <= 0) return null;
  return Math.round(unitPrice * area);
}

export function formatRatePerExtent(
  unitPrice: number | null | undefined,
  areaUnit: AreaUnit | null | undefined,
  listingPurpose?: ListingPurpose | null
): string | null {
  if (unitPrice == null || unitPrice <= 0) return null;
  if (listingPurpose === "RENT") {
    return `${formatInr(unitPrice)} / month`;
  }
  if (!areaUnit) return null;
  return `${formatInr(unitPrice)} / ${UNIT_SINGULAR[areaUnit]}`;
}

export function formatDisplayPrice(
  unitPrice: number | null | undefined,
  area: number | null | undefined,
  areaUnit: AreaUnit | null | undefined,
  listingPurpose?: ListingPurpose | null
): { primary: string; totalLabel: string | null; totalAmount: string | null } {
  if (unitPrice == null || unitPrice <= 0) {
    return { primary: "Price on request", totalLabel: null, totalAmount: null };
  }

  if (listingPurpose === "RENT") {
    return {
      primary: `${formatInr(unitPrice)} / mo`,
      totalLabel: null,
      totalAmount: null,
    };
  }

  const rateLabel = formatRatePerExtent(unitPrice, areaUnit, listingPurpose);
  const total = computeTotalPrice(unitPrice, area, listingPurpose);
  const totalAmount = total != null ? formatInr(total) : null;

  return {
    primary: rateLabel ?? formatInr(unitPrice),
    totalLabel: totalAmount ? `Total: ${totalAmount}` : null,
    totalAmount,
  };
}

export function formatLocationLine(
  village?: string | null,
  mandal?: string | null,
  district?: string | null
): string {
  const parts = [village, mandal, district]
    .map((part) => part?.trim())
    .filter((part): part is string => Boolean(part));
  return parts.length > 0 ? parts.join(", ") : "Location available on enquiry";
}

export function toPublicCard(p: PropertySummary): PropertyCardProps {
  const type = p.propertyType;
  const category =
    type === "AGRICULTURAL_LAND"
      ? "agricultural"
      : type.includes("COMMERCIAL")
        ? "commercial"
        : type.includes("PLOT") || type.includes("LAND")
          ? "plot"
          : "residential";

  const { primary, totalLabel } = formatDisplayPrice(
    p.expectedPrice,
    p.area,
    p.areaUnit,
    p.listingPurpose
  );

  return {
    id: p.id,
    title: p.title?.trim() || "Property listing",
    location: formatLocationLine(p.village, p.mandal, p.district),
    price: primary,
    totalPriceLabel: totalLabel,
    image: p.primaryImageUrl || "/images/properties/house-1.jpg",
    type: p.listingPurpose === "RENT" ? "rent" : "sale",
    purposeLabel:
      p.listingPurpose === "RENT"
        ? "For Rent"
        : p.listingPurpose === "LEASE"
          ? "For Lease"
          : "For Sale",
    category,
    categoryLabel: PROPERTY_TYPE_LABELS[type],
    featured: p.featured,
    area: formatExtent(p.area, p.areaUnit),
  };
}
