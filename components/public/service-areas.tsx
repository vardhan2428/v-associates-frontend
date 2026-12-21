
import { MapPin, ArrowUpRight } from "lucide-react";
import Link from "next/link";

import Container from "@/components/shared/container";
import SectionHeading from "@/components/shared/section-heading";

const areas = [
  {
    name: "Visakhapatnam",
    shortName: "Vizag",
    description:
      "Explore real estate opportunities in and around the city of Visakhapatnam.",
  },
  {
    name: "Vizianagaram",
    shortName: "Vizianagaram",
    description:
      "Discover residential properties, plots, and land opportunities.",
  },
  {
    name: "Srikakulam",
    shortName: "Srikakulam",
    description:
      "Find property and land opportunities across Srikakulam.",
  },
];

export default function ServiceAreas() {
  return (
    <section className="bg-surface py-16 sm:py-20">
      <Container>
        <SectionHeading
          eyebrow="Our Locations"
          title="Serving North Coastal Andhra Pradesh"
          description="We focus on helping customers explore real estate opportunities across three key districts."
          align="center"
        />

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {areas.map((area) => (
            <div
              key={area.name}
              className="group flex h-full flex-col rounded-2xl border border-border bg-background p-7 transition-all duration-300 hover:-translate-y-1 hover:border-brand-green/40 hover:shadow-lg"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-green/10 text-brand-green">
                <MapPin size={22} />
              </div>

              <p className="mt-5 text-xs font-semibold uppercase tracking-[0.14em] text-brand-green">
                {area.shortName}
              </p>

              <h3 className="mt-1.5 text-xl font-semibold leading-snug text-primary">
                {area.name}
              </h3>

              <p className="mt-2.5 text-sm leading-6 text-muted">
                {area.description}
              </p>

              <Link
                href={`/properties?location=${encodeURIComponent(area.name)}`}
                className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-semibold text-primary transition-colors group-hover:text-brand-green"
              >
                Explore Properties
                <ArrowUpRight size={16} />
              </Link>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
