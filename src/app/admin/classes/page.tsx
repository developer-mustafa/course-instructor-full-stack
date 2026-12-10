import { requireActor } from "@/modules/auth/authorize";
import { assignedClasses,teacherBatches } from "@/modules/classes/dal";
import { groupAction } from "@/modules/classes/actions";
import { ScheduleFilter,type ScheduleQuery } from "@/components/schedule-filter";
import { Message } from "@/components/workspace";
export default async function Page({searchParams}:{searchParams:Promise<ScheduleQuery>}) {
  await requireActor(["ADMIN","SUPER_ADMIN"]);
  const [rows,batches,query]=await Promise.all([assignedClasses(),teacherBatches(),searchParams]);
  return <><h2>Class schedule</h2><ScheduleFilter rows={rows} query={query}/><h2 className="mt-8">Manage WhatsApp invitations</h2><Message message={query.message}/>{batches.length>0 && <div className="panel"><form action={groupAction}>
    <label>Batch<select name="batchId" required>{batches.map(batch=><option value={batch.id} key={batch.id}>{batch.name}</option>)}</select></label>
    <label>Group name<input name="title" required maxLength={160}/></label><label>Invitation URL<input name="url" type="url" required/></label>
    <label>Joining instructions<textarea name="instructions" maxLength={2000}/></label><label>Invitation status<select name="active"><option value="yes">Active</option><option value="no">Inactive</option></select></label>
    <button className="button primary">Save invitation</button>
  </form></div>}</>;
}
