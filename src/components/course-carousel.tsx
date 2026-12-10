"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, CalendarDays, GraduationCap, NotebookPen } from "lucide-react";
import { Autoplay, EffectCoverflow, Navigation, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/effect-coverflow";
import "swiper/css/navigation";
import "swiper/css/pagination";
import styles from "./courses.module.css";
import type { publicCourses } from "@/modules/courses/catalog";

type Course = Awaited<ReturnType<typeof publicCourses>>[number];
const currency = new Intl.NumberFormat("en-BD", { maximumFractionDigits: 2 });

function CourseVisual({ course }: { course: Course }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className={styles.carouselVisual}>
      {course.coverUrl && !failed ? (
        <Image
          src={course.coverUrl}
          alt={`${course.title} course poster`}
          width={560}
          height={700}
          sizes="(max-width:680px) 82vw, 390px"
          unoptimized
          onError={() => setFailed(true)}
        />
      ) : (
        <div className={styles.carouselFallback}>
          <GraduationCap size={44} aria-hidden="true" />
          <span>{course.title}</span>
        </div>
      )}
    </div>
  );
}

export function CourseCarousel({ courses }: { courses: Course[] }) {
  if (!courses.length) return <p className="muted">There are no published courses to display.</p>;

  return (
    <div className={styles.carouselShell}>
      <Swiper
        modules={[EffectCoverflow, Navigation, Pagination, Autoplay]}
        effect="coverflow"
        centeredSlides
        loop={courses.length > 2}
        grabCursor
        autoplay={{ delay: 4200, disableOnInteraction: false, pauseOnMouseEnter: true }}
        navigation
        pagination={{ clickable: true, dynamicBullets: true }}
        coverflowEffect={{ rotate: 18, stretch: 12, depth: 150, modifier: 1.15, slideShadows: true }}
        breakpoints={{
          0: { slidesPerView: 1, spaceBetween: 10, coverflowEffect: { rotate: 8, stretch: 0, depth: 100, modifier: 1, slideShadows: false } },
          680: { slidesPerView: 1.55, spaceBetween: 20 },
          980: { slidesPerView: 2.25, spaceBetween: 24 },
        }}
        className={styles.courseCarousel}
        aria-label="Published course carousel"
      >
        {courses.map((course) => (
          <SwiperSlide key={course.id} className={styles.carouselSlide}>
            <article className={styles.carouselCard}>
              <CourseVisual course={course}/>
              <div className={styles.carouselContent}>
                <p className={styles.carouselMode}>{course.mode === "HYBRID" ? "Online & in person" : course.mode === "ONLINE" ? "Online" : "In person"}</p>
                <h2>{course.title}</h2>
                <p className={styles.carouselDescription}>{course.description}</p>
                <ul className={styles.carouselFacts}>
                  <li><CalendarDays size={16} aria-hidden="true" /><span>{course.duration}</span></li>
                  <li><NotebookPen size={16} aria-hidden="true" /><span>{course.totalClasses}+ classes</span></li>
                  <li><GraduationCap size={16} aria-hidden="true" /><span>{course.totalMarks} marks</span></li>
                </ul>
                {course.amount !== null && (
                  <p className={styles.carouselFee}><strong>৳{currency.format(course.amount / 100)}</strong><span>total course fee</span></p>
                )}
                <Link href={`/courses/${course.slug}`} className={styles.carouselAction}>View course <ArrowRight size={17} aria-hidden="true" /></Link>
              </div>
            </article>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}
