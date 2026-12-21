import { Suspense } from "react";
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
            description="Explore residential properties, commercial spaces, and plots with V Associates Real Estate and Consultancy."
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
