import { lifecycleAction } from "@/modules/enrollment/lifecycle-actions";
import { publicBatches } from "@/modules/courses/catalog";
import { requireReview } from "@/modules/auth/permissions";
import { admissionDecisionAction } from "@/modules/enrollment/actions";
import { enrollmentRows } from "@/modules/enrollment/dal";
import { Message } from "@/components/workspace";
export async function AdmissionReview({searchParams}:{searchParams:Promise<{message?:string}>}) {
  const actor=await requireReview("admissions.review");
  const batchOptions=actor.role==="STAFF"?[]:await publicBatches();
  const [rows,{message}]=await Promise.all([enrollmentRows(),searchParams]);
  return <><h2>Admissions</h2><Message message={message}/><div className="grid">{rows.map(row=><article className="panel" key={row.id}><h3>{row.student}</h3><p>{row.course} · {row.batch??"Awaiting batch assignment"} · {row.status}</p>{row.status==="PENDING" && <form action={admissionDecisionAction}><input type="hidden" name="id" value={row.id}/><div className="actions"><button className="button primary" name="status" value="ACTIVE">Approve and activate</button><button className="button outline" name="status" value="REJECTED">Reject</button></div></form>}{actor.role!=="STAFF" && ["PENDING","ACTIVE","SUSPENDED","APPROVED"].includes(row.status) && <><form className="mt-3" action={lifecycleAction}><input type="hidden" name="id" value={row.id}/><input type="hidden" name="kind" value="batch"/><label>Change assigned batch<select name="batchId" required><option value="">Choose batch</option>{batchOptions.filter(batch=>batch.courseId===row.courseId).map(batch=><option key={batch.id} value={batch.id}>{batch.name}</option>)}</select></label><button className="button outline">Save batch</button></form><form className="mt-3" action={lifecycleAction}><input type="hidden" name="id" value={row.id}/><input type="hidden" name="kind" value="status"/><label>Change status<select name="status">{(row.status==="ACTIVE"?["SUSPENDED","COMPLETED","CANCELLED"]:row.status==="SUSPENDED"?["ACTIVE","CANCELLED"]:["CANCELLED"]).map(value=><option key={value}>{value}</option>)}</select></label><button className="button outline">Save status</button></form></>}</article>)}</div>{!rows.length && <p>No admission applications.</p>}</>;
}
