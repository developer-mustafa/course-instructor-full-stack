import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { publicCourses } from "@/modules/courses/catalog";
import { CourseArt, CourseFacts, CourseMode, CourseTuition } from "./course-presentation";
import styles from "./courses.module.css";

export function CourseCards({ courses }: { courses: Awaited<ReturnType<typeof publicCourses>> }) {
  if (!courses.length) return <p className="muted">There are no published courses to display.</p>;
  return (
    <div className={styles.cards}>
      {courses.map(course => {
        const href = "/courses/" + course.slug;
        return (
          <article className={styles.card} key={course.id}>
            <CourseArt course={course}/>
            <div className={styles.copy}>
              <CourseMode mode={course.mode}/>
              <h2 className={styles.courseTitle}><Link href={href}>{course.title}</Link></h2>
              <p className={styles.description}>{course.description}</p>
              <CourseFacts course={course}/>
              <div className={styles.cardFoot}>
                <CourseTuition course={course}/>
                <Link href={href} className={styles.primary}>View course <ArrowUpRight aria-hidden size={17}/></Link>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

export function PublicPage({title, children}: {title: string; children: React.ReactNode}) {
  return <section className="wrap section"><h1 className="page-title">{title}</h1>{children}</section>;
}
