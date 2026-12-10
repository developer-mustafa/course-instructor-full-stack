import { eq } from "drizzle-orm";
import { database } from "@/db";
import { auditLogs,websitePages } from "@/db/schema";

export const defaults={
  home:{title:"Learn English with Md. Abdul Mannan.",body:"Prepare for exams and develop your reading, writing, and grammar with structured classes from Global English Point."},
  about:{title:"About Global English Point",body:"Global English Point provides curriculum-based English education in Bangladesh through online and offline classes."},
  instructors:{title:"Md. Abdul Mannan",body:"Assistant Professor in English\nB.A. (Hons.) & M.A. in English"},
  "instructor-education":{title:"Educational qualification",body:"B.A. (Hons.) and M.A. in English\nLanguage and Literature\nChittagong College"},
  "instructor-training":{title:"Training and qualifications",body:"NTRCA — College Level (2005)\nFLTC — Ministry of Education\nCELT — Ministry of Education"},
  "instructor-experience":{title:"Teacher training",body:"English Teacher Trainer\nMirsarai, Chattogram"},
  contact:{title:"Contact the institution",body:"Send the institution a question about courses or admissions."},
  "privacy-policy":{title:"Privacy policy",body:"We use your account, admission, payment and academic information to administer your education. Access to your academic and payment records is restricted to authorized users. Contact the institution to ask about your information."},
  "terms-and-conditions":{title:"Terms and conditions",body:"Admission depends on batch availability and institutional approval. Review the course details and confirm class arrangements and fees with the institution before submitting a payment."},
  footer:{title:"Global English Point",body:"English education with Md. Abdul Mannan"},
} as const;
export type WebsitePage=keyof typeof defaults;
export async function websiteContent(slug:WebsitePage) {
  const fallback={...defaults[slug],description:null as string|null};
  if(!process.env.DATABASE_URL) return fallback;
  return await database().query.websitePages.findFirst({where:eq(websitePages.slug,slug)}) ?? fallback;
}
export async function saveWebsiteContent(actorId:string,content:Pick<typeof websitePages.$inferInsert,"slug"|"title"|"body"|"description">) {
  const {slug,...fields}=content;
  return database().transaction(async tx=>{
    const [page]=await tx.insert(websitePages).values(content)
      .onConflictDoUpdate({target:websitePages.slug,set:fields}).returning({id:websitePages.id});
    await tx.insert(auditLogs).values({actorId,operation:"website.update",entity:"website_page",entityId:page.id,details:{slug}});
  });
}
