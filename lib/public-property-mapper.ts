import type { PropertyCardProps } from "@/components/public/property-card";
import type { PropertySummary } from "@/types/property";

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
  return {
    id: p.id,
    title: p.title?.trim() || "Property listing",
    location: p.district || "Location available on enquiry",
    price:
      p.expectedPrice == null
        ? "Price on request"
        : new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 0,
          }).format(p.expectedPrice),
    image: p.primaryImageUrl || "/images/properties/house-1.jpg",
    type: p.listingPurpose === "RENT" ? "rent" : "sale",
    category,
    area: "Contact us for details",
  };
}
