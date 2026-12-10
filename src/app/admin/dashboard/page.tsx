import Link from "next/link";
import { ArrowRight, BookOpen, CalendarDays, CircleDollarSign, GraduationCap, Megaphone, ReceiptText, ShieldCheck, Users, WalletCards } from "lucide-react";
import { requireActor } from "@/modules/auth/authorize";
import { adminOverview } from "@/modules/reports/overview";
import { enrollmentRows,paymentRows } from "@/modules/enrollment/dal";
import { taka } from "@/modules/courses/catalog";
import styles from "@/components/admin-dashboard.module.css";

export default async function Page() {
  const actor=await requireActor(["ADMIN","SUPER_ADMIN"]);
  const [{monthlyRevenue,...stats},applications,payments]=await Promise.all([adminOverview(),enrollmentRows(),paymentRows()]);
  const metricCards=[
    {label:"Total students",value:stats["Total students"],icon:Users,badge:"People"},
    {label:"Active students",value:stats["Active students"],icon:GraduationCap,badge:"Learning"},
    {label:"Active batches",value:stats["Active batches"],icon:CalendarDays,badge:"Current"},
    {label:"Pending admissions",value:stats["Pending admissions"],icon:ShieldCheck,badge:"Review"},
    {label:"Pending payments",value:stats["Pending payments"],icon:WalletCards,badge:"Finance"},
    {label:"Upcoming classes",value:stats["Upcoming classes"],icon:BookOpen,badge:"Schedule"},
    {label:"Published courses",value:stats["Courses"],icon:GraduationCap,badge:"Catalog"},
    {label:"Verified revenue",value:taka(monthlyRevenue),icon:CircleDollarSign,badge:"This month"},
  ];
  const quickLinks=[
    {label:"Review admissions",href:"/admin/enrollments",icon:GraduationCap},
    {label:"Review payments",href:"/admin/payments",icon:ReceiptText},
    {label:"Manage courses",href:"/admin/catalog",icon:BookOpen},
    {label:"Manage classes",href:"/admin/classes",icon:CalendarDays},
    {label:"Post announcement",href:"/admin/announcements",icon:Megaphone},
    ...(actor.role==="SUPER_ADMIN"?[
      {label:"Manage accounts",href:"/admin/users",icon:Users},
      {label:"Open audit history",href:"/admin/audit",icon:ShieldCheck},
    ]:[]),
  ];
  const initials=(name:string)=>name.split(/\s+/).slice(0,2).map(part=>part[0]?.toUpperCase()).join("");
  const date=new Intl.DateTimeFormat("en-BD",{weekday:"long",day:"numeric",month:"long",year:"numeric",timeZone:"Asia/Dhaka"}).format(new Date());
  return <div className={styles.dashboard}>
    <header className={styles.dashboardHeader}><div><p>Institution control center</p><h2>Administration overview</h2></div><span className={styles.headerDate}>{date}</span></header>
    <section className={styles.metrics} aria-label="Key institution metrics">
      {metricCards.map(({label,value,icon:Icon,badge})=><article className={styles.metric} key={label}><div className={styles.metricTop}><span className={styles.metricIcon}><Icon aria-hidden size={19}/></span><span className={styles.metricBadge}>{badge}</span></div><strong>{value}</strong><p>{label}</p></article>)}
    </section>
    <div className={styles.mainGrid}>
      <section className={styles.activityCard}>
        <header className={styles.cardHeader}><h3>Recent activity</h3><Link href="/admin/reports">View reports</Link></header>
        <div className={styles.activityGrid}>
          <div className={styles.activityColumn}><h4>Latest admissions</h4>{applications.slice(0,5).map(row=><article className={styles.activityRow} key={row.id}><span className={styles.activityAvatar}>{initials(row.student)}</span><div><strong>{row.student}</strong><span>{row.course}</span></div><b className={`${styles.status} ${row.status==="ACTIVE"?styles.statusActive:""}`}>{row.status}</b></article>)}{!applications.length&&<p className={styles.empty}>No applications yet.</p>}</div>
          <div className={styles.activityColumn}><h4>Latest payments</h4>{payments.slice(0,5).map(row=><article className={styles.activityRow} key={row.id}><span className={styles.activityAvatar}><ReceiptText aria-hidden size={16}/></span><div><strong>{row.student}</strong><span>{taka(row.amount)} · {row.method}</span></div><b className={`${styles.status} ${row.status==="VERIFIED"?styles.statusVerified:""}`}>{row.status}</b></article>)}{!payments.length&&<p className={styles.empty}>No payments yet.</p>}</div>
        </div>
      </section>
      <aside className={styles.quickCard}>
        <header className={styles.cardHeader}><h3>Quick actions</h3></header>
        <nav className={styles.quickList} aria-label="Admin quick actions">{quickLinks.map(({label,href,icon:Icon})=><Link className={styles.quickLink} href={href} key={href}><Icon aria-hidden size={18}/><span>{label}</span><ArrowRight aria-hidden size={16}/></Link>)}</nav>
      </aside>
    </div>
    <div className={styles.bottomGrid}>
      <section className={styles.tableCard}><header className={styles.cardHeader}><h3>Student distribution</h3><Link href="/admin/users">Manage accounts</Link></header><div className={styles.summaryList}><div className={styles.summaryItem}><span>Online students</span><strong>{stats["Online students"]}</strong></div><div className={styles.summaryItem}><span>Offline students</span><strong>{stats["Offline students"]}</strong></div><div className={styles.summaryItem}><span>Active batches</span><strong>{stats["Active batches"]}</strong></div><div className={styles.summaryItem}><span>Total courses</span><strong>{stats["Courses"]}</strong></div></div></section>
      <section className={styles.tableCard}><header className={styles.cardHeader}><h3>Operational queue</h3><Link href="/admin/ledger">Open ledger</Link></header><div className={styles.summaryList}><div className={styles.summaryItem}><span>Admission reviews</span><strong>{stats["Pending admissions"]}</strong></div><div className={styles.summaryItem}><span>Payment reviews</span><strong>{stats["Pending payments"]}</strong></div><div className={styles.summaryItem}><span>Upcoming classes</span><strong>{stats["Upcoming classes"]}</strong></div><div className={styles.summaryItem}><span>Revenue this month</span><strong>{taka(monthlyRevenue)}</strong></div></div></section>
    </div>
  </div>;
}
