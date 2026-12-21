
import Link from "next/link";
import { MapPin, ArrowRight } from "lucide-react";

import Container from "@/components/shared/container";

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "Properties", href: "/properties" },
  { label: "About Us", href: "/#about" },
  { label: "Contact", href: "/contact" },
];

const serviceAreas = [
  "Visakhapatnam",
  "Vizianagaram",
  "Srikakulam",
];

const year = new Date().getFullYear()

export default function SiteFooter() {
  return (
    <footer className="bg-primary-deep text-white">
      <Container>
        <div className="grid gap-12 py-14 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <Link href="/" className="inline-block">
              <span className="block font-brand text-2xl font-semibold leading-[1.1] tracking-[0.005em]">
                V Associates
              </span>
              <span className="mt-1.5 block text-[10px] font-medium uppercase tracking-[0.18em] text-accent">
                Real Estate & Consultancy
              </span>
            </Link>

            <p className="mt-5 max-w-xs text-sm leading-7 text-white/80">
              Helping you explore property opportunities across
              North Coastal Andhra Pradesh.
            </p>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-white">Quick Links</h3>

            <ul className="mt-5 space-y-3">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-white/80 transition-colors hover:text-accent"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Service areas */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-white">Our Locations</h3>

            <ul className="mt-5 space-y-4">
              {serviceAreas.map((area) => (
                <li
                  key={area}
                  className="flex items-center gap-2 text-sm text-white/80"
                >
                  <MapPin size={15} className="text-accent" />
                  {area}
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-white">Get in Touch</h3>

            <p className="mt-5 text-sm leading-7 text-white/80">
              Looking for a property? Get in touch with us and
              tell us what you need.
            </p>

            <Link
              href="/contact"
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-accent transition-colors hover:text-white"
            >
              Send an Enquiry
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>

        <div className="border-t border-white/15 py-6 text-center">
          <p className="text-xs text-white/70">
            © {year} V Associates Real Estate and
            Consultancy. All rights reserved.
          </p>
        </div>
      </Container>
    </footer>
  );
}
