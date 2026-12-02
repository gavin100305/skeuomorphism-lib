import type { MetadataRoute } from "next";
import { components } from "@/data/components";
import { templatePath, templates } from "@/data/templates";
import { siteUrl } from "@/lib/seo";
import nativeCatalog from "../../mobile/catalog.json";
import unlisted from "../../mobile/unlisted.json";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    "/docs",
    "/docs/skills",
    "/docs/skeuomorphism",
    "/docs/mobile",
    "/docs/mobile/blocks",
    "/templates",
    "/templates/mobile",
    ...components.map(({ slug }) => `/docs/${slug}`),
    ...nativeCatalog
      .filter(({ slug }) => !unlisted.includes(slug))
      .map(({ slug }) => `/docs/mobile/${slug}`),
    ...templates.map(templatePath),
  ];

  return [...new Set(paths)].map((path) => ({ url: new URL(path, siteUrl).href }));
}
