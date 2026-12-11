"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { BarChart3, BookOpen, CalendarDays, ClipboardCheck, CreditCard, FileText, GraduationCap, LayoutDashboard, Megaphone, Package, ReceiptText, Settings, ShieldCheck, UserRound, Users } from "lucide-react";
import { SignOut } from "./sign-out";

const linkIcons: Record<string, typeof LayoutDashboard> = {
  "Announcements": Megaphone,
  "Ledger": ReceiptText,
  "Accounts": Users,
  "Website": FileText,
  "Permissions": ShieldCheck,
  "Audit": ClipboardCheck,
  "Reports": BarChart3,
  "Materials": Package,
  "Academics": GraduationCap,
  "Overview": LayoutDashboard,
  "Courses and batches": BookOpen,
  "Admissions": UserRound,
  "Payments": CreditCard,
  "Classes": CalendarDays,
};

export function Workspace({title,links,children}:{title:string;links:Record<string,string>;children:ReactNode}) {
  const pathname=usePathname();
  const [menuOpen,setMenuOpen]=useState(false);
  return <section className="wrap section workspace">
    <div className="workspace-header">
      <div className="workspaceTitle"><button type="button" className="workspaceMenu" aria-label="Toggle dashboard menu" aria-expanded={menuOpen} onClick={()=>setMenuOpen(open=>!open)}><Settings size={18}/></button><h1 className="page-title">{title}</h1></div>
      <SignOut/>
    </div>
    <div className={`workspace-grid${menuOpen?" workspaceMenuOpen":""}`}>
      <aside className="panel workspaceSidebar">
        <nav aria-label="Workspace">
          {Object.entries(links).map(([label,href])=>{
            const Icon=linkIcons[label]??LayoutDashboard;
            const active=pathname===href||pathname.startsWith(href+"/");
            return <Link key={href} href={href} className={active?"workspaceLinkActive":undefined} aria-current={active?"page":undefined} onClick={()=>setMenuOpen(false)}><Icon size={18} aria-hidden/><span>{label}</span></Link>;
          })}
        </nav>
      </aside>
      <div className="workspace-body">{children}</div>
    </div>
  </section>;
}
export function Message({message}:{message?:string}) {
  return message ? <p className="panel" role="status">{message}</p> : null;
}
