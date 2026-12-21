
import {
  MapPinned,
  Users,
  ShieldCheck,
  Headset,
} from "lucide-react";

import Container from "@/components/shared/container";
import SectionHeading from "@/components/shared/section-heading";

const reasons = [
  {
    icon: MapPinned,
    title: "Regional Knowledge",
    description:
      "Focused on property opportunities across Visakhapatnam, Vizianagaram, and Srikakulam.",
  },
  {
    icon: Users,
    title: "Personalised Assistance",
    description:
      "We understand your requirements and help you explore suitable property options.",
  },
  {
    icon: ShieldCheck,
    title: "Transparent Approach",
    description:
      "We value clear communication and encourage informed property decisions.",
  },
  {
    icon: Headset,
    title: "Customer Support",
    description:
      "Get assistance throughout your property enquiry and follow-up journey.",
  },
];

export default function WhyChooseUs() {
  return (
    <section className="bg-surface-muted py-16 sm:py-20">
      <Container>
        <SectionHeading
          eyebrow="Why V Associates"
          title="A Better Way to Explore Real Estate"
          description="We focus on understanding your property requirements and helping you make confident decisions."
          align="center"
        />

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {reasons.map((reason) => {
            const Icon = reason.icon;

            return (
              <div
                key={reason.title}
                className="rounded-2xl border border-border bg-surface p-7 text-center shadow-sm transition hover:-translate-y-0.5 hover:border-brand-green/40 hover:shadow-md"
              >
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-green/10 text-primary">
                  <Icon size={28} strokeWidth={1.7} />
                </div>

                <h3 className="mt-5 text-lg font-semibold leading-snug text-primary">
                  {reason.title}
                </h3>

                <p className="mt-2.5 text-sm leading-6 text-muted">
                  {reason.description}
                </p>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
