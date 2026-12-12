import type { MetadataRoute } from "next";
import { site } from "@/content";

export const dynamic = "force-static";

// Note: on a GitHub Pages project site (user.github.io/repo/) crawlers only read /robots.txt at the
// domain root, so this file takes effect once the site moves to its own domain.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/" }],
    sitemap: `${site.url}/sitemap.xml`,
  };
}
