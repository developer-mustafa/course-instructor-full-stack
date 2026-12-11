import { and, asc, eq, inArray } from "drizzle-orm";
import { database } from "@/db";
import { batches, courseCategories, courses, coursePricing, curriculumSections, curriculumTopics, lessons } from "@/db/schema";

export async function publicCourses(slug?: string) {
  if (!process.env.DATABASE_URL) return [];
  return database().select({
    id: courses.id, title: courses.title, slug: courses.slug, description: courses.description,
    mode: courses.mode, coverUrl:courses.coverUrl, duration: courses.duration, totalMarks: courses.totalMarks,
    totalClasses: courses.totalClasses, amount: coursePricing.amount, installment: coursePricing.installmentAmount,
    category: courseCategories.name, categorySlug: courseCategories.slug,
    discountAmount: courses.discountAmount, offerExpiresAt: courses.offerExpiresAt, whatsappUrl: courses.whatsappUrl,
  }).from(courses)
    .innerJoin(courseCategories, eq(courses.categoryId, courseCategories.id))
    .leftJoin(coursePricing, eq(courses.id, coursePricing.courseId))
    .where(and(eq(courses.status, "PUBLISHED"), slug ? eq(courses.slug, slug) : undefined))
    .orderBy(asc(courses.title)).limit(slug ? 1 : 100);
}

export async function publicBatches() {
  if (!process.env.DATABASE_URL) return [];
  return database().select({
    id: batches.id, courseId: courses.id, name: batches.name, startsOn: batches.startsOn, mode: batches.mode,
    location: batches.location, course: courses.title, slug: courses.slug,
    duration: courses.duration, amount: coursePricing.amount, discountAmount: courses.discountAmount,
    category: courseCategories.name, categorySlug: courseCategories.slug,
    coverUrl: courses.coverUrl,
  }).from(batches)
    .innerJoin(courses, eq(batches.courseId, courses.id))
    .innerJoin(courseCategories, eq(courses.categoryId, courseCategories.id))
    .leftJoin(coursePricing, eq(courses.id, coursePricing.courseId))
    .where(and(eq(courses.status, "PUBLISHED"), eq(batches.admissionOpen, true), inArray(batches.status, ["UPCOMING", "ACTIVE"])))
    .orderBy(asc(batches.startsOn)).limit(100);
}

export async function curriculumPreview(courseId: string) {
  return database().select({
    section: curriculumSections.title, topic: curriculumTopics.title, title: lessons.title, classes: lessons.classCount,
  }).from(lessons).innerJoin(curriculumTopics, eq(lessons.topicId, curriculumTopics.id))
    .innerJoin(curriculumSections, eq(curriculumTopics.sectionId, curriculumSections.id))
    .where(and(eq(curriculumSections.courseId, courseId), eq(lessons.published, true)))
    .orderBy(curriculumSections.position, curriculumTopics.position, lessons.position);
}

export function taka(poisha: number) {
  return new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT", maximumFractionDigits: 2 }).format(poisha / 100);
}
