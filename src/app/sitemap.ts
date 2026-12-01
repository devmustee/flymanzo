import type { MetadataRoute } from "next";
import { MANZO_CONTACT } from "@/lib/manzo-data";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = MANZO_CONTACT.domain;
  const routes = [
    "",
    "/flights",
    "/hotels",
    "/rides",
    "/visa",
    "/tours",
    "/about",
    "/contact",
    "/terms-and-conditions",
    "/privacy-policy",
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? "daily" : "weekly",
    priority: route === "" ? 1 : route === "/flights" ? 0.9 : 0.7,
  }));
}
