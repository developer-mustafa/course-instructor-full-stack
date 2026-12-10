import { Message } from "@/components/workspace";
import { answerAction } from "@/modules/academic/actions";
import { studentAcademics } from "@/modules/academic/dal";
import { requireActor } from "@/modules/auth/authorize";
import { dhaka } from "@/modules/classes/dal";

export default async function Page({searchParams}:{searchParams:Promise<{message?:string}>}) {
  const actor=await requireActor(["STUDENT"]);
  const [[assignments,results,attendance,progress],{message}]=await Promise.all([studentAcademics(actor.id),searchParams]);
  return <><Message message={message}/><h2>Assignments</h2><div className="grid">{assignments.map(row=><article className="panel" key={row.id}><h3>{row.title}</h3><p className="whitespace-pre-wrap">{row.instructions}</p><p>Due {dhaka(row.dueAt)} · {row.totalMarks} marks</p>{row.status && <p>{row.status}</p>}{row.hasDocument && row.submissionId && <a href={"/documents/submissions/"+row.submissionId} download>Download your submitted document</a>}{row.marks!==null && <p>Marks {row.marks}/{row.totalMarks}</p>}{row.feedback && <p>{row.feedback}</p>}{(!row.status || row.status==="RETURNED") && <form action={answerAction}><input type="hidden" name="assignmentId" value={row.id}/><input type="hidden" name="enrollmentId" value={row.enrollmentId}/><label>Your answer<textarea name="answer" maxLength={12000}/></label><label>Attach a document (PDF, DOCX, or PPTX)<input name="document" type="file" accept=".pdf,.docx,.pptx"/></label><button className="button primary">Submit answer</button></form>}</article>)}</div>{!assignments.length && <p>No published assignments.</p>}
  <h2 className="mt-8">Results</h2><div className="grid">{results.map(row=><article className="panel" key={row.id}><h3>{row.title}</h3><p>{row.marks}/{row.total} · {Math.round(row.marks*100/row.total)}% · {row.marks>=row.passing?"Pass":"Fail"}</p></article>)}</div>{!results.length && <p>No published results.</p>}
  <h2 className="mt-8">Curriculum progress</h2><div className="grid">{progress.map(row=><article className="panel" key={row.id}><h3>{row.title}</h3><p>{row.completed} of {row.total} lessons complete</p><progress value={row.completed} max={row.total} aria-label={row.title}/></article>)}</div>{!progress.length && <p>No curriculum progress to display.</p>}
  <h2 className="mt-8">Attendance</h2><div className="grid">{attendance.map(row=><article className="panel" key={row.id}><h3>{row.title}</h3><p>{dhaka(row.date)} · {row.status}</p></article>)}</div>{!attendance.length && <p>No attendance records.</p>}</>;
}
