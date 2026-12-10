import { requireReview } from "@/modules/auth/permissions";
import { reviewAction } from "@/modules/enrollment/actions";
import { paymentRows } from "@/modules/enrollment/dal";
import { taka } from "@/modules/courses/catalog";
import { Message } from "@/components/workspace";
export async function PaymentReview({searchParams}:{searchParams:Promise<{message?:string}>}) {
  await requireReview("payments.review");
  const [rows,{message}]=await Promise.all([paymentRows(),searchParams]);
  return <><h2>Payment review</h2><Message message={message}/><div className="grid">{rows.map(row=><article className="panel" key={row.id}><h3>{row.student}</h3><p>{row.course} · {taka(row.amount)} · {row.method}</p><p>{row.reference} · {row.status}</p>{row.receipt && <p>Receipt {row.receipt}</p>}{row.status==="PENDING" && <form action={reviewAction}><input type="hidden" name="id" value={row.id}/><div className="actions"><button className="button primary" name="status" value="VERIFIED">Verify payment</button><button className="button outline" name="status" value="REJECTED">Reject</button></div></form>}</article>)}</div>{!rows.length && <p>No payments to review.</p>}</>;
}
