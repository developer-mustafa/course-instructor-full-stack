import { PaymentReview } from "@/components/payments-review";
import { requireActor } from "@/modules/auth/authorize";
export default async function Page(props:Parameters<typeof PaymentReview>[0]) { await requireActor(["ADMIN","SUPER_ADMIN"]); return <PaymentReview {...props}/>; }
