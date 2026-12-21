"use client";

import Link from "next/link";
import Container from "@/components/shared/container";
import { Button } from "@/components/ui/button";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-[70vh] items-center bg-background py-20">
      <Container>
        <div className="mx-auto max-w-lg text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-green">
            Something went wrong
          </p>
          <h1 className="mt-3 font-display text-3xl font-bold text-primary sm:text-4xl">
            Unable to load this page
          </h1>
          <p className="mt-4 text-sm leading-7 text-muted sm:text-base">
            We encountered an unexpected issue. Please try again or return to
            the homepage.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button type="button" onClick={reset}>
              Try Again
            </Button>
            <Button asChild variant="outline">
              <Link href="/">Go Home</Link>
            </Button>
          </div>
        </div>
      </Container>
    </main>
  );
}
