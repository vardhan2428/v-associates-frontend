import { Suspense } from "react";
import { Analytics } from "@vercel/analytics/next";
import { GoogleAnalytics } from "@next/third-parties/google";
import SiteHeader from "@/components/public/site-header";
import SiteFooter from "@/components/public/site-footer";

const gaMeasurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();

export default function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <Suspense
        fallback={
          <header className="sticky top-0 z-50 h-20 border-b border-border bg-background/95 backdrop-blur-md" />
        }
      >
        <SiteHeader />
      </Suspense>
      <main>{children}</main>
      <SiteFooter />
      <Analytics />
      {gaMeasurementId ? <GoogleAnalytics gaId={gaMeasurementId} /> : null}
    </>
  );
}