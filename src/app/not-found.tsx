import Link from "next/link";
export default function NotFound() {
  return <section className="wrap section"><div className="panel narrow"><h1 className="page-title">Page unavailable</h1><div className="actions"><Link className="button primary" href="/courses">Browse courses</Link><Link href="/">Return home</Link></div></div></section>;
}
