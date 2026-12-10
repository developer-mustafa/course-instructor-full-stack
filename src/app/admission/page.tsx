import Link from "next/link";
import { PublicPage } from "@/components/public";
export const metadata = { title: "Admission" };
export default async function Page({searchParams}:{searchParams:Promise<{batch?:string}>}) {
 const {batch}=await searchParams;
 return <PublicPage title="Admission"><div className="panel narrow"><p>Choose an online or offline batch, submit an application, and provide your payment reference from your student workspace. The institution reviews applications before activating student access.</p><div className="actions"><Link className="button primary" href={"/student/admission" + (batch ? "?batch=" + encodeURIComponent(batch) : "")}>Apply in student workspace</Link><Link href="/register">Create an account</Link></div></div></PublicPage>;
}
