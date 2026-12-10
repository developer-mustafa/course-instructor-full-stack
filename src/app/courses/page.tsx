import { CourseCards } from "@/components/public";
import styles from "@/components/courses.module.css";
import { publicCourses } from "@/modules/courses/catalog";

export const dynamic = "force-dynamic";
export const metadata = { title: "English courses" };

export default async function Page() {
  const courses = await publicCourses();
  return (
    <section className={styles.page}>
      <div className="wrap">
        <header className={styles.catalogHeading}><h1>English courses</h1></header>
        <CourseCards courses={courses}/>
      </div>
    </section>
  );
}
