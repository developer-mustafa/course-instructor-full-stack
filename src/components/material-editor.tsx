import { Message } from "@/components/workspace";
import { teacherBatches } from "@/modules/classes/dal";
import { materialAction } from "@/modules/materials/actions";
export async function MaterialEditor({teacherId,message}:{teacherId?:string;message?:string}) {
  const batches=await teacherBatches(teacherId);
  return <><h2>Publish study material</h2><Message message={message}/>{batches.length?<div className="panel"><form action={materialAction}>
    <label>Batch<select name="batchId" required>{batches.map(batch=><option value={batch.id} key={batch.id}>{batch.name}</option>)}</select></label>
    <label>Title<input name="title" required maxLength={150}/></label><label>PDF, DOCX, or PPTX (up to 4 MB)<input type="file" name="file" accept=".pdf,.docx,.pptx" required/></label>
    <button className="button primary">Publish material</button>
  </form></div>:<p>No batches are available.</p>}</>;
}
