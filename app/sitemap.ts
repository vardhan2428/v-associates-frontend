import type { MetadataRoute } from "next";
import { getPublicProperties } from "@/services/property.api";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ).replace(/\/$/, "");

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: siteUrl,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${siteUrl}/properties`,
      changeFrequency: "daily",
      priority: 0.9,
    },
  ];

  try {
    const page = await getPublicProperties({ page: 0, size: 100 });
    const propertyRoutes: MetadataRoute.Sitemap = page.content.map(
      (property) => ({
        url: `${siteUrl}/properties/${property.id}`,
        changeFrequency: "weekly",
        priority: 0.8,
      })
    );
    return [...staticRoutes, ...propertyRoutes];
  } catch {
    return staticRoutes;
  }
}
