import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import styles from "./instructor.module.css";

type InstructorTeaserProps = {
  name: string;
  role: string;
  linkLabel: string;
};

export function InstructorTeaser({ name, role, linkLabel }: InstructorTeaserProps) {
  return (
    <aside className={styles.teaser}>
      <Image
        src="/media/mannan-portrait.webp"
        alt=""
        width={480}
        height={480}
        sizes="(max-width: 760px) 85vw, 330px"
        className={styles.portrait}
      />
      <div className={styles.teaserCaption}>
        <h2>{name}</h2>
        <p>{role}</p>
        <Link href="/instructors" className={styles.profileLink}>
          {linkLabel} <ArrowUpRight size={17} aria-hidden="true" />
        </Link>
      </div>
    </aside>
  );
}
