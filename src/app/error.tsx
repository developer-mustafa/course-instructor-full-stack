"use client";

import Link from "next/link";
export default function ErrorPage({reset}:{reset:()=>void}) {
  return <section className="wrap section"><div className="panel narrow"><h1 className="page-title">We couldn’t load this page</h1><p>Try again in a moment.</p><div className="actions"><button className="button primary" onClick={reset}>Try again</button><Link href="/">Return home</Link></div></div></section>;
}
