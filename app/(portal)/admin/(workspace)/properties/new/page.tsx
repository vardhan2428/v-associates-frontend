import Container from "@/components/shared/container";
import PropertyTypeSelector from "@/components/property/property-type-selector";

export const instant = false;

export default function AddPropertyPage() {
  return (
    <Container>
      <div className="py-6">
        <PropertyTypeSelector />
      </div>
    </Container>
  );
}