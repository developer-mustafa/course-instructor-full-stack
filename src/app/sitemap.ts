import type { MetadataRoute } from "next";
import { publicCourses } from "@/modules/courses/catalog";
export const dynamic = "force-dynamic";
export default async function sitemap():Promise<MetadataRoute.Sitemap> {
  const url = process.env.NEXT_PUBLIC_APP_URL;
  if (!url) return [];
  const courses = await publicCourses();
  return ["/","/bn","/about","/instructors","/courses","/batches","/admission","/contact","/privacy-policy","/terms-and-conditions",
    ...courses.flatMap(course => ["/courses/" + course.slug, "/curriculum/" + course.slug])].map(path => ({url:new URL(path,url).href}));
}
