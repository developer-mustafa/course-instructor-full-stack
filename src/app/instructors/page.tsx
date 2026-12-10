import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, GraduationCap, Languages, Landmark, Users } from "lucide-react";
import styles from "@/components/instructor.module.css";

export const dynamic = "force-dynamic";
export function generateMetadata() {
  return {
    title: "Md. Abdul Mannan",
    description: "Assistant Professor in English, educator and English teacher trainer.",
  };
}

export default function InstructorsPage() {
  const profile = {
    title: "Md. Abdul Mannan",
    body: "Assistant Professor in English\nB.A. (Hons.) & M.A. in English",
  };
  const education = {
    title: "Educational qualification",
    body: "B.A. (Hons.) and M.A. in English\nLanguage and Literature\nChittagong College",
  };
  const training = {
    title: "Training and qualifications",
    body: "NTRCA — College Level (2005)\nFLTC — Ministry of Education\nCELT — Ministry of Education",
  };
  const experience = {
    title: "Teacher training",
    body: "English Teacher Trainer\nMirsarai, Chattogram",
  };
  const credentials = [
    { content: education, Icon: GraduationCap },
    { content: training, Icon: BookOpen },
    { content: experience, Icon: Users },
  ];

  return (
    <div className="wrap">
      <header className={styles.profileHero}>
        <Image
          src="/media/mannan-banner.webp"
          alt=""
          fill
          sizes="(max-width: 1160px) 100vw, 1120px"
          preload
          className={styles.banner}
        />
        <div className={styles.profileCopy}>
          <p className="eyebrow">Course instructor</p>
          <h1>{profile.title}</h1>
          <p>{profile.body}</p>
        </div>
      </header>
      <dl className={styles.credentials}>
        {credentials.map(({ content, Icon }) => (
          <div key={content.title} className={styles.credential}>
            <dt><Icon size={21} aria-hidden="true" />{content.title}</dt>
            <dd>{content.body}</dd>
          </div>
        ))}
      </dl>
      <section className={styles.courseSection}>
        <header className={styles.courseHeading}>
          <p className="eyebrow">Courses & training</p>
          <h2>Learn with an experienced English instructor</h2>
        </header>
        <div className={styles.courseGrid}>
          <article className={styles.courseCard}>
            <Languages aria-hidden="true" size={24} />
            <p>Complete HSC English preparation</p>
            <h3>HSC English Crush Course 2026</h3>
            <span>Both 1st and 2nd Paper · 65+ live classes</span>
            <Link href="/courses/hsc-english-crush-course-2026" className={styles.courseLink}>
              View course <ArrowRight aria-hidden="true" size={17} />
            </Link>
          </article>
          <article className={styles.courseCard}>
            <Landmark aria-hidden="true" size={24} />
            <p>Professional qualification</p>
            <h3>FLTC</h3>
            <span>Ministry of Education</span>
          </article>
          <article className={styles.courseCard}>
            <Landmark aria-hidden="true" size={24} />
            <p>Professional qualification</p>
            <h3>CELT</h3>
            <span>Ministry of Education</span>
          </article>
          <article className={styles.courseCard}>
            <Users aria-hidden="true" size={24} />
            <p>Trainer role</p>
            <h3>English Teacher Trainer</h3>
            <span>Mirsarai, Chattogram</span>
          </article>
        </div>
      </section>
    </div>
  );
}
