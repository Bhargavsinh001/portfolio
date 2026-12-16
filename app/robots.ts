import type { MetadataRoute } from "next";
import { portfolio } from "@/data/portfolio";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || portfolio.url;

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
