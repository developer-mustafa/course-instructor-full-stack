import { MaterialEditor } from "@/components/material-editor";
import { requireActor } from "@/modules/auth/authorize";
export default async function Page({searchParams}:{searchParams:Promise<{message?:string}>}) {
  const actor=await requireActor(["TEACHER"]);
  return <MaterialEditor teacherId={actor.id} message={(await searchParams).message}/>;
}
