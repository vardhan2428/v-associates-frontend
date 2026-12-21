
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";

import Container from "@/components/shared/container";
import { Button } from "@/components/ui/button";

const highlights = [
  "Focus on North Coastal Andhra Pradesh",
  "Residential, commercial and agricultural properties",
  "Personalised property assistance",
  "Customer-focused real estate consultancy",
];

export default function AboutSection() {
  return (
    <section id="about" className="scroll-mt-20 bg-surface py-16 sm:py-24">
      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          {/* Image */}
          <div className="relative">
            <div className="relative aspect-4/3 overflow-hidden rounded-2xl">
              <Image
                src="/images/properties/house-1.jpg"
                alt="Real estate and land opportunities in Andhra Pradesh"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>

            <div className="absolute -bottom-5 -right-3 rounded-xl bg-primary px-5 py-4 text-white shadow-lg sm:-right-5">
              <p className="text-xs font-medium uppercase tracking-[0.12em] text-white/80">
                Our focus
              </p>
              <p className="mt-1 font-display text-base font-semibold">
                North Coastal Andhra
              </p>
            </div>
          </div>

          {/* Content */}
          <div className="pt-4 lg:pt-0">
            <div className="mb-3 inline-flex items-center gap-2.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-green">
                About Us
              </p>
              <span className="h-px w-6 rounded-full bg-accent" aria-hidden="true" />
            </div>

            <h2 className="font-serif text-3xl font-semibold leading-[1.16] tracking-[-0.01em] text-primary sm:text-[2.4rem]">
              Helping You Find the Right Property
            </h2>

            <p className="mt-5 text-[15px] leading-7 text-muted sm:text-base">
              V Associates Real Estate and Consultancy is focused on
              providing property opportunities and real estate assistance
              across Visakhapatnam, Vizianagaram, and Srikakulam.
            </p>

            <p className="mt-3.5 text-[15px] leading-7 text-muted sm:text-base">
              Whether you are exploring residential plots, commercial
              properties, or agricultural land, we aim to make your
              property journey simpler and more informed.
            </p>

            <div className="mt-7 space-y-4">
              {highlights.map((highlight) => (
                <div key={highlight} className="flex items-start gap-3">
                  <CheckCircle2
                    size={20}
                    className="mt-0.5 shrink-0 text-brand-green"
                  />
                  <p className="text-sm font-medium text-foreground">
                    {highlight}
                  </p>
                </div>
              ))}
            </div>

            <Button asChild className="mt-9" size="lg">
              <Link href="/properties">
                Explore Properties
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
