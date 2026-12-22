"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ChevronDown,
  MapPin,
  Search,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { PROPERTY_TYPE_OPTIONS } from "@/components/public/property-filters";
import { cn } from "@/lib/utils";

const DISTRICTS = ["Visakhapatnam", "Vizianagaram", "Srikakulam"];

export default function HeroSection() {
  const router = useRouter();
  const [purpose, setPurpose] = useState<"all" | "sale" | "rent">("all");
  const [location, setLocation] = useState("all");
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");

  function handleSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (location !== "all") params.set("location", location);
    if (category !== "all") params.set("category", category);
    if (purpose !== "all") params.set("purpose", purpose);

    const qs = params.toString();
    router.push(qs ? `/properties?${qs}` : "/properties");
  }

  function handleScrollToListings() {
    document
      .getElementById("featured-properties")
      ?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <section className="relative flex min-h-[calc(100svh-5rem)] items-center justify-center">
      {/* Background image (clipped separately so dropdown menus are never clipped) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <Image
          src="/images/hero-property.jpg"
          alt="Beautiful green landscapes and agricultural lands of Andhra Pradesh"
          fill
          priority
          sizes="100vw"
          className="scale-105 object-cover transition-transform duration-1000"
        />

        {/* Sunlit royal green overlay */}
        <div className="absolute inset-0 bg-primary/35" />
        <div className="absolute inset-0 bg-linear-to-b from-primary/20 via-primary/30 to-primary/70" />
      </div>

      {/* Content */}
      <div className="relative z-10 mx-auto w-full max-w-5xl px-5 py-16 text-center sm:px-8 sm:py-20">
        <div className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/15 px-4 py-1.5 text-xs font-medium tracking-[0.04em] text-white backdrop-blur-md sm:text-sm">
          <MapPin size={16} className="text-accent" />
          <span>North Andhra Pradesh</span>
        </div>

        <h1 className="font-serif text-4xl font-semibold leading-[1.08] tracking-[-0.01em] text-white sm:text-5xl lg:text-[4.25rem]">
          Today&apos;s Idea
          <span className="mt-1.5 block font-medium italic text-accent">
            Tomorrow&apos;s Legacy
          </span>
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-[15px] leading-7 text-white/95 sm:text-lg sm:leading-8">
          Every great future starts with a solid foundation.
          <br />
          Find the right property to turn your long-term vision into reality.
        </p>

        {/* Interactive quick property search */}
        <form
          onSubmit={handleSearch}
          className="relative z-30 mx-auto mt-9 max-w-4xl rounded-2xl border border-white/25 bg-surface/95 p-3 text-left shadow-2xl backdrop-blur-md sm:p-4"
        >
          {/* Purpose tabs */}
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Listing purpose"
              className="inline-flex rounded-xl bg-surface-muted p-1"
            >
              {(
                [
                  { label: "All", value: "all" },
                  { label: "Buy", value: "sale" },
                  { label: "Rent", value: "rent" },
                ] as const
              ).map((tab) => {
                const active = purpose === tab.value;
                return (
                  <button
                    key={tab.value}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setPurpose(tab.value)}
                    className={cn(
                      "rounded-lg px-4 py-1.5 text-sm font-semibold transition-all",
                      active
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "text-muted hover:text-primary"
                    )}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <Link
              href="/requirement"
              className="hidden items-center gap-1 text-xs font-semibold text-brand-green hover:underline sm:inline-flex"
            >
              Submit a requirement
              <ArrowRight size={13} />
            </Link>
          </div>

          {/* Search fields */}
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-12">
            <div className="relative lg:col-span-4">
              <Search
                size={17}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title, area, landmark..."
                aria-label="Search properties"
                className="h-11 w-full rounded-lg border border-border bg-background pl-9 pr-3 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-brand-green focus:ring-2 focus:ring-brand-green/20"
              />
            </div>

            <div className="lg:col-span-3">
              <Select
                value={location}
                onChange={setLocation}
                ariaLabel="Select district"
                size="lg"
                options={[
                  { label: "All Districts", value: "all" },
                  ...DISTRICTS.map((d) => ({ label: d, value: d })),
                ]}
              />
            </div>

            <div className="lg:col-span-3">
              <Select
                value={category}
                onChange={setCategory}
                ariaLabel="Select property type"
                size="lg"
                options={[
                  { label: "All Types", value: "all" },
                  ...PROPERTY_TYPE_OPTIONS,
                ]}
              />
            </div>

            <div className="lg:col-span-2">
              <Button type="submit" variant="gold" className="w-full">
                Search
              </Button>
            </div>
          </div>
        </form>

        {/* Quick district chips */}
        <div className="relative z-10 mt-6 flex flex-wrap items-center justify-center gap-2.5">
          <span className="text-xs font-medium uppercase tracking-wider text-white/85">
            Popular:
          </span>
          {DISTRICTS.map((district) => (
            <Link
              key={district}
              href={`/properties?location=${encodeURIComponent(district)}`}
              className="rounded-full border border-white/30 bg-white/15 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur-sm transition hover:border-accent hover:bg-accent hover:text-primary-deep"
            >
              {district}
            </Link>
          ))}
        </div>

        {/* Scroll cue */}
        <button
          type="button"
          onClick={handleScrollToListings}
          aria-label="Scroll to featured properties"
          className="mx-auto mt-10 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-white/90 transition hover:text-accent"
        >
          Explore Listings
          <ChevronDown size={16} className="animate-bounce" />
        </button>
      </div>
    </section>
  );
}
