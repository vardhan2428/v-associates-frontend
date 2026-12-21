import type { Metadata } from "next";
import { Suspense } from "react";
import { DM_Sans, Manrope, Playfair_Display } from "next/font/google";
import ScrollToTop from "@/components/providers/scroll-to-top";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

const playfairDisplay = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "V Associates Real Estate and Consultancy",
    template: "%s | V Associates",
  },
  description:
    "Discover residential properties, commercial spaces, plots, and agricultural lands across North Coastal Andhra Pradesh with V Associates Real Estate and Consultancy.",
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "V Associates Real Estate and Consultancy",
    title: "V Associates Real Estate and Consultancy",
    description:
      "Discover residential properties, commercial spaces, plots, and agricultural lands across Visakhapatnam, Vizianagaram, and Srikakulam.",
  },
  twitter: {
    card: "summary_large_image",
    title: "V Associates Real Estate and Consultancy",
    description:
      "Discover properties and real estate opportunities across North Coastal Andhra Pradesh.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${dmSans.variable} ${manrope.variable} ${playfairDisplay.variable}`}
      >
        <Suspense fallback={null}>
          <ScrollToTop />
        </Suspense>
        {children}
      </body>
    </html>
  );
}