import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/dakujeme", "/api/", "/admin", "/navrh/", "/ucet", "/stavitel/objednavka/"] }],
    sitemap: "https://dnabs.online/sitemap.xml",
  };
}
