import type { MetadataRoute } from "next";
import { DOMAINE } from "@/lib/identite-legale";

export default function robots(): MetadataRoute.Robots {
  if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production") {
    return { rules: { userAgent: "*", disallow: "/" } };
  }

  return {
    // Le proxy marque les pages privées noindex lorsqu’un robot les consulte.
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${DOMAINE}/sitemap.xml`,
  };
}
