import { Message } from "@/components/workspace";
import { academicAction } from "@/modules/academic/actions";
import { academicOptions } from "@/modules/academic/dal";

type Option={id:string;label:string};
function Select({name,label,rows}:{name:string;label:string;rows:Option[]}) {
  return <label>{label}<select name={name} required><option value="">Select</option>{rows.map(row=><option key={row.id} value={row.id}>{row.label}</option>)}</select></label>;
}
function Field({name,label,type="text"}:{name:string;label:string;type?:string}) {
  return <label>{label}<input name={name} type={type} required {...(type==="number"?{min:0,max:99999,step:1}:{})}/></label>;
}
function Editor({kind,title,children}:{kind:string;title:string;children:React.ReactNode}) {
  return <article className="panel"><h3 className="mb-4">{title}</h3><form action={academicAction}><input type="hidden" name="kind" value={kind}/>{children}<button className="button primary">Save</button></form></article>;
}
const choices=(values:string[])=>values.map(id=>({id,label:id}));

export async function AcademicEditor({teacherId,message}:{teacherId?:string;message?:string}) {
  const {batches,students,sessions,curriculum,examinations,answers}=await academicOptions(teacherId);
  const batchChoices=batches.map(batch=>({id:batch.id,label:batch.name}));
  const batchName=(id:string|null)=>batches.find(batch=>batch.id===id)?.name ?? "";
  const studentChoices=students.map(row=>({id:row.id,label:row.name+" · "+batchName(row.batchId)}));
  const examChoices=examinations.map(row=>({id:row.id,label:row.title+" · "+batchName(row.batchId)+" · "+row.totalMarks+" marks"}));
  return <><h2>Academic records</h2><Message message={message}/>{batches.length===0?<p>No batches are available.</p>:<div className="grid">
    <Editor kind="attendance" title="Mark attendance"><Select name="sessionId" label="Class" rows={sessions.map(row=>({id:row.id,label:row.title+" · "+batchName(row.batchId)}))}/><Select name="enrollmentId" label="Student" rows={studentChoices}/><Select name="status" label="Status" rows={choices(["PRESENT","ABSENT","LATE","EXCUSED"])}/></Editor>
    <Editor kind="progress" title="Record lesson progress"><Select name="lessonId" label="Lesson" rows={curriculum.map(row=>({id:row.id,label:row.section+" · "+row.title}))}/><Select name="enrollmentId" label="Student" rows={studentChoices}/><Select name="completed" label="Completed" rows={choices(["yes","no"])}/></Editor>
    <Editor kind="assignment" title="Publish assignment"><Select name="batchId" label="Batch" rows={batchChoices}/><Field name="title" label="Title"/><label>Instructions<textarea name="instructions" required maxLength={5000}/></label><Field name="dueAt" label="Deadline in Dhaka" type="datetime-local"/><Field name="totalMarks" label="Total marks" type="number"/></Editor>
    <Editor kind="exam" title="Create examination"><Select name="batchId" label="Batch" rows={batchChoices}/><Field name="title" label="Title"/><Field name="type" label="Examination type"/><Field name="examDate" label="Date and time in Dhaka" type="datetime-local"/><Field name="totalMarks" label="Total marks" type="number"/><Field name="passingMarks" label="Passing marks" type="number"/></Editor>
    <Editor kind="result" title="Enter examination marks"><Select name="examId" label="Examination" rows={examChoices}/><Select name="enrollmentId" label="Student" rows={studentChoices}/><Field name="marks" label="Marks" type="number"/></Editor>
    {!teacherId && <Editor kind="publish" title="Publish examination results"><Select name="examId" label="Examination" rows={examChoices}/></Editor>}
  </div>}
  <h2 className="mt-8">Answers awaiting review</h2><div className="grid">{answers.map(row=><div key={row.id}><Editor kind="feedback" title={row.title+" · "+row.student}>
    <input type="hidden" name="submissionId" value={row.id}/><p className="whitespace-pre-wrap">{row.answer}</p>{row.hasDocument && <a href={"/documents/submissions/"+row.id} download>Download submitted document</a>}<p>{row.status} · {row.maximum} possible marks</p><Field name="marks" label="Marks" type="number"/><label>Feedback<textarea name="feedback" maxLength={5000}/></label><Select name="returned" label="Return for correction" rows={choices(["no","yes"])}/>
  </Editor></div>)}</div>{!answers.length && <p>No answers are awaiting review.</p>}</>;
}
