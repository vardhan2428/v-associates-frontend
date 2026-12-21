import type { Metadata } from "next";
import Container from "@/components/shared/container";
import RequirementForm from "@/components/public/requirement-form";

export const metadata: Metadata = {
  title: "Submit Property Requirement",
  description:
    "Tell V Associates what property you are looking for across Visakhapatnam, Vizianagaram, and Srikakulam.",
};

export default function RequirementPage() {
  return (
    <>
      <section className="bg-primary py-14 text-white sm:py-20">
        <Container>
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-3 inline-flex items-center justify-center gap-2.5">
              <span className="h-px w-6 rounded-full bg-accent" aria-hidden="true" />
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">
                Property Requirements
              </p>
              <span className="h-px w-6 rounded-full bg-accent" aria-hidden="true" />
            </div>
            <h1 className="font-serif text-3xl font-semibold leading-[1.12] tracking-[-0.01em] sm:text-5xl">
              Submit Your Requirement
            </h1>
            <p className="mt-4 text-[15px] leading-7 text-white/85 sm:text-base sm:leading-8">
              Can&apos;t find the exact property yet? Share your criteria and our
              consultancy team will shortlist matching options for you.
            </p>
          </div>
        </Container>
      </section>

      <section className="py-14 sm:py-16">
        <Container>
          <RequirementForm />
        </Container>
      </section>
    </>
  );
}
