import { PaymentHistory } from "@/components/payment-history";
import { studentBalances } from "@/modules/enrollment/ledger";
import { requireActor } from "@/modules/auth/authorize";
import { paymentAction } from "@/modules/enrollment/actions";
import { enrollmentRows, paymentRows } from "@/modules/enrollment/dal";
import { taka } from "@/modules/courses/catalog";
import { Message } from "@/components/workspace";
export default async function Page({searchParams}:{searchParams:Promise<{message?:string}>}) {
  const actor=await requireActor(["STUDENT"]);
  const [applications,payments,balances,{message}]=await Promise.all([enrollmentRows(actor.id),paymentRows(actor.id),studentBalances(actor.id),searchParams]);
  const eligible=applications.filter(row=>["PENDING","APPROVED","ACTIVE"].includes(row.status) && row.amount>0);
  return <><h2>Payments</h2><Message message={message}/><div className="grid">{eligible.map(row=>{const balance=balances.sums.find(entry=>entry.id===row.id);const items=balances.due.filter(item=>item.enrollmentId===row.id);return <article key={row.id} className="panel"><h3>{row.course}</h3>{balance && <p>Outstanding balance {taka(balance.agreed-balance.verified)}</p>}{items.map(item=><p key={item.id}>Installment {taka(item.amount)} due {item.dueOn}</p>)}</article>;})}</div>{eligible.length>0 && <div className="panel"><form action={paymentAction}>
    <label>Enrollment<select name="enrollmentId" required>{eligible.map(row=><option value={row.id} key={row.id}>{row.course} · {row.batch}</option>)}</select></label>
    <label>Method<select name="method"><option value="BKASH">bKash</option><option value="NAGAD">Nagad</option><option value="BANK_TRANSFER">Bank transfer</option><option value="CASH">Cash</option></select></label>
    <label>Amount in BDT<input type="number" name="amount" min=".01" max="9999999" step=".01" required/></label>
    <label>Payment date<input type="date" name="paidOn" required/></label><label>Transaction or cash reference<input name="reference" required maxLength={100}/></label>
    <button className="button primary">Submit for verification</button>
  </form></div>}<PaymentHistory data={payments}/></>;
}
