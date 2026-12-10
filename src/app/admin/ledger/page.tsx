import { Message } from "@/components/workspace";
import { requireActor } from "@/modules/auth/authorize";
import { taka } from "@/modules/courses/catalog";
import { enrollmentRows,paymentRows } from "@/modules/enrollment/dal";
import { ledgerAction } from "@/modules/enrollment/ledger-actions";

export default async function Page({searchParams}:{searchParams:Promise<{message?:string}>}) {
  await requireActor(["ADMIN","SUPER_ADMIN"]);
  const [enrollments,payments,{message}]=await Promise.all([enrollmentRows(),paymentRows(),searchParams]);
  const verified=payments.filter(row=>row.status==="VERIFIED");
  return <><h2>Enrollment ledger</h2><Message message={message}/><div className="grid">
    {(["discount","installment"] as const).map(kind=><article key={kind} className="panel"><h3>{kind==="discount"?"Apply a discount":"Schedule an installment"}</h3>
      <form action={ledgerAction}><input type="hidden" name="kind" value={kind}/><label>Enrollment<select name="id" required><option value="">Choose enrollment</option>{enrollments.map(row=><option key={row.id} value={row.id}>{row.student} · {row.course} · {taka(row.amount)}</option>)}</select></label><label>Amount in BDT<input name="amount" type="number" min=".01" step=".01" required/></label>
      {kind==="discount"?<label>Reason<input name="reason" required maxLength={500}/></label>:<label>Due date<input name="dueOn" type="date" required/></label>}<button className="button primary">Save</button></form>
    </article>)}
    <article className="panel"><h3>Record a completed refund</h3><form action={ledgerAction}>
      <input type="hidden" name="kind" value="refund"/><label>Verified payment<select name="id" required><option value="">Choose payment</option>{verified.map(row=><option key={row.id} value={row.id}>{row.student} · {taka(row.amount)} · {row.reference}</option>)}</select></label><label>External refund reference or reason<input name="reason" required maxLength={500}/></label><button className="button outline">Record refund</button>
    </form></article>
  </div></>;
}
