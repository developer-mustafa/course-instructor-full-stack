import { Workspace } from "@/components/workspace";
import { requireActor } from "@/modules/auth/authorize";
export const dynamic = "force-dynamic";
export const metadata={robots:{index:false,follow:false}};
export default async function Layout({children}:{children:React.ReactNode}) { await requireActor(["TEACHER"]); return <Workspace title="Teacher workspace" links={{"Announcements":"/teacher/announcements","Materials":"/teacher/materials","Academics":"/teacher/academics","Overview":"/teacher/dashboard","Classes":"/teacher/classes"}}>{children}</Workspace>; }
