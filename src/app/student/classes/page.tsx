import { requireActor } from "@/modules/auth/authorize";
import { studentSchedule } from "@/modules/classes/dal";
import { ScheduleFilter,type ScheduleQuery } from "@/components/schedule-filter";
export default async function Page({searchParams}:{searchParams:Promise<ScheduleQuery>}) {
  const actor=await requireActor(["STUDENT"]);
  const [classes,groups]=await studentSchedule(actor.id);
  return <><h2>Class schedule</h2><ScheduleFilter rows={classes} query={await searchParams} student/><h2 className="mt-8">Batch groups</h2><div className="grid">{groups.map(group=><article className="panel" key={group.id}><h3>{group.title}</h3><p>{group.batch}</p><p>{group.instructions}</p><a href={"/student/join/group/" + group.id}>Join WhatsApp Group</a></article>)}</div>{!groups.length && <p>No active group invitations.</p>}</>;
}
