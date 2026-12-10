import { PaymentReview } from "@/components/payments-review";
import { requireActor } from "@/modules/auth/authorize";
export default async function Page(props:Parameters<typeof PaymentReview>[0]) { await requireActor(["STAFF"]); return <PaymentReview {...props}/>; }
