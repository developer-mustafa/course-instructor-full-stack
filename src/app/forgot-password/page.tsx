import { forgot } from "@/modules/auth/actions";
export const metadata = { title: "Reset your password" };
export default async function Page({ searchParams }: { searchParams: Promise<{status?: string; token?: string}> }) {
  const { status } = await searchParams;
  return <section className="wrap section"><div className="panel auth-card"><h1 className="page-title">Reset your password</h1>
  {status === "sent" && <p role="status">If the address is eligible, check your email for a link.</p>}
  {status === "invalid" && <p role="alert">Check your details or request a new link.</p>}
  {status === "unavailable" && <p role="alert">Email delivery is temporarily unavailable. Please try again later.</p>}
  <form action={forgot}><label>Email<input name="email" type="email" autoComplete="email" required /></label><button className="button primary">Continue</button></form></div></section>;
}
