import { requireActor } from "@/modules/auth/authorize";
import { assignedClasses,teacherBatches } from "@/modules/classes/dal";
import { scheduleAction } from "@/modules/classes/actions";
import { ScheduleFilter,type ScheduleQuery } from "@/components/schedule-filter";
import { Message } from "@/components/workspace";
export default async function Page({searchParams}:{searchParams:Promise<ScheduleQuery>}) {
  const actor=await requireActor(["TEACHER"]);
  const [rows,batches,query]=await Promise.all([assignedClasses(actor.id),teacherBatches(actor.id),searchParams]);
  return <><h2>Class schedule</h2><Message message={query.message}/>{batches.length>0 && <div className="panel"><form action={scheduleAction}>
    <label>Batch<select name="batchId" required>{batches.map(batch=><option key={batch.id} value={batch.id}>{batch.name}</option>)}</select></label>
    <label>Title<input name="title" required maxLength={160}/></label>
    <label>Starts in Asia/Dhaka<input name="startsAt" type="datetime-local" required/></label><label>Ends in Asia/Dhaka<input name="endsAt" type="datetime-local" required/></label>
    <label>Platform<select name="platform"><option value="GOOGLE_MEET">Google Meet</option><option value="ZOOM">Zoom</option><option value="OTHER">Other</option></select></label>
    <label>Meeting link<input name="url" type="url" maxLength={1000}/></label><label>Class notes<textarea name="notes" maxLength={2000}/></label><button className="button primary">Schedule class</button>
  </form></div>}<ScheduleFilter rows={rows} query={query}/></>;
}
