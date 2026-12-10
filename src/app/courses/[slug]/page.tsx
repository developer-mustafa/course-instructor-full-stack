import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Clock3, Download, GraduationCap, Phone, Users } from "lucide-react";
import { publicCourses } from "@/modules/courses/catalog";
import { CourseArt, CourseMode, CourseTuition, hscCourseSlug } from "@/components/course-presentation";
import styles from "@/components/courses.module.css";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const [course] = await publicCourses((await params).slug);
  return course ? { title: course.title, description: course.description } : {};
}

export default async function Page({ params }: Props) {
  const [course] = await publicCourses((await params).slug);
  if (!course) notFound();
  const isHsc = course.slug === hscCourseSlug;
  return (
    <section className={styles.coursePage}>
      <div className="wrap">
        <Link href="/courses" className={styles.courseBack}><ArrowLeft aria-hidden size={16}/>All courses</Link>
        <article className={styles.courseHero}>
          <div className={styles.coursePoster}>
            <CourseArt course={course}/>
          </div>
          <div className={styles.courseOverview}>
            <CourseMode mode={course.mode}/>
            <p className={styles.courseLabel}>Complete exam preparation</p>
            <h1>{course.title}</h1>
            <p className={styles.courseDescription}>{course.description}</p>
            <ul className={styles.heroFacts}>
              <li><Clock3 aria-hidden size={19}/><span><small>Duration</small><strong>{course.duration}</strong></span></li>
              <li><Users aria-hidden size={19}/><span><small>Classes</small><strong>{course.totalClasses}{isHsc ? "+" : ""} live</strong></span></li>
              <li><GraduationCap aria-hidden size={19}/><span><small>Full marks</small><strong>{course.totalMarks}</strong></span></li>
            </ul>
            <div className={styles.courseEnrollment}>
              <CourseTuition course={course}/>
              <Link href="/admission" className={styles.primary}>Apply for admission <ArrowRight aria-hidden size={17}/></Link>
            </div>
          </div>
        </article>
        {isHsc && <section className={styles.includedSection}>
          <header className={styles.sectionHeading}>
            <p>Course at a glance</p>
            <h2>Everything you need to prepare confidently</h2>
          </header>
          <div className={styles.featureGrid}>
            {["English 1st & 2nd Paper", "Reading and writing techniques", "Grammar solutions", "Theory and exercise sheets", "Board question practice", "Exam-oriented suggestions"].map(feature =>
              <div className={styles.featureItem} key={feature}><CheckCircle2 aria-hidden size={21}/><span>{feature}</span></div>
            )}
          </div>
        </section>}
        <div className={styles.courseResourceGrid}>
          <section className={styles.curriculumPanel}>
            <div className={styles.resourceIcon}><BookOpen aria-hidden size={25}/></div>
            <div>
              <p>Structured learning</p>
              <h2>Course curriculum</h2>
              <span>View every paper, topic and class plan</span>
            </div>
            <div className={styles.resourceActions}>
              <Link className={styles.textLink} href={"/curriculum/" + course.slug}>Explore curriculum <ArrowRight aria-hidden size={16}/></Link>
              {isHsc && <a className={styles.textLink} href="/media/hsc-english-2026.pdf" download><Download aria-hidden size={16}/>Download PDF</a>}
            </div>
          </section>
          {isHsc && <section className={styles.instructorPanel}>
            <Link href="/instructors" className={styles.instructorProfile}>
              <Image src="/media/mannan-portrait.webp" alt="Md. Abdul Mannan" width={72} height={72}/>
              <span><small>Course instructor</small><strong>Md. Abdul Mannan</strong><em>Assistant Professor in English</em></span>
              <ArrowRight aria-hidden size={18}/>
            </Link>
            <a className={styles.phoneLink} href="tel:+8801846774148"><Phone aria-hidden size={18}/><span><small>Admission enquiry</small><strong>01846-774148</strong></span></a>
          </section>}
        </div>
      </div>
    </section>
  );
}
