import type { Metadata } from "next";
import Link from "next/link";
import Script from "next/script";
import { Hind_Siliguri } from "next/font/google";
import { BookOpen, ArrowUpRight } from "lucide-react";
import "./globals.css";
import { websiteContent } from "@/modules/communication/cms";
import { ThemeToggle } from "@/components/theme-toggle";
import { LanguageToggle } from "@/components/language-toggle";

const hindSiliguri = Hind_Siliguri({
  subsets: ["latin", "bengali"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: { default: "Global English Point", template: "%s | Global English Point" },
  description: "Curriculum-led English education with Md. Abdul Mannan in Bangladesh.",
};

export default async function Layout({children}: {children: React.ReactNode}) {
  const footer=await websiteContent("footer");
  return <html lang="en" suppressHydrationWarning className={hindSiliguri.className}><head>
    <Script src="/theme-init.js" strategy="beforeInteractive"/>
  </head><body suppressHydrationWarning>
    <a className="skip" href="#main">Skip to content</a>
    <header className="site-header"><div className="wrap top">
      <Link href="/" className="brand"><span className="brand-icon"><BookOpen size={22}/></span><span>GLOBAL ENGLISH <b>POINT</b></span></Link>
      <nav aria-label="Main"><Link href="/">Home</Link><Link href="/courses">Courses</Link><Link href="/batches">Batches</Link><Link href="/about">About</Link><Link href="/contact">Contact</Link><Link href="/bn" lang="bn">বাংলা</Link></nav>
      <div className="header-actions"><LanguageToggle/><ThemeToggle/><Link href="/login" className="button outline">Sign in <ArrowUpRight size={16}/></Link></div>
    </div></header>
    <main id="main">{children}</main>
    <footer><div className="wrap footer"><div><strong>{footer.title}</strong><p>{footer.body}</p></div><nav aria-label="Footer"><Link href="/instructors">Instructor</Link><Link href="/privacy-policy">Privacy</Link><Link href="/terms-and-conditions">Terms</Link></nav></div></footer>
  </body></html>;
}
