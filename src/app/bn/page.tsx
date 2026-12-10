import Link from "next/link";
import { InstructorTeaser } from "@/components/instructor-teaser";
import { publicCourses,publicBatches,taka } from "@/modules/courses/catalog";

export const metadata={title:"গ্লোবাল ইংলিশ পয়েন্ট",description:"মো. আবদুল মান্নানের সঙ্গে অনলাইন ও অফলাইনে ইংরেজি শিখুন।"};

export default async function BengaliHome() {
  const [courses,batches]=await Promise.all([publicCourses(),publicBatches()]);
  return <div lang="bn"><section className="hero"><div className="wrap hero-grid"><div>
    <p className="eyebrow">গ্লোবাল ইংলিশ পয়েন্ট</p><h1>আত্মবিশ্বাসের সঙ্গে ইংরেজি শিখুন</h1>
    <p>পরিকল্পিত পাঠ্যক্রমের মাধ্যমে পড়া, লেখা ও ব্যাকরণ চর্চা করুন এবং পরীক্ষার প্রস্তুতি নিন।</p>
    <div className="actions"><Link href="#courses-bn" className="button gold">কোর্স দেখুন</Link><Link href="/admission" className="button outline">ভর্তির আবেদন</Link></div>
  </div><InstructorTeaser name="মো. আবদুল মান্নান" role="ইংরেজির সহকারী অধ্যাপক" linkLabel="শিক্ষকের পরিচিতি"/></div></section>
  <section className="wrap section" id="courses-bn"><h2>ইংরেজি কোর্স</h2>
    {courses.length?<div className="grid">{courses.map(course=><article className="panel" key={course.id}><h3 lang="en"><Link href={"/courses/"+course.slug}>{course.title}</Link></h3><p>{course.mode==="HYBRID"?"অনলাইন ও অফলাইন":course.mode==="ONLINE"?"অনলাইন":"অফলাইন"}</p>{course.amount!==null && <p>কোর্স ফি {taka(course.amount)}</p>}</article>)}</div>:<p>এখন কোনো প্রকাশিত কোর্স নেই।</p>}
  </section>
  <section className="wrap section"><h2>ভর্তির জন্য উন্মুক্ত ব্যাচ</h2>
    {batches.length?<div className="grid">{batches.map(batch=><article className="panel" key={batch.id}><h3>{batch.name}</h3><p>শুরুর তারিখ {batch.startsOn}</p><Link href={"/admission?batch="+batch.id}>আবেদন করুন</Link></article>)}</div>:<p>ভর্তি শুরু হলে ব্যাচের তথ্য এখানে দেখা যাবে।</p>}
    <div className="actions"><Link href="/contact" className="button primary">যোগাযোগ</Link><Link href="/" lang="en">English</Link></div>
  </section></div>;
}
