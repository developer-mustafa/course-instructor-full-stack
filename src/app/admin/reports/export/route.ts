import { requireActor } from "@/modules/auth/authorize";
import { csvCell,reportData,reportPeriod } from "@/modules/reports/dal";
export async function GET(request:Request) {
  await requireActor(["ADMIN","SUPER_ADMIN"]);
  const query=new URL(request.url).searchParams;
  const period=reportPeriod({from:query.get("from"),to:query.get("to")});
  if(!period.valid) return new Response("Invalid date range",{status:400});
  const {admissions,finances,attendance}=await reportData(period.starts,period.ends);
  const rows:unknown[][]=[
    ["Report","Course","Period or mode","Status","Numeric value","Unit"],
    ...admissions.flatMap(row=>[["Admissions",row.course,row.mode,"TOTAL",row.total,"students"],["Admissions",row.course,row.mode,"ACTIVE",row.active,"students"]]),
    ...finances.map(row=>["Payments",row.course,row.month,row.status,row.total,"poisha"]),
    ...attendance.map(row=>["Attendance","","",row.status,row.total,"records"]),
  ];
  return new Response(rows.map(row=>row.map(csvCell).join(",")).join("\r\n"),{headers:{
    "Content-Type":"text/csv; charset=utf-8","Content-Disposition":'attachment; filename="global-english-point-report.csv"',"Cache-Control":"private, no-store",
  }});
}
