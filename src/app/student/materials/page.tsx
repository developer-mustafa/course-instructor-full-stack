import { requireActor } from "@/modules/auth/authorize";
import { studentMaterials } from "@/modules/materials/dal";
export default async function Page() {
  const actor=await requireActor(["STUDENT"]);
  const materials=await studentMaterials(actor.id);
  return <><h2>Study materials</h2><div className="grid">{materials.map(row=><article className="panel" key={row.id}><h3>{row.title}</h3><a href={"/student/materials/" + row.id} download>Download {row.filename}</a></article>)}</div>{!materials.length && <p>No materials are available for your batches.</p>}</>;
}
