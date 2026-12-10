import Link from "next/link";
import { PublicPage } from "@/components/public";
import { publicBatches } from "@/modules/courses/catalog";
export const dynamic = "force-dynamic";
export const metadata = { title: "Batches" };
export default async function Page() {
  const batches = await publicBatches();
  return <PublicPage title="Open batches">{batches.length ? <div className="grid">{batches.map(batch => <article className="panel" key={batch.id}><h3>{batch.name}</h3><p>{batch.course}</p><p>{batch.mode} · Starts {batch.startsOn}</p>{batch.location && <p>{batch.location}</p>}<Link href={"/admission?batch=" + batch.id}>Apply</Link></article>)}</div> : <p>There are no batches currently accepting applications.</p>}</PublicPage>;
}
