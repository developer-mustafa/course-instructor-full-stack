import Link from "next/link";
import { LoginForm } from "@/components/login-form";
export const metadata = { title: "Sign in" };
export default async function Page({searchParams}:{searchParams:Promise<{status?:string}>}) {
 const {status}=await searchParams;
 return <section className="wrap section"><div className="panel auth-card"><h1 className="page-title">Sign in</h1>{status === "verified" && <p role="status">Your email is verified.</p>}{status === "reset" && <p role="status">Your password has been updated.</p>}<LoginForm/><div className="actions"><Link href="/register">Create an account</Link><Link href="/forgot-password">Forgot password?</Link></div></div></section>;
}
