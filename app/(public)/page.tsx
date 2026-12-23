import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import HeroSection from "@/components/public/hero-section";
import Container from "@/components/shared/container";
import SectionHeading from "@/components/shared/section-heading";
import PropertyGrid from "@/components/public/property-grid";
import { getPublicProperties } from "@/services/property.api";
import { toPublicCard } from "@/lib/public-property-mapper";
import ServiceAreas from "@/components/public/service-areas";
import OurServices from "@/components/public/our-services";
import AboutSection from "@/components/public/about-section";
import WhyChooseUs from "@/components/public/why-choose-us";
import ContactCTA from "@/components/public/contact-cta";

async function FeaturedProperties() {
  let properties = [] as ReturnType<typeof toPublicCard>[];
  try {
    const response = await getPublicProperties({ page: 0, size: 3 });
    properties = response.content.map(toPublicCard);
  } catch {
    properties = [];
  }

  if (!properties.length) {
    return (
      <p className="text-center text-sm text-muted">
        New property listings will appear here.
      </p>
    );
  }

  return <PropertyGrid properties={properties} />;
}

export default function HomePage() {
  return (
    <>
      <HeroSection />

      <section id="featured-properties" className="scroll-mt-20 py-16 sm:py-20">
        <Container>
          <SectionHeading
            eyebrow="Explore Properties"
            title="Find a Place You'll Love"
            description="Explore Residential Properties, Commercial Spaces and Plots with V Associates Real Estate & Consultancy."
            align="center"
          />

          <div className="mt-10">
            <Suspense
              fallback={
                <p className="text-center text-sm text-muted">
                  Loading featured properties…
                </p>
              }
            >
              <FeaturedProperties />
            </Suspense>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Button asChild variant="outline">
              <Link href="/properties?featured=true">
                <Star size={15} className="fill-brand-green text-brand-green" />
                View Featured Properties
              </Link>
            </Button>

            <Button asChild>
              <Link href="/properties">
                View All Properties
                <ArrowRight size={16} />
              </Link>
            </Button>
          </div>
        </Container>
      </section>

      <ServiceAreas />

      <OurServices />

      <AboutSection />

      <WhyChooseUs />

      <ContactCTA />
    </>
  );
}
