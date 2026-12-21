import Link from "next/link";
import Container from "@/components/shared/container";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] items-center bg-background py-20">
      <Container>
        <div className="mx-auto max-w-lg text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-green">
            404 · Not Found
          </p>
          <h1 className="mt-3 font-display text-3xl font-bold text-primary sm:text-4xl">
            Page not found
          </h1>
          <p className="mt-4 text-sm leading-7 text-muted sm:text-base">
            The page or property listing you are looking for may have been
            removed or is no longer available.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button asChild>
              <Link href="/">Go Home</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/properties">Browse Properties</Link>
            </Button>
          </div>
        </div>
      </Container>
    </main>
  );
}
