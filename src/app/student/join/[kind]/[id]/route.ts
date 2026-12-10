import { z } from "zod";
import { requireActor } from "@/modules/auth/authorize";
import { permittedLink } from "@/modules/classes/dal";

export async function GET(_:Request,{params}:{params:Promise<{kind:string;id:string}>}) {
  const actor=await requireActor(["STUDENT"]);
  const route=z.object({kind:z.enum(["class","group"]),id:z.uuid()}).safeParse(await params);
  const headers={"Cache-Control":"private, no-store","Referrer-Policy":"no-referrer"};
  if (!route.success) return new Response("Not found",{status:404,headers});
  const location=await permittedLink(actor.id,route.data.kind,route.data.id);
  if (!location) return new Response("Not found",{status:404,headers});
  return new Response(null,{status:303,headers:{...headers,location}});
}
