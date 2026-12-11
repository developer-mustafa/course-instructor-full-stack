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
  const categoryOrder = [
    "hsc",
    "ssc",
    "kids-english",
    "professional-english",
  ];
  const categoryMap = new Map<string, { name: string; slug: string; courses: Course[] }>();
  for (const course of courses) {
    const upperTitle = course.title.toUpperCase();
    const key = /\bHSC\b/i.test(course.title)
      ? "hsc"
      : /\bSSC\b/i.test(course.title)
        ? "ssc"
        : upperTitle.includes("KIDS") || upperTitle.includes("PHONETICS")
          ? "kids-english"
          : course.categorySlug || "other";
    const name = key === "hsc"
      ? "HSC শিক্ষার্থীদের কোর্স"
      : key === "ssc"
        ? "SSC শিক্ষার্থীদের কোর্স"
        : course.category;
    const category = categoryMap.get(key);
    if (category) category.courses.push(course);
    else categoryMap.set(key, { name, slug: key, courses: [course] });
  }
  const categories = [...categoryMap.values()].sort((a, b) => {
    const ai = categoryOrder.indexOf(a.slug);
    const bi = categoryOrder.indexOf(b.slug);
    return (ai === -1 ? categoryOrder.length : ai) - (bi === -1 ? categoryOrder.length : bi);
  });
  const fallbackCategory = categories[0]?.slug;
  const [activeCategory, setActiveCategory] = useState(fallbackCategory);
  const visibleCourses = categories.find((category) => category.slug === activeCategory)?.courses ?? categories[0]?.courses ?? [];
  if (!courses.length) return <p className="muted">There are no published courses to display.</p>;

  const professionalView = activeCategory === "professional-english";
  const carouselBreakpoints = professionalView
    ? {
        0: { slidesPerView: 1, spaceBetween: 10, coverflowEffect: { rotate: 6, stretch: 0, depth: 90, modifier: 1, slideShadows: false } },
        680: { slidesPerView: 1.55, spaceBetween: 20 },
        980: { slidesPerView: 2, spaceBetween: 24 },
        1280: { slidesPerView: 2, spaceBetween: 28, coverflowEffect: { rotate: 8, stretch: 8, depth: 110, modifier: 1.05, slideShadows: true } },
      }
    : {
        0: { slidesPerView: 1, spaceBetween: 10, coverflowEffect: { rotate: 8, stretch: 0, depth: 100, modifier: 1, slideShadows: false } },
        680: { slidesPerView: 1.55, spaceBetween: 20, coverflowEffect: { rotate: 12, stretch: 8, depth: 120, modifier: 1.1, slideShadows: false } },
        980: { slidesPerView: 2, spaceBetween: 24, coverflowEffect: { rotate: 16, stretch: 10, depth: 140, modifier: 1.12, slideShadows: true } },
        1280: { slidesPerView: 3, spaceBetween: 24, coverflowEffect: { rotate: 12, stretch: 8, depth: 120, modifier: 1.05, slideShadows: true } },
      };

  return (
    <>
      <div className={styles.categoryTabs} role="tablist" aria-label="Course categories">
        {categories.map((category) => (
          <button
            key={category.slug}
            type="button"
            role="tab"
            aria-selected={category.slug === activeCategory}
            className={category.slug === activeCategory ? styles.categoryTabActive : styles.categoryTab}
            onClick={() => setActiveCategory(category.slug)}
          >
            {category.name}
            <span>{category.courses.length}</span>
          </button>
        ))}
      </div>
      <div className={styles.carouselShell}>
        <Swiper
          modules={[EffectCoverflow, Navigation, Pagination, Autoplay]}
          effect="coverflow"
          centeredSlides
          loop={visibleCourses.length > 2}
          grabCursor
          autoplay={{ delay: 4200, disableOnInteraction: false, pauseOnMouseEnter: true }}
          navigation
          pagination={{ clickable: true, dynamicBullets: true }}
          coverflowEffect={{ rotate: 18, stretch: 12, depth: 150, modifier: 1.15, slideShadows: true }}
          breakpoints={carouselBreakpoints}
          className={styles.courseCarousel}
          aria-label="Published course carousel"
        >
          {visibleCourses.map((course) => (
            <SwiperSlide key={course.id} className={styles.carouselSlide}>
              <article className={`${styles.carouselCard}${professionalView ? ` ${styles.professionalCard}` : ""}`}>
                <CourseVisual course={course}/>
                <div className={styles.carouselContent}>
                  <p className={styles.carouselMode}>{course.mode === "HYBRID" ? "Online & in person" : course.mode === "ONLINE" ? "Online" : "In person"}</p>
                  <h2>{course.title}</h2>
                  <ul className={styles.carouselFacts}>
                    <li><CalendarDays size={16} aria-hidden="true" /><span>{course.duration}</span></li>
                    <li><NotebookPen size={16} aria-hidden="true" /><span>{course.totalClasses}+ classes</span></li>
                    <li><GraduationCap size={16} aria-hidden="true" /><span>{course.totalMarks} marks</span></li>
                  </ul>
                  {course.amount !== null && (
                    <p className={styles.carouselFee}>
                      {course.discountAmount ? (
                        <>
                          <strong>৳{currency.format((course.amount - course.discountAmount) / 100)}</strong>
                          <del>৳{currency.format(course.amount / 100)}</del>
                        </>
                      ) : (
                        <strong>৳{currency.format(course.amount / 100)}</strong>
                      )}
                      <span>total course fee</span>
                    </p>
                  )}
                  {course.discountAmount && course.offerExpiresAt && (
                    <p className={styles.offerText}>Offer ends {new Intl.DateTimeFormat("en-BD", { timeZone: "Asia/Dhaka", day: "numeric", month: "short" }).format(course.offerExpiresAt)}</p>
                  )}
                  <div className={styles.carouselActions}>
                    <Link href={`/courses/${course.slug}`} className={styles.carouselAction}>View course <ArrowRight size={17} aria-hidden="true" /></Link>
                    {course.whatsappUrl && (
                      <a href={course.whatsappUrl} target="_blank" rel="noopener noreferrer" className={styles.whatsappAction}>Join / offer <span aria-hidden="true">WhatsApp</span></a>
                    )}
                  </div>
                </div>
              </article>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </>
  );
}
