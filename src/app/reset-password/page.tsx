import { reset } from "@/modules/auth/actions";
export const metadata = { title: "Choose a new password" };
export default async function Page({ searchParams }: { searchParams: Promise<{status?: string; token?: string}> }) {
  const { status, token } = await searchParams;
  return <section className="wrap section"><div className="panel auth-card"><h1 className="page-title">Choose a new password</h1>
  {status === "sent" && <p role="status">If the address is eligible, check your email for a link.</p>}
  {status === "invalid" && <p role="alert">Check your details or request a new link.</p>}
  {status === "unavailable" && <p role="alert">Email delivery is temporarily unavailable. Please try again later.</p>}
  <form action={reset}><input type="hidden" name="token" value={token}/><label>New password<input name="password" type="password" minLength={12} maxLength={128} autoComplete="new-password" required /></label><button className="button primary">Continue</button></form></div></section>;
}
