import { AnnouncementForm } from "@/components/announcement-form";
import { requireActor } from "@/modules/auth/authorize";
export default async function Page({searchParams}:{searchParams:Promise<{message?:string}>}) { await requireActor(["ADMIN","SUPER_ADMIN"]); return <AnnouncementForm message={(await searchParams).message}/>; }
