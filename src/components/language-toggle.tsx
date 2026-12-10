"use client";

import { useEffect, useRef, useState } from "react";
import { Languages } from "lucide-react";

type Language = "en" | "bn";

const copy: Record<string, string> = {
  "Courses": "কোর্স",
  "Batches": "ব্যাচ",
  "About": "আমাদের সম্পর্কে",
  "Contact": "যোগাযোগ",
  "Sign in": "সাইন ইন",
  "Instructor": "প্রশিক্ষক",
  "Privacy": "গোপনীয়তা",
  "Terms": "শর্তাবলি",
  "English education in Bangladesh": "বাংলাদেশে ইংরেজি শিক্ষা",
  "Learn English with Md. Abdul Mannan.": "মো. আবদুল মান্নানের সঙ্গে ইংরেজি শিখুন।",
  "Prepare for exams and develop your reading, writing, and grammar with structured classes from Global English Point.": "গ্লোবাল ইংলিশ পয়েন্টের পরিকল্পিত ক্লাসে পড়া, লেখা, ব্যাকরণ ও পরীক্ষার প্রস্তুতি নিন।",
  "Explore courses": "কোর্স দেখুন",
  "Apply for admission": "ভর্তির আবেদন",
  "Course catalog": "কোর্স ক্যাটালগ",
  "Find your next English course": "আপনার জন্য উপযুক্ত ইংরেজি কোর্স বেছে নিন",
  "There are no published courses to display.": "এখন কোনো প্রকাশিত কোর্স নেই।",
  "Learning at Global English Point": "গ্লোবাল ইংলিশ পয়েন্টে শিক্ষার ব্যবস্থা",
  "Structured curriculum": "পরিকল্পিত পাঠ্যক্রম",
  "Practise reading, writing, and grammar with guided exercises and exam preparation.": "নির্দেশকৃত অনুশীলন ও পরীক্ষা প্রস্তুতির মাধ্যমে পড়া, লেখা ও ব্যাকরণ চর্চা করুন।",
  "Online and offline batches": "অনলাইন ও অফলাইন ব্যাচ",
  "Choose a class format and batch that fit your schedule.": "আপনার সুবিধামতো ক্লাসের ধরন ও ব্যাচ বেছে নিন।",
  "Schedules and deadlines": "ক্লাস রুটিন ও সময়সূচি",
  "Find your class routine and academic records in your student workspace.": "শিক্ষার্থীর ড্যাশবোর্ড থেকে রুটিন ও একাডেমিক তথ্য দেখুন।",
  "Upcoming batches": "আসন্ন ব্যাচ",
  "Browse batches": "ব্যাচ দেখুন",
  "Contact the institution": "প্রতিষ্ঠানের সাথে যোগাযোগ",
  "Batch dates will appear here when admissions open.": "ভর্তি কার্যক্রম শুরু হলে ব্যাচের তারিখ এখানে দেখা যাবে।",
  "English courses": "ইংরেজি কোর্স",
  "Open batches": "উন্মুক্ত ব্যাচ",
  "Apply": "আবেদন করুন",
  "There are no batches currently accepting applications.": "এখন আবেদন গ্রহণযোগ্য কোনো ব্যাচ নেই।",
  "Starts": "শুরু",
  "Online": "অনলাইন",
  "In person": "অফলাইনে",
  "Online & in person": "অনলাইন ও অফলাইন",
  "View course": "কোর্স দেখুন",
  "classes": "ক্লাস",
  "marks": "নম্বর",
  "total course fee": "মোট কোর্স ফি",
  "/ month": "/ মাস",
  "per installment": "প্রতি কিস্তি",
  "All courses": "সকল কোর্স",
  "Back to course": "কোর্সে ফিরুন",
  "Complete exam preparation": "সম্পূর্ণ পরীক্ষার প্রস্তুতি",
  "Duration": "মেয়াদ",
  "Classes": "ক্লাস",
  "Full marks": "পূর্ণমান",
  "live": "লাইভ",
  "Course at a glance": "কোর্সের সংক্ষিপ্ত তথ্য",
  "Everything you need to prepare confidently": "আত্মবিশ্বাসের সঙ্গে প্রস্তুতির সবকিছু",
  "English 1st & 2nd Paper": "ইংরেজি ১ম ও ২য় পত্র",
  "Reading and writing techniques": "পঠন ও লেখার কৌশল",
  "Grammar solutions": "ব্যাকরণ সমাধান",
  "Theory and exercise sheets": "তত্ত্ব ও অনুশীলন পত্র",
  "Board question practice": "বোর্ড প্রশ্ন অনুশীলন",
  "Exam-oriented suggestions": "পরীক্ষাভিত্তিক সাজেশন",
  "Structured learning": "পরিকল্পিত শিক্ষা",
  "Course curriculum": "কোর্স পাঠ্যক্রম",
  "View every paper, topic and class plan": "প্রতিটি পত্র, বিষয় ও ক্লাস পরিকল্পনা দেখুন",
  "Explore curriculum": "পাঠ্যক্রম দেখুন",
  "Download PDF": "পিডিএফ ডাউনলোড",
  "Course instructor": "কোর্স প্রশিক্ষক",
  "Admission enquiry": "ভর্তি সম্পর্কে জানতে",
  "Follow the complete learning roadmap for every paper and preparation section.": "প্রতিটি পত্র ও প্রস্তুতি বিভাগে সম্পূর্ণ শিক্ষার ধাপ অনুসরণ করুন।",
  "Learning sections": "শিক্ষা বিভাগ",
  "Total live classes": "মোট লাইভ ক্লাস",
  "topics": "বিষয়",
  "Ready to begin?": "শুরু করতে প্রস্তুত?",
  "Apply for the next available batch.": "পরবর্তী উন্মুক্ত ব্যাচে আবেদন করুন।",
  "Educational qualification": "শিক্ষাগত যোগ্যতা",
  "Training and qualifications": "প্রশিক্ষণ ও যোগ্যতা",
  "Teacher training": "শিক্ষক প্রশিক্ষণ",
  "Courses & training": "কোর্স ও প্রশিক্ষণ",
  "Learn with an experienced English instructor": "অভিজ্ঞ ইংরেজি প্রশিক্ষকের সঙ্গে শিখুন",
  "Complete HSC English preparation": "সম্পূর্ণ এইচএসসি ইংরেজি প্রস্তুতি",
  "Both 1st and 2nd Paper · 65+ live classes": "১ম ও ২য় পত্র · ৬৫+ লাইভ ক্লাস",
  "Professional qualification": "পেশাগত যোগ্যতা",
  "Ministry of Education": "শিক্ষা মন্ত্রণালয়",
  "Trainer role": "প্রশিক্ষকের ভূমিকা",
  "English Teacher Trainer": "ইংরেজি শিক্ষক প্রশিক্ষক",
  "Mirsarai, Chattogram": "মিরসরাই, চট্টগ্রাম",
  "Create an account": "অ্যাকাউন্ট তৈরি করুন",
  "Forgot password?": "পাসওয়ার্ড ভুলে গেছেন?",
  "Reset your password": "পাসওয়ার্ড রিসেট করুন",
  "Choose a new password": "নতুন পাসওয়ার্ড বেছে নিন",
  "Verify your email": "ইমেইল যাচাই করুন",
  "Email": "ইমেইল",
  "Password": "পাসওয়ার্ড",
  "Full name": "পূর্ণ নাম",
  "Name": "নাম",
  "Message": "বার্তা",
  "Send message": "বার্তা পাঠান",
  "Continue": "চালিয়ে যান",
  "Admission": "ভর্তি",
  "Sign out": "সাইন আউট",
  "Global English Point": "গ্লোবাল ইংলিশ পয়েন্ট",
};

const textNodes = new WeakMap<Text, string>();

function translatePage(language: Language) {
  document.documentElement.lang = language === "bn" ? "bn" : "en";
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  while (walker.nextNode()) nodes.push(walker.currentNode as Text);

  for (const node of nodes) {
    if (!textNodes.has(node)) textNodes.set(node, node.textContent ?? "");
    const original = textNodes.get(node) ?? node.textContent ?? "";
    const clean = original.replace(/\s+/g, " ").trim();
    if (!clean) continue;
    const translated = copy[clean];
    if (language === "bn" && translated) node.textContent = original.replace(clean, translated);
    else if (language === "en") node.textContent = original;
  }
}

export function LanguageToggle() {
  const [language, setLanguage] = useState<Language>("en");
  const observer = useRef<MutationObserver | null>(null);

  useEffect(() => {
    const saved = window.localStorage.getItem("language");
    const initial: Language = saved === "bn" ? "bn" : "en";
    queueMicrotask(() => setLanguage(initial));
    translatePage(initial);
    observer.current = new MutationObserver(() => {
      observer.current?.disconnect();
      const current: Language = window.localStorage.getItem("language") === "bn" ? "bn" : "en";
      translatePage(current);
      window.requestAnimationFrame(() => {
        observer.current?.observe(document.body, { childList: true, subtree: true, characterData: true });
      });
    });
    observer.current.observe(document.body, { childList: true, subtree: true, characterData: true });
    return () => observer.current?.disconnect();
  }, []);

  function toggleLanguage() {
    const next: Language = language === "en" ? "bn" : "en";
    setLanguage(next);
    window.localStorage.setItem("language", next);
    observer.current?.disconnect();
    translatePage(next);
    window.requestAnimationFrame(() => {
      observer.current?.observe(document.body, { childList: true, subtree: true, characterData: true });
    });
  }

  return (
    <button type="button" className="language-toggle" onClick={toggleLanguage} aria-label={`Switch language to ${language === "en" ? "Bangla" : "English"}`} title={`Switch language to ${language === "en" ? "Bangla" : "English"}`}>
      <Languages size={17} aria-hidden="true" />
      <span>{language === "en" ? "বাং" : "EN"}</span>
    </button>
  );
}
