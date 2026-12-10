import { classStatusAction } from "@/modules/classes/actions";
import { dhaka, type assignedClasses } from "@/modules/classes/dal";
export function ClassCards({rows,student=false}:{rows:Awaited<ReturnType<typeof assignedClasses>>;student?:boolean}) {
  if (!rows.length) return <p className="muted">There are no scheduled classes to display.</p>;
  return <div className="grid">{rows.map(row=><article className="panel" key={row.id}><h3>{row.title}</h3><p>{row.batch} · {row.status}</p><p>{dhaka(row.startsAt)} to {dhaka(row.endsAt)} (Dhaka)</p>{row.notes && <p>{row.notes}</p>}
    {student && row.platform && ["SCHEDULED","LIVE"].includes(row.status) && <a className="button outline" href={"/student/join/class/" + row.id}>Join class</a>}
    {!student && ["SCHEDULED","LIVE"].includes(row.status) && <form action={classStatusAction}><input type="hidden" name="id" value={row.id}/><label>Class status<select name="status" defaultValue="COMPLETED"><option value="LIVE">Live</option><option value="COMPLETED">Completed</option><option value="CANCELLED">Cancelled</option></select></label><button className="button outline">Update status</button></form>}
  </article>)}</div>;
}
