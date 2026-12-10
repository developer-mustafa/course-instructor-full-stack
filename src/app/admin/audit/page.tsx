import { requireActor } from "@/modules/auth/authorize";
import { auditRows } from "@/modules/auth/manage-users";
import { dhaka } from "@/modules/classes/dal";
export default async function Page() {
  await requireActor(["SUPER_ADMIN"]);
  const rows=await auditRows();
  return <><h2>Audit history</h2><div className="panel overflow-auto"><table className="w-full text-left"><thead><tr><th>Time in Dhaka</th><th>Actor</th><th>Operation</th><th>Record type</th></tr></thead><tbody>{rows.map(row=><tr className="border-t" key={row.id}><td className="py-2">{dhaka(row.createdAt)}</td><td>{row.actor??"System"}</td><td>{row.operation}</td><td>{row.entity}</td></tr>)}</tbody></table>{!rows.length && <p>No audit history.</p>}</div></>;
}
