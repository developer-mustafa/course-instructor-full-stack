import { requireActor } from "@/modules/auth/authorize";
import { staffGrants,staffPermissions } from "@/modules/auth/permissions";
import { staffGrantAction } from "@/modules/auth/permission-actions";
import { Message } from "@/components/workspace";
export default async function Page({searchParams}:{searchParams:Promise<{message?:string}>}) {
  await requireActor(["SUPER_ADMIN"]);
  const [grants,{message}]=await Promise.all([staffGrants(),searchParams]);
  return <><h2>Staff permissions</h2><Message message={message}/><div className="grid">{Object.entries(staffPermissions).map(([key,label])=><article className="panel" key={key}><h3>{label}</h3><p>{grants.has(key)?"Granted":"Revoked"}</p><form action={staffGrantAction}><input type="hidden" name="key" value={key}/><button name="enabled" value={grants.has(key)?"no":"yes"} className="button outline">{grants.has(key)?"Revoke":"Grant"}</button></form></article>)}</div></>;
}
