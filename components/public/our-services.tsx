
import {
  Building2,
  MapPinned,
  Sprout,
  Handshake,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import Container from "@/components/shared/container";
import SectionHeading from "@/components/shared/section-heading";

type Service = {
  title: string;
  description: string;
  icon: LucideIcon;
};

const services: Service[] = [
  {
    title: "Property Buying & Selling",
    description:
      "Get assistance in finding suitable properties or connecting with potential buyers.",
    icon: Building2,
  },
  {
    title: "Residential & Commercial Plots",
    description:
      "Explore residential plots, commercial spaces, and property investment opportunities.",
    icon: MapPinned,
  },
  {
    title: "Agricultural Land",
    description:
      "Discover agricultural land opportunities across North Coastal Andhra Pradesh.",
    icon: Sprout,
  },
  {
    title: "Real Estate Consultancy",
    description:
      "Get guidance and support to make informed real estate decisions.",
    icon: Handshake,
  },
];

export default function OurServices() {
  return (
    <section className="bg-background py-16 sm:py-20">
      <Container>
        <SectionHeading
          eyebrow="What We Do"
          title="Real Estate Services You Can Trust"
          description="From finding the right property to making informed decisions, we're here to support your real estate journey."
          align="center"
        />

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((service) => {
            const Icon = service.icon;

            return (
              <div
                key={service.title}
                className="group flex h-full flex-col rounded-2xl border border-border bg-surface p-7 transition-all duration-300 hover:-translate-y-1 hover:border-brand-green/40 hover:shadow-lg"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-green/10 text-brand-green transition-colors group-hover:bg-brand-green group-hover:text-white">
                  <Icon size={24} strokeWidth={1.8} />
                </div>

                <h3 className="mt-5 text-lg font-semibold leading-snug text-primary">
                  {service.title}
                </h3>

                <p className="mt-2.5 text-sm leading-6 text-muted">
                  {service.description}
                </p>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
