import Link from "next/link";
import { CalendarDays, Clock3, Tag } from "lucide-react";
import { PublicPage } from "@/components/public";
import { publicBatches } from "@/modules/courses/catalog";
import styles from "./batches.module.css";
export const dynamic = "force-dynamic";
export const metadata = { title: "Batches" };
export default async function Page() {
  const batches = await publicBatches();
  const hsc=batches.filter(batch=>/\bHSC\b/i.test(batch.course));
  const ssc=batches.filter(batch=>/\bSSC\b/i.test(batch.course));
  const groups=[{key:"HSC",title:"HSC শিক্ষার্থীদের জন্য ওপেনিং ব্যাচ",rows:hsc},{key:"SSC",title:"SSC শিক্ষার্থীদের জন্য ওপেনিং ব্যাচ",rows:ssc}];
  const currency=new Intl.NumberFormat("en-BD",{maximumFractionDigits:0});
  return <PublicPage title="Open batches">
    {batches.length ? (
      <div className={styles.batchGroups}>
        {groups.map(group=><section className={styles.batchGroup} key={group.key}>
          <header className={styles.groupHeader}><div><p>Opening batch</p><h2>{group.title}</h2></div><span>{group.rows.length} courses</span></header>
          {group.rows.length ? <div className={styles.batchGrid}>
            {group.rows.map(batch=>{
              const fee=batch.amount===null?null:batch.amount/100;
              const discount=batch.discountAmount===null?null:batch.discountAmount/100;
              const finalFee=fee===null?null:discount===null?fee:fee-discount;
              return <article className={styles.batchCard} key={batch.id}>
                <div className={styles.batchTop}><span className={styles.batchBadge}>{group.key}</span><span className={styles.batchMode}>{batch.mode}</span></div>
                <h3>{batch.course}</h3>
                <div className={styles.batchFacts}>
                  <span><Clock3 size={17} aria-hidden/><b>{batch.duration}</b></span>
                  <span><CalendarDays size={17} aria-hidden/><b>Starts {batch.startsOn}</b></span>
                  {discount!==null&&<span><Tag size={17} aria-hidden/><b>৳{currency.format(discount)} discount · 7 days</b></span>}
                </div>
                {finalFee!==null&&<div className={styles.batchFee}><strong>৳{currency.format(finalFee)}</strong>{discount!==null&&fee!==null&&<del>৳{currency.format(fee)}</del>}<span>course fee</span></div>}
                <Link className={styles.batchAction} href={"/admission?batch="+batch.id}>Join batch</Link>
              </article>;
            })}
          </div>:<p className={styles.empty}>এই ক্যাটাগরির জন্য এখনো কোনো ব্যাচ খোলা নেই।</p>}
        </section>)}
      </div>
    ):<p className={styles.empty}>There are no batches currently accepting applications.</p>}
  </PublicPage>;
}
