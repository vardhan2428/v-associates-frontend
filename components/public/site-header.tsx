"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ArrowUpRight } from "lucide-react";
import Container from "@/components/shared/container";
import Image from "next/image";
import { cn } from "@/lib/utils";

const navigation = [
  { label: "Home", href: "/" },
  { label: "Properties", href: "/properties" },
  { label: "Submit Requirement", href: "/requirement" },
  { label: "About", href: "/#about" },
  { label: "Contact", href: "/contact" },
];

export default function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeHash, setActiveHash] = useState("");
  const pathname = usePathname();

  useEffect(() => {
    function syncHash() {
      setActiveHash(window.location.hash);
    }
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, [pathname]);

  function isNavActive(href: string): boolean {
    if (href === "/#about") {
      return pathname === "/" && activeHash === "#about";
    }
    if (href === "/") {
      return pathname === "/" && activeHash !== "#about";
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur-md">
      <Container>
        <div className="flex h-20 items-center justify-between">
          {/* Brand */}
          <Link
            href="/"
            className="flex items-center gap-3"
            onClick={() => {
              setMenuOpen(false);
              setActiveHash("");
            }}
          >
            <Image
              src="/images/v-associates-logo.png"
              alt="V Associates logo"
              width={64}
              height={64}
              priority
              className="h-14 w-14 object-contain"
            />

            <span className="leading-none">
              <span className="block font-brand text-[1.35rem] font-semibold leading-[1.08] tracking-[0.005em] text-primary uppercase">
                V Associates
              </span>
              <span className="mt-1 block text-[10px] font-medium uppercase tracking-wide text-muted">
                Real Estate & Consultancy
              </span>
            </span>
          </Link>

          {/* Desktop navigation */}
          <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
            {navigation.map((item) => {
              const active = isNavActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() =>
                    setActiveHash(item.href === "/#about" ? "#about" : "")
                  }
                  className={cn(
                    "relative py-2 text-sm transition-colors",
                    active
                      ? "font-semibold text-primary"
                      : "font-medium text-muted hover:text-primary"
                  )}
                >
                  {item.label}
                  <span
                    className={cn(
                      "absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-accent transition-all duration-200",
                      active ? "scale-x-100 opacity-100" : "scale-x-0 opacity-0"
                    )}
                  />
                </Link>
              );
            })}
          </nav>

          {/* Desktop CTA */}
          <Link
            href="/contact"
            className="hidden items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover md:flex"
          >
            Get in touch
            <ArrowUpRight size={16} />
          </Link>

          {/* Mobile menu button */}
          <button
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
            className="p-2 text-primary md:hidden"
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile navigation */}
        {menuOpen && (
          <nav aria-label="Mobile" className="border-t border-border py-4 md:hidden">
            <div className="flex flex-col gap-1.5">
              {navigation.map((item) => {
                const active = isNavActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => {
                      setMenuOpen(false);
                      setActiveHash(item.href === "/#about" ? "#about" : "");
                    }}
                    className={cn(
                      "flex items-center justify-between rounded-lg px-3 py-2.5 text-sm transition-colors",
                      active
                        ? "bg-primary/10 font-semibold text-primary"
                        : "font-medium text-muted hover:bg-surface-muted hover:text-primary"
                    )}
                  >
                    <span>{item.label}</span>
                    {active && (
                      <span className="h-2 w-2 rounded-full bg-accent" />
                    )}
                  </Link>
                );
              })}

              <Link
                href="/contact"
                onClick={() => setMenuOpen(false)}
                className="mt-2 flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
              >
                Get in touch
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </nav>
        )}
      </Container>
    </header>
  );
}