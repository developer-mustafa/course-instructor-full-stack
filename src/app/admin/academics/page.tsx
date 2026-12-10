import { AcademicEditor } from "@/components/academic-editor";
import { requireActor } from "@/modules/auth/authorize";
export default async function Page({searchParams}:{searchParams:Promise<{message?:string}>}) {
 await requireActor(["ADMIN","SUPER_ADMIN"]);
 return <AcademicEditor message={(await searchParams).message}/>;
}
