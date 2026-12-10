import { InstructorTeaser } from "@/components/instructor-teaser";
import { InquiryLink } from "@/components/inquiry-link";
import Link from "next/link";
import { ArrowUpRight, BookOpen, CalendarDays, Users } from "lucide-react";
import { publicCourses, publicBatches } from "@/modules/courses/catalog";
import { websiteContent } from "@/modules/communication/cms";
import { CourseCards } from "@/components/public";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [courses, batches, hero, instructor] = await Promise.all([publicCourses(), publicBatches(), websiteContent("home"), websiteContent("instructors")]);
  return <>
    <section className="hero"><div className="wrap hero-grid"><div>
      <p className="eyebrow">English education in Bangladesh</p>
      <h1>{hero.title}</h1>
      <p>{hero.body}</p>
      <div className="actions"><Link className="button gold" href="/courses">Explore courses <ArrowUpRight size={18}/></Link><Link className="button outline" href="/admission">Apply for admission</Link></div>
    </div><InstructorTeaser name={instructor.title} role={instructor.body} linkLabel="Meet your instructor"/></div></section>
    <section className="wrap section"><p className="eyebrow">Course catalog</p><h2>Find your next English course</h2><CourseCards courses={courses.slice(0, 3)}/></section>
    <section className="wrap section"><h2>Learning at Global English Point</h2><div className="grid">
      <article className="panel"><BookOpen/><h3>Structured curriculum</h3><p>Practise reading, writing, and grammar with guided exercises and exam preparation.</p></article>
      <article className="panel"><Users/><h3>Online and offline batches</h3><p>Choose a class format and batch that fit your schedule.</p></article>
      <article className="panel"><CalendarDays/><h3>Schedules and deadlines</h3><p>Find your class routine and academic records in your student workspace.</p></article>
    </div></section>
    <section className="wrap section"><h2>Upcoming batches</h2>
      {batches.length ? <div className="grid">{batches.slice(0, 3).map(batch => <article className="panel" key={batch.id}><h3>{batch.name}</h3><p>{batch.course} · {batch.startsOn}</p></article>)}</div> : <p className="muted">Batch dates will appear here when admissions open.</p>}
      <div className="actions"><Link className="button primary" href="/batches">Browse batches</Link><Link href="/contact">Contact the institution</Link><InquiryLink/></div>
    </section>
  </>;
}
