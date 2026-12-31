import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/admin/",
        "/account/",
        "/api/",
        "/contributor/",
        "/network/",
        "/studio/",
        "/reset-password",
      ],
    },
    sitemap: "https://themanospherehq.com/sitemap.xml",
  };
}