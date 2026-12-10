import { z } from "zod";
import { allowedSubmissionDocument } from "@/modules/academic/dal";
import { requireActor } from "@/modules/auth/authorize";
import { downloadDocument } from "@/modules/materials/storage";

export async function GET(_:Request,{params}:{params:Promise<{id:string}>}) {
  const actor=await requireActor(["STUDENT","TEACHER","ADMIN","SUPER_ADMIN"]);
  const id=z.uuid().safeParse((await params).id);
  const key=id.success?await allowedSubmissionDocument(actor,id.data):null;
  const headers={"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"};
  if(!key) return new Response("Not found",{status:404,headers});
  try {
    const stream=await downloadDocument(key);
    if(!stream) return new Response("File unavailable",{status:502,headers});
    const extension=key.split(".").at(-1);
    const filename=["pdf","docx","pptx"].includes(extension??"")?"submission."+extension:"submission";
    return new Response(stream,{headers:{...headers,"Content-Type":"application/octet-stream","Content-Disposition":'attachment; filename="'+filename+'"'}});
  } catch { return new Response("File unavailable",{status:502,headers}); }
}
