import Link from "next/link";
import { requireActor } from "@/modules/auth/authorize";
import { catalogOptions } from "@/modules/courses/admin";
import { catalogAction } from "@/modules/courses/actions";
import { Message } from "@/components/workspace";

function Field({name,label,type="text",optional=false}:{name:string;label:string;type?:string;optional?:boolean}) {
  return <label>{label}<input name={name} type={type} required={!optional} {...(type==="number"?{min:0,step:"any"}:{})}/></label>;
}
function Options({name,label,options}:{name:string;label:string;options:[string,string][]}) {
  return <label>{label}<select required name={name}><option value="">Choose</option>{options.map(([id,text])=><option key={id} value={id}>{text}</option>)}</select></label>;
}
function Item({kind,title,children}:{kind:string;title:string;children:React.ReactNode}) {
  return <article className="panel"><h3 className="mb-4">{title}</h3><form action={catalogAction}><input type="hidden" name="kind" value={kind}/>{children}<button className="button primary">Save</button></form></article>;
}
const options=(values:string[]):[string,string][]=>values.map(value=>[value,value]);
const courseStatus=options(["DRAFT","PUBLISHED","CLOSED","ARCHIVED"]);
const batchStatus=options(["UPCOMING","ACTIVE","FULL","COMPLETED","CANCELLED","ARCHIVED"]);

export default async function Page({searchParams}:{searchParams:Promise<{message?:string}>}) {
  await requireActor(["ADMIN","SUPER_ADMIN"]);
  const [[categories,courses,batches,sections,topics,teachers],{message}]=await Promise.all([catalogOptions(),searchParams]);
  const courseOptions:[string,string][]=courses.map(row=>[row.id,row.title + " · " + row.status]);
  const batchOptions:[string,string][]=batches.map(row=>[row.id,row.name + " · " + row.status]);
  return <><h2>Courses, curriculum and batches</h2><Message message={message}/><Link className="button outline" href="/admin/catalog/edit">Edit existing records</Link><div className="grid">
    <Item title="Add category" kind="category"><Field name="name" label="Name"/><Field name="slug" label="URL slug"/></Item>
    <Item title="Add course" kind="course">
      <Options name="categoryId" label="Category" options={categories.map(row=>[row.id,row.name])}/>
      <Field name="title" label="Title"/><Field name="slug" label="URL slug"/><label>Description<textarea name="description" required/></label>
      <Field name="duration" label="Duration"/><Field name="totalMarks" label="Total marks" type="number"/><Field name="totalClasses" label="Total classes" type="number"/>
      <Field name="capacity" label="Capacity" type="number"/><Field name="amount" label="Total fee in BDT" type="number"/>
      <Options name="mode" label="Learning mode" options={options(["ONLINE","OFFLINE","HYBRID"])}/><Options name="status" label="Status" options={courseStatus}/>
    </Item>
    <Item title="Change course status" kind="courseStatus"><Options name="id" label="Course" options={courseOptions}/><Options name="status" label="Status" options={courseStatus}/></Item>
    <Item title="Add batch" kind="batch">
      <Options name="courseId" label="Course" options={courseOptions}/><Field name="name" label="Name"/><Field name="code" label="Batch code"/>
      <Options name="mode" label="Learning mode" options={options(["ONLINE","OFFLINE"])}/><Field name="startsOn" label="Start date" type="date"/><Field name="endsOn" label="End date" type="date"/>
      <Field name="capacity" label="Capacity" type="number"/><Options name="status" label="Status" options={batchStatus}/>
      <Field name="location" label="Classroom location" optional/><Field name="routine" label="Routine" optional/>
    </Item>
    <Item title="Change batch status" kind="batchStatus"><Options name="id" label="Batch" options={batchOptions}/><Options name="status" label="Status" options={batchStatus}/></Item>
    <Item title="Assign teacher" kind="teacher"><Options name="batchId" label="Batch" options={batchOptions}/><Options name="teacherId" label="Teacher" options={teachers.map(row=>[row.id,row.name])}/></Item>
    <Item title="Add curriculum section" kind="section"><Options name="courseId" label="Course" options={courseOptions}/><Field name="title" label="Title"/><Field name="position" label="Position" type="number"/></Item>
    <Item title="Add curriculum topic" kind="topic"><Options name="sectionId" label="Section" options={sections.map(row=>[row.id,row.title])}/><Field name="title" label="Title"/><Field name="position" label="Position" type="number"/></Item>
    <Item title="Add published lesson" kind="lesson"><Options name="topicId" label="Topic" options={topics.map(row=>[row.id,row.title])}/><Field name="title" label="Title"/><Field name="position" label="Position" type="number"/><Field name="classCount" label="Class count" type="number"/></Item>
  </div></>;
}
