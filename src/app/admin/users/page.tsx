import Link from "next/link";
import { requireActor } from "@/modules/auth/authorize";
import { userRows } from "@/modules/auth/manage-users";
import { createUserAction, resetUserPasswordAction, updateUserAction } from "@/modules/auth/manage-user-actions";
import { Message } from "@/components/workspace";
export default async function Page({searchParams}:{searchParams:Promise<{page?:string;query?:string;message?:string}>}) {
  const actor=await requireActor(["SUPER_ADMIN","ADMIN"]);
  const {page,query="",message}=await searchParams;
  const current=Math.max(1,Math.min(1000,Number.parseInt(page??"1",10)||1));
  const search=query.trim().slice(0,100);
  const superAdmin=actor.role==="SUPER_ADMIN";
  const rows=await userRows(current,search,superAdmin);
  return <><h2>Accounts</h2><Message message={message}/>
    <section className="panel mb-4"><h3>Create account</h3><form action={createUserAction}>
      <div className="grid"><label>Full name<input name="name" autoComplete="name" maxLength={100} required/></label><label>Email<input name="email" type="email" autoComplete="email" maxLength={254} required/></label><label>Initial password<input name="password" type="password" minLength={12} maxLength={128} autoComplete="new-password" required/></label><label>Role<select name="role" defaultValue="STUDENT">{(superAdmin?["SUPER_ADMIN","ADMIN","TEACHER","STAFF","STUDENT"]:["STUDENT"]).map(role=><option key={role}>{role}</option>)}</select></label></div>
      <button className="button primary">Create account</button>
    </form></section>
    <form className="panel"><label>Search name or email<input name="query" defaultValue={search} maxLength={100}/></label><button className="button outline">Search</button></form>
    <div className="grid">{rows.slice(0,25).map(row=><article className="panel" key={row.id}><h3>{row.name}</h3><p>{row.email}</p><p>{row.role} · {row.disabled?"Disabled":row.verified?"Verified":"Awaiting verification"}</p>
      {row.role!=="SUPER_ADMIN" && row.id!==actor.id && <>
        <form action={updateUserAction}><input type="hidden" name="id" value={row.id}/><input type="hidden" name="change" value="status"/><button className="button outline" name="disabled" value={row.disabled?"no":"yes"}>{row.disabled?"Enable account":"Disable account"}</button></form>
        {superAdmin && row.verified && <>
          <form action={updateUserAction} className="mt-3"><input type="hidden" name="id" value={row.id}/><input type="hidden" name="change" value="role"/><label>Role<select name="role" defaultValue={row.role}>{["SUPER_ADMIN","ADMIN","TEACHER","STAFF","STUDENT"].map(role=><option key={role}>{role}</option>)}</select></label><button className="button outline">Update role</button></form>
          <form action={resetUserPasswordAction} className="mt-3"><input type="hidden" name="id" value={row.id}/><label>New password<input name="password" type="password" minLength={12} maxLength={128} autoComplete="new-password" required/></label><button className="button outline">Reset password</button></form>
        </>}
      </>}
    </article>)}</div>
    {!rows.length && <p>No accounts match your search.</p>}<nav className="actions" aria-label="Account pages">
      {current>1 && <Link href={"?"+new URLSearchParams({query:search,page:String(current-1)})}>Previous</Link>}
      {rows.length>25 && <Link href={"?"+new URLSearchParams({query:search,page:String(current+1)})}>Next</Link>}
    </nav></>;
}
