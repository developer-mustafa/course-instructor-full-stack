import { CourseCarousel } from "@/components/course-carousel";
import styles from "@/components/courses.module.css";
import { publicCourses } from "@/modules/courses/catalog";

export const dynamic = "force-dynamic";
export const metadata = { title: "English courses" };

export default async function Page() {
  const courses = await publicCourses();
  return (
    <section className={styles.page}>
      <div className="wrap">
        <header className={styles.catalogHeading}>
          <p>Explore our learning programs</p>
          <h1>English courses</h1>
          <span>Choose a complete course managed by our academic team.</span>
        </header>
        <CourseCarousel courses={courses}/>
      </div>
    </section>
  );
}
