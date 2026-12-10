import { MaterialEditor } from "@/components/material-editor";
import { requireActor } from "@/modules/auth/authorize";
export default async function Page({searchParams}:{searchParams:Promise<{message?:string}>}) {
  await requireActor(["ADMIN","SUPER_ADMIN"]);
  return <MaterialEditor message={(await searchParams).message}/>;
}
