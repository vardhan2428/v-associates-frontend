
import PropertyCard, {
  type PropertyCardProps,
} from "@/components/public/property-card";

type PropertyGridProps = {
  properties: PropertyCardProps[];
};

export default function PropertyGrid({ properties }: PropertyGridProps) {
  if (properties.length === 0) {
    return (
      <div className="rounded-2xl border border-border bg-surface px-6 py-12 text-center">
        <h3 className="text-lg font-semibold text-primary">
          No properties found
        </h3>
        <p className="mt-2 text-sm text-muted">
          Please check back later for new property listings.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {properties.map((property) => (
        <PropertyCard key={property.id} {...property} />
      ))}
    </div>
  );
}
