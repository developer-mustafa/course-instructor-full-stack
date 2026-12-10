import { verify } from "@/modules/auth/actions";
export const metadata = { title: "Verify your email" };
export default async function Page({ searchParams }: { searchParams: Promise<{status?: string; token?: string}> }) {
  const { status, token } = await searchParams;
  return <section className="wrap section"><div className="panel auth-card"><h1 className="page-title">Verify your email</h1>
  {status === "sent" && <p role="status">If the address is eligible, check your email for a link.</p>}
  {status === "invalid" && <p role="alert">Check your details or request a new link.</p>}
  {status === "unavailable" && <p role="alert">Email delivery is temporarily unavailable. Please try again later.</p>}
  <form action={verify}><input type="hidden" name="token" value={token}/><button className="button primary">Continue</button></form></div></section>;
}
