import { Workspace } from "@/components/workspace";
import { requireActor } from "@/modules/auth/authorize";
export const dynamic = "force-dynamic";
export const metadata={robots:{index:false,follow:false}};
export default async function Layout({children}:{children:React.ReactNode}) { await requireActor(["STUDENT"]); return <Workspace title="Student workspace" links={{"Notifications":"/student/notifications","Materials":"/student/materials","Academics":"/student/academics","Overview":"/student/dashboard","Admission":"/student/admission","Classes and groups":"/student/classes","Payments":"/student/payments"}}>{children}</Workspace>; }
