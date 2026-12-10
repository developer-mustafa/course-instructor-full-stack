import { Message } from "@/components/workspace";
import { teacherBatches } from "@/modules/classes/dal";
import { announcementAction } from "@/modules/communication/announcement-actions";
export async function AnnouncementForm({teacherId,message}:{teacherId?:string;message?:string}) {
  const batches=await teacherBatches(teacherId);
  return <><h2>Announcements</h2><Message message={message}/><div className="panel">
    {teacherId && !batches.length?<p>You have no assigned batches.</p>:<form action={announcementAction}>
      <label>Audience<select name="batchId" defaultValue="" required={!!teacherId}><option value="">{teacherId?"Choose a batch":"All students"}</option>{batches.map(row=><option key={row.id} value={row.id}>{row.name} · {row.course}</option>)}</select></label><label>Title<input name="title" required maxLength={150}/></label><label>Message<textarea name="body" required maxLength={4000}/></label><button className="button primary">Publish announcement</button>
    </form>}
  </div></>;
}
