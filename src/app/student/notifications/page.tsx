import { requireActor } from "@/modules/auth/authorize";
import { dhaka } from "@/modules/classes/dal";
import { notificationRows } from "@/modules/communication/notifications";
export default async function Page() {
  const actor=await requireActor(["STUDENT"]);
  const rows=await notificationRows(actor.id);
  return <><h2>Notifications</h2><div className="grid">{rows.map(row=><article className="panel" key={row.id}><h3>{row.title}</h3><p>{row.body}</p><p>{dhaka(row.createdAt)}</p></article>)}</div>{!rows.length && <p>No notifications.</p>}</>;
}
