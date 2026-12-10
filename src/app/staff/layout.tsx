import { staffGrants } from "@/modules/auth/permissions";
import { Workspace } from "@/components/workspace";
import { requireActor } from "@/modules/auth/authorize";
export const dynamic = "force-dynamic";
export const metadata={robots:{index:false,follow:false}};
export default async function Layout({children}:{children:React.ReactNode}) { await requireActor(["STAFF"]); const grants=await staffGrants(); return <Workspace title="Staff workspace" links={{...(grants.has("admissions.review")?{"Admissions":"/staff/enrollments"}:{}),...(grants.has("payments.review")?{"Payments":"/staff/payments"}:{}),"Overview":"/staff/dashboard"}}>{children}</Workspace>; }
