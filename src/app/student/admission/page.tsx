import { requestBatchAction } from "@/modules/enrollment/lifecycle-actions";
import { applyAction } from "@/modules/enrollment/actions";
import { publicBatches,publicCourses } from "@/modules/courses/catalog";
import { Message } from "@/components/workspace";
export default async function Page({searchParams}:{searchParams:Promise<{batch?:string;message?:string}>}) {
  const {batch,message}=await searchParams;
  const [batches,courses]=await Promise.all([publicBatches(),publicCourses()]);
  return <><h2>Apply for a batch</h2><Message message={message}/><div className="panel">
    {batches.length ? <form action={applyAction}><label>Batch<select name="batch" defaultValue={batch ?? ""} required><option value="">Choose a batch</option>{batches.map(row=><option key={row.id} value={row.id}>{row.course} · {row.name} · {row.mode}</option>)}</select></label><button className="button primary">Submit application</button></form> : <p>No batches are open for admission.</p>}
  </div>{courses.length>0 && <div className="panel"><h3 className="mb-4">Request a batch assignment</h3><form action={requestBatchAction}><label>Course<select name="courseId" required>{courses.map(course=><option key={course.id} value={course.id}>{course.title}</option>)}</select></label><label>Learning mode<select name="mode"><option value="ONLINE">Online</option><option value="OFFLINE">Offline</option></select></label><button className="button outline">Request assignment</button></form></div>}</>;
}
