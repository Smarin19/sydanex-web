import type { MetadataRoute } from "next";
import { site } from "@/content";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${site.url}/`, changeFrequency: "monthly", priority: 1 },
    { url: `${site.url}/agendar/`, changeFrequency: "monthly", priority: 0.8 },
    {
      url: `${site.url}/politica-de-datos/`,
      lastModified: site.privacyUpdated,
      changeFrequency: "yearly",
      priority: 0.2,
    },
  ];
}
