import { RevenueChart } from "@/components/revenue-chart";
import { requireActor } from "@/modules/auth/authorize";
import { reportData,reportPeriod } from "@/modules/reports/dal";
import { taka } from "@/modules/courses/catalog";
export default async function Page({searchParams}:{searchParams:Promise<{from?:string;to?:string}>}) {
  await requireActor(["ADMIN","SUPER_ADMIN"]);
  const {from,to,starts,ends,valid}=reportPeriod(await searchParams);
  const rows=valid?await reportData(starts,ends):null;
  const verified=rows?.finances.filter(row=>row.status==="VERIFIED").reduce((sum,row)=>sum+Number(row.total),0) ?? 0;
  const months=new Map<string,number>();
  for(const row of rows?.finances ?? []) if(row.status==="VERIFIED") months.set(row.month,(months.get(row.month)??0)+Number(row.total)/100);
  const chart=Array.from(months,([month,bdt])=>({month,bdt})).sort((a,b)=>a.month.localeCompare(b.month));
  return <><h2>Reports</h2><div className="panel"><form><label>From<input name="from" type="date" defaultValue={from}/></label><label>To<input name="to" type="date" defaultValue={to}/></label><button className="button primary">Apply dates</button></form></div>
  {rows?<><div className="actions"><a className="button outline" href={"/admin/reports/export?"+new URLSearchParams({from,to})}>Export CSV</a></div><RevenueChart data={chart}/><div className="grid">
  <article className="panel"><h3>Admissions</h3>{rows.admissions.map(row=><p key={row.course+row.mode}>{row.course} · {row.mode} · {row.active} active of {row.total}</p>)}{!rows.admissions.length && <p>No admissions in this period.</p>}</article>
  <article className="panel"><h3>Payments</h3><p>Verified total {taka(verified)}</p>{rows.finances.map(row=><p key={row.course+row.status+row.month}>{row.month} · {row.course} · {row.status} · {taka(Number(row.total))}</p>)}</article>
  <article className="panel"><h3>Attendance</h3>{rows.attendance.map(row=><p key={row.status}>{row.status} · {row.total}</p>)}{!rows.attendance.length && <p>No attendance in this period.</p>}</article>
  </div></>:<p>Choose a date range of up to one year.</p>}</>;
}
