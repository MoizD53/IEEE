import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/login"],
        disallow: ["/admin/", "/chair/", "/api/"],
      },
    ],
    sitemap: "https://ieee-steel.vercel.app/sitemap.xml",
  };
}
