import { dhaka,nextStudentClass } from "@/modules/classes/dal";
import Link from "next/link";
import { requireActor } from "@/modules/auth/authorize";
import { enrollmentRows } from "@/modules/enrollment/dal";
export default async function Page() {
  const actor=await requireActor(["STUDENT"]);
  const [applications,next]=await Promise.all([enrollmentRows(actor.id),nextStudentClass(actor.id)]);
  return <><h2>Welcome, {actor.name}</h2>{next && <article className="panel"><h3>Next class</h3><p>{next.title} · {dhaka(next.startsAt)} (Dhaka)</p><Link href="/student/classes">Open your class schedule</Link></article>}<div className="grid">{applications.map(row=><article className="panel" key={row.id}><h3>{row.course}</h3><p>{row.batch ?? "Awaiting batch assignment"} · {row.status}</p></article>)}</div>
  {!applications.length && <p>You have no applications or enrollments yet.</p>}<div className="actions"><Link className="button primary" href="/student/admission">Apply for admission</Link><Link href="/student/payments">View payments</Link></div></>;
}
