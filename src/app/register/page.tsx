import { register } from "@/modules/auth/actions";
export const metadata = { title: "Create a student account" };
export default async function Page({ searchParams }: { searchParams: Promise<{status?: string; token?: string}> }) {
  const { status } = await searchParams;
  return <section className="wrap section"><div className="panel auth-card"><h1 className="page-title">Create a student account</h1>
  {status === "sent" && <p role="status">If the address is eligible, check your email for a link.</p>}
  {status === "invalid" && <p role="alert">Check your details or request a new link.</p>}
  {status === "unavailable" && <p role="alert">Email delivery is temporarily unavailable. Please try again later.</p>}
  <form action={register}><label>Full name<input name="name" autoComplete="name" maxLength={100} required /></label><label>Email<input name="email" type="email" autoComplete="email" required /></label><label>Password<input name="password" type="password" minLength={12} maxLength={128} autoComplete="new-password" required /></label><button className="button primary">Continue</button></form></div></section>;
}
