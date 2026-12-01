import type { MetadataRoute } from "next";
import { MANZO_CONTACT } from "@/lib/manzo-data";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/api/",
        "/offline",
        "/passenger-details",
        "/overviewAndpayment",
        "/booking-confirmation/",
      ],
    },
    sitemap: `${MANZO_CONTACT.domain}/sitemap.xml`,
  };
}
