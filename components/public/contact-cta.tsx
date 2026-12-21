
import Link from "next/link";
import { ArrowRight, Phone } from "lucide-react";

import Container from "@/components/shared/container";
import { Button } from "@/components/ui/button";

export default function ContactCTA() {
  return (
    <section className="bg-background py-16 sm:py-20">
      <Container>
        <div className="relative overflow-hidden rounded-3xl bg-primary px-6 py-14 text-center sm:px-12 sm:py-16">
          {/* Decorative background elements */}
          <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-brand-green/40 blur-3xl" />
          <div className="absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-accent/20 blur-3xl" />

          <div className="relative z-10 mx-auto max-w-2xl">
            <div className="mb-3 inline-flex items-center justify-center gap-2.5">
              <span className="h-px w-6 rounded-full bg-accent" aria-hidden="true" />
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">
                Let&apos;s Get Started
              </p>
              <span className="h-px w-6 rounded-full bg-accent" aria-hidden="true" />
            </div>

            <h2 className="font-serif text-3xl font-semibold leading-[1.16] tracking-[-0.01em] text-white sm:text-[2.4rem]">
              Looking for the Right Property?
            </h2>

            <p className="mt-4 text-[15px] leading-7 text-white/85 sm:text-base">
              Tell us what you&apos;re looking for. Our team will help
              you explore property opportunities across
              Visakhapatnam, Vizianagaram, and Srikakulam.
            </p>

            <div className="mt-9 flex flex-col justify-center gap-4 sm:flex-row">
              <Button asChild size="lg" variant="gold">
                <Link href="/contact">
                  Send an Enquiry
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>

              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-white/50 bg-white/5 text-white hover:bg-white hover:text-primary"
              >
                <Link href="/contact">
                  <Phone className="mr-2 h-4 w-4" />
                  Contact Us
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
