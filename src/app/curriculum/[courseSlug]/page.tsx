import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen, Clock3, GraduationCap, LibraryBig } from "lucide-react";
import { publicCourses, curriculumPreview } from "@/modules/courses/catalog";
import styles from "@/components/courses.module.css";

export const dynamic = "force-dynamic";
export default async function Page({params}:{params:Promise<{courseSlug:string}>}) {
  const [course] = await publicCourses((await params).courseSlug);
  if (!course) notFound();
  const rows = await curriculumPreview(course.id);
  const sections = rows.reduce((map, lesson) => map.set(lesson.section, [...(map.get(lesson.section) ?? []), lesson]), new Map<string, typeof rows>());
  return (
    <section className={styles.curriculumPage}>
      <div className="wrap">
        <Link href={"/courses/" + course.slug} className={styles.courseBack}><ArrowLeft aria-hidden size={16}/>Back to course</Link>
        <header className={styles.curriculumHero}>
          <div>
            <p className="eyebrow">Course curriculum</p>
            <h1>{course.title}</h1>
            <p>Follow the complete learning roadmap for every paper and preparation section.</p>
          </div>
          <div className={styles.curriculumStats}>
            <div><LibraryBig aria-hidden size={21}/><span><small>Learning sections</small><strong>{sections.size}</strong></span></div>
            <div><Clock3 aria-hidden size={21}/><span><small>Total live classes</small><strong>{course.totalClasses}{course.totalClasses === 65 ? "+" : ""}</strong></span></div>
            <div><GraduationCap aria-hidden size={21}/><span><small>Full marks</small><strong>{course.totalMarks}</strong></span></div>
          </div>
        </header>
        {rows.length ? (
          <div className={styles.curriculumGrid}>
            {Array.from(sections, ([section, items]) => (
              <article className={styles.curriculumCard} key={section}>
                <header>
                  <div className={styles.curriculumIcon}><BookOpen aria-hidden size={22}/></div>
                  <div><p>{items.length} topics</p><h2>{section}</h2></div>
                </header>
                <ol>
                  {items.map((item, index) => (
                    <li key={item.topic + item.title}>
                      <span className={styles.topicNumber}>{String(index + 1).padStart(2, "0")}</span>
                      <div><strong>{item.title}</strong>{item.topic !== section && <small>{item.topic}</small>}</div>
                      {item.classes > 0 && <b>{item.classes} <span>classes</span></b>}
                    </li>
                  ))}
                </ol>
              </article>
            ))}
          </div>
        ) : <p className={styles.emptyCurriculum}>Curriculum details are awaiting publication.</p>}
        <div className={styles.curriculumFooter}>
          <div><span>Ready to begin?</span><strong>Apply for the next available batch.</strong></div>
          <Link href="/admission" className={styles.primary}>Apply for admission <ArrowRight aria-hidden size={17}/></Link>
        </div>
      </div>
    </section>
  );
}
