import { AcademicEditor } from "@/components/academic-editor";
import { requireActor } from "@/modules/auth/authorize";
export default async function Page({searchParams}:{searchParams:Promise<{message?:string}>}) {
 const user=await requireActor(["TEACHER"]);
 return <AcademicEditor teacherId={user.id} message={(await searchParams).message}/>;
}
