import { AnnouncementForm } from "@/components/announcement-form";
import { requireActor } from "@/modules/auth/authorize";
export default async function Page({searchParams}:{searchParams:Promise<{message?:string}>}) { const actor=await requireActor(["TEACHER"]); return <AnnouncementForm teacherId={actor.id} message={(await searchParams).message}/>; }
