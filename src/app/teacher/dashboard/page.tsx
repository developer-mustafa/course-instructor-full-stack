import { requireActor } from "@/modules/auth/authorize";
import { teacherBatches } from "@/modules/classes/dal";
export default async function Page() {
 const actor=await requireActor(["TEACHER"]);
 const batches=await teacherBatches(actor.id);
 return <><h2>Welcome, {actor.name}</h2><div className="grid">{batches.map(batch=><article className="panel" key={batch.id}><h3>{batch.name}</h3><p>{batch.course}</p></article>)}</div>{!batches.length && <p>You have no assigned batches.</p>}</>;
}
