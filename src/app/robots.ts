import type { MetadataRoute } from "next";
export default function robots(): MetadataRoute.Robots {
  const url = process.env.NEXT_PUBLIC_APP_URL;
  return {
    rules: {userAgent:"*",allow:"/",disallow:["/admin/","/teacher/","/student/","/staff/","/dashboard","/api/","/documents/","/reset-password","/verify-email"]},
    sitemap: url ? new URL("/sitemap.xml", url).href : undefined,
  };
}
