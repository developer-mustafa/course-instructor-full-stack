import Image from "next/image";
import { CalendarDays, GraduationCap, NotebookPen } from "lucide-react";
import type { publicCourses } from "@/modules/courses/catalog";
import styles from "./courses.module.css";

type Course = Awaited<ReturnType<typeof publicCourses>>[number];
export const hscCourseSlug = "hsc-english-crush-course-2026";

export function CourseArt({ course }: { course: Course }) {
  if (!course.coverUrl) return null;
  return (
    <div className={styles.art}>
      <Image
        src={course.coverUrl}
        alt={course.title + " course poster"}
        width={560}
        height={700}
        sizes="(max-width: 680px) 80vw, 340px"
        unoptimized={!course.coverUrl.startsWith("/")}
      />
    </div>
  );
}

export function CourseFacts({ course }: { course: Course }) {
  return (
    <ul className={styles.facts} aria-label="Course details">
      <li><CalendarDays aria-hidden size={17}/>{course.duration}</li>
      <li><NotebookPen aria-hidden size={17}/>{course.totalClasses}{course.slug === hscCourseSlug ? "+" : ""} classes</li>
      <li><GraduationCap aria-hidden size={18}/>{course.totalMarks} marks</li>
    </ul>
  );
}

const currency = new Intl.NumberFormat("en-BD", { maximumFractionDigits: 2 });
const money = (poisha: number) => "৳" + currency.format(poisha / 100);

export function CourseTuition({ course }: { course: Course }) {
  if (course.amount === null && course.installment === null) return null;
  return (
    <div className={styles.tuition}>
      {course.installment !== null && (
        <p><strong>{money(course.installment)}</strong> {course.slug === hscCourseSlug ? "/ month" : "per installment"}</p>
      )}
      {course.amount !== null && <p className={course.installment === null ? styles.onlyFee : undefined}>{money(course.amount)} total course fee</p>}
    </div>
  );
}

export function CourseMode({ mode }: { mode: Course["mode"] }) {
  const labels = { ONLINE: "Online", OFFLINE: "In person", HYBRID: "Online & in person" };
  return <p className={styles.mode}>{labels[mode]}</p>;
}
