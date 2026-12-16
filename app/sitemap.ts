import type { MetadataRoute } from "next";
import { portfolio } from "@/data/portfolio";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || portfolio.url;

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${siteUrl}/`, changeFrequency: "monthly", priority: 1 },
    { url: `${siteUrl}/photos`, changeFrequency: "monthly", priority: 0.5 },
  ];
}
