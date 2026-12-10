import { type assignedClasses } from "@/modules/classes/dal";
import { ClassCards } from "./class-cards";

const formats=["daily","weekly","monthly","list"] as const;
type Rows=Awaited<ReturnType<typeof assignedClasses>>;
export type ScheduleQuery={view?:string;date?:string;batch?:string;status?:string;platform?:string;message?:string};
export function ScheduleFilter({rows,query,student=false}:{rows:Rows;query:ScheduleQuery;student?:boolean}) {
  const view=formats.find(value=>value===query.view) ?? "list";
  const current=new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Dhaka"}).format(new Date());
  const date=/^\d{4}-\d{2}-\d{2}$/.test(query.date??"")?query.date!:current;
  const day=new Date(date+"T00:00:00+06:00");
  const dayNumber=(new Date(date + "T12:00:00+06:00").getUTCDay()+6)%7;
  const start=view==="weekly"?new Date(day.getTime()-dayNumber*86_400_000):day;
  const end=new Date(start.getTime()+(view==="weekly"?7:1)*86_400_000);
  const batches=[...new Set(rows.map(row=>row.batch))].sort();
  const filtered=rows.filter(row=>{
    if(query.batch && row.batch!==query.batch || query.status && row.status!==query.status || query.platform && row.platform!==query.platform) return false;
    if(view==="list") return true;
    if(view==="monthly") return new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Dhaka",year:"numeric",month:"2-digit"}).format(row.startsAt)===date.slice(0,7);
    return row.startsAt>=start && row.startsAt<end;
  });
  const groups=filtered.reduce((result,row)=>{
    const label=new Intl.DateTimeFormat("en-BD",{timeZone:"Asia/Dhaka",dateStyle:"full"}).format(row.startsAt);
    return result.set(label,[...(result.get(label)??[]),row]);
  },new Map<string,Rows>());
  return <><form className="panel schedule-filter"><label>View<select name="view" defaultValue={view}>{formats.map(value=><option key={value}>{value}</option>)}</select></label>
    <label>Date in Dhaka<input type="date" name="date" defaultValue={date}/></label>
    <label>Batch<select name="batch" defaultValue={query.batch??""}><option value="">All batches</option>{batches.map(batch=><option key={batch}>{batch}</option>)}</select></label>
    <label>Status<select name="status" defaultValue={query.status??""}><option value="">All statuses</option>{["SCHEDULED","LIVE","COMPLETED","CANCELLED"].map(status=><option key={status}>{status}</option>)}</select></label>
    <label>Platform<select name="platform" defaultValue={query.platform??""}><option value="">All platforms</option>{["GOOGLE_MEET","ZOOM","OTHER"].map(platform=><option key={platform}>{platform}</option>)}</select></label>
    <button className="button outline">Filter classes</button></form>
    {view==="list" || !filtered.length?<ClassCards rows={filtered} student={student}/>:Array.from(groups,([label,items])=><section className="mt-6" key={label}><h3>{label}</h3><ClassCards rows={items} student={student}/></section>)}</>;
}
