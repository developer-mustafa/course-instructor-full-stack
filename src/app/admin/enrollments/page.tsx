import { AdmissionReview } from "@/components/enrollments-review";
import { requireActor } from "@/modules/auth/authorize";
export default async function Page(props:Parameters<typeof AdmissionReview>[0]) { await requireActor(["ADMIN","SUPER_ADMIN"]); return <AdmissionReview {...props}/>; }
