import { Suspense } from "react";
import type { Metadata } from "next";
import PropertiesCatalogue from "@/components/public/properties-catalogue";
import Container from "@/components/shared/container";

export const metadata: Metadata = {
  title: "Explore Properties",
  description:
    "Browse available residential properties, commercial spaces, plots, and agricultural lands across Visakhapatnam, Vizianagaram, and Srikakulam.",
};

export default function PropertiesPage() {
  return (
    <Suspense
      fallback={
        <section className="py-16">
          <Container>
            <p className="text-center text-sm text-muted">
              Loading properties…
            </p>
          </Container>
        </section>
      }
    >
      <PropertiesCatalogue />
    </Suspense>
  );
}
