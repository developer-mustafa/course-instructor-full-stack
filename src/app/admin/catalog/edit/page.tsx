import { Message } from "@/components/workspace";
import { requireActor } from "@/modules/auth/authorize";
import { editOptions } from "@/modules/courses/editor";
import { editCatalogAction } from "@/modules/courses/edit-actions";
function Input({name,label,value,type="text",required=true}:{name:string;label:string;value:string|number;type?:string;required?:boolean}) {
  return <label>{label}<input name={name} defaultValue={value} type={type} required={required} {...(type==="number"?{min:0,step:"any"}:{})}/></label>;
}
function Toggle({name,label,value}:{name:string;label:string;value:boolean}) {
  return <label>{label}<select name={name} defaultValue={value?"yes":"no"}><option value="yes">Yes</option><option value="no">No</option></select></label>;
}
function RecordEditor({title,kind,id,children}:{title:string;kind:string;id:string;children:React.ReactNode}) {
  return <details className="panel"><summary className="cursor-pointer font-semibold">{title}</summary><form className="mt-4" action={editCatalogAction}><input type="hidden" name="id" value={id}/><input type="hidden" name="kind" value={kind}/>{children}<button className="button primary">Save changes</button></form></details>;
}
export default async function Page({searchParams}:{searchParams:Promise<{message?:string}>}) {
  await requireActor(["ADMIN","SUPER_ADMIN"]);
  const [[courses,batches,sections,topics,lessons],{message}]=await Promise.all([editOptions(),searchParams]);
  return <><h2>Edit catalog records</h2><Message message={message}/><h3>Courses</h3><div className="grid">
    {courses.map(({courses:row,course_pricing:price})=><RecordEditor key={row.id} kind="course" id={row.id} title={row.title}>
      <Input name="title" label="Title" value={row.title}/><Input name="slug" label="URL slug" value={row.slug}/><label>Description<textarea name="description" defaultValue={row.description} required/></label>
      <label>Publishing status<select name="status" defaultValue={row.status}><option value="DRAFT">Draft</option><option value="PUBLISHED">Published</option><option value="CLOSED">Closed</option><option value="ARCHIVED">Archived</option></select></label>
      <Input name="duration" label="Duration" value={row.duration}/><Input name="totalMarks" label="Total marks" value={row.totalMarks} type="number"/><Input name="totalClasses" label="Total classes" value={row.totalClasses} type="number"/>
      <Input name="capacity" label="Capacity" value={row.capacity} type="number"/><Input name="amount" label="Fee in BDT" value={(price?.amount??0)/100} type="number"/><Input name="installmentAmount" label="Installment reference in BDT" value={price?.installmentAmount?price.installmentAmount/100:""} type="number" required={false}/>
      <Input name="discountAmount" label="Offer discount in BDT" value={row.discountAmount?row.discountAmount/100:""} type="number" required={false}/>
      <Input name="offerExpiresAt" label="Offer valid until" value={row.offerExpiresAt?new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Dhaka"}).format(row.offerExpiresAt):""} type="date" required={false}/>
      <Input name="whatsappUrl" label="WhatsApp join / offer link" value={row.whatsappUrl??""} type="url" required={false}/>
      <Input name="deadline" label="Admission deadline in Dhaka" value={row.deadline?new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Dhaka"}).format(row.deadline):""} type="date" required={false}/><Input name="coverUrl" label="Cover image (HTTPS URL or /media/ path)" value={row.coverUrl??""} required={false}/>
    </RecordEditor>)}</div>
    <h3 className="mt-6">Batches</h3><div className="grid">{batches.map(row=><RecordEditor key={row.id} kind="batch" id={row.id} title={row.name}>
      <Input name="name" label="Name" value={row.name}/><Input name="code" label="Code" value={row.code}/><Input name="startsOn" label="Start date" value={row.startsOn} type="date"/><Input name="endsOn" label="End date" value={row.endsOn} type="date"/>
      <Input name="capacity" label="Capacity" value={row.capacity} type="number"/><Input name="location" label="Classroom" value={row.location??""} required={false}/><Input name="routine" label="Routine" value={row.routine??""} required={false}/><Toggle name="admissionOpen" label="Accept applications" value={row.admissionOpen}/>
    </RecordEditor>)}</div>
    <h3 className="mt-6">Curriculum</h3><div className="grid">
      {(["section","topic"] as const).flatMap(kind=>(kind==="section"?sections:topics).map(row=><RecordEditor key={row.id} kind={kind} id={row.id} title={kind+" · "+row.title}><Input name="title" label="Title" value={row.title}/><Input name="position" label="Position" value={row.position} type="number"/></RecordEditor>))}
      {lessons.map(row=><RecordEditor key={row.id} kind="lesson" id={row.id} title={"Lesson · "+row.title}><Input name="title" label="Title" value={row.title}/><Input name="position" label="Position" value={row.position} type="number"/><Input name="classCount" label="Class count" value={row.classCount} type="number"/><Input name="durationMinutes" label="Estimated minutes" value={row.durationMinutes??""} type="number" required={false}/><Toggle name="published" label="Published" value={row.published}/></RecordEditor>)}
    </div></>;
}
