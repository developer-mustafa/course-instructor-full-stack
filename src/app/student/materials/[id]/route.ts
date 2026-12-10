import { z } from "zod";
import { requireActor } from "@/modules/auth/authorize";
import { allowedDocument } from "@/modules/materials/dal";
import { downloadDocument } from "@/modules/materials/storage";

export async function GET(_:Request,{params}:{params:Promise<{id:string}>}) {
  const actor=await requireActor(["STUDENT"]);
  const id=z.uuid().safeParse((await params).id);
  const headers={"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"};
  const document=id.success?await allowedDocument(actor.id,id.data):undefined;
  if(!document) return new Response("Not found",{status:404,headers});
  try {
    const stream=await downloadDocument(document.key);
    if(!stream) return new Response("File unavailable",{status:502,headers});
    return new Response(stream,{headers:{...headers,"Content-Type":"application/octet-stream",
      "Content-Disposition":"attachment; filename*=UTF-8''"+encodeURIComponent(document.filename)}});
  } catch { return new Response("File unavailable",{status:502,headers}); }
}
