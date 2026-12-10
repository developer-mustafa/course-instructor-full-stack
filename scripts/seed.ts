import { eq } from "drizzle-orm";
import { database } from "../src/db";
import { courseCategories, courses, coursePricing, courseFeatures, curriculumSections, curriculumTopics, lessons } from "../src/db/schema";

const curriculum = [
  { paper:"English 1st Paper", segment:"Reading", marks:60, lessons:[
    ["First passage — A and B questions",10], ["Second passage — flow chart",0],
    ["Third passage — summary",0], ["Flow chart and summary practice",2], ["With clues, without clues, and rearranging",9],
  ] },
  { paper:"English 1st Paper", segment:"Writing", topic:"Writing · 9+ classes", marks:40, lessons:[
    ["Paragraph writing",0],["Completing a story",0],["Email and informal letter",0],["Graph and pie chart",0],["Poem and theme writing",0],
  ] },
  { paper:"English 2nd Paper", segment:"Grammar", marks:60, lessons:[
    ["Articles",2],["Prepositions",2],["Special phrases and words",2],["Completing sentences",3],
    ["Right form of verbs",3],["Transformation of sentences",5],["Narration and direct/indirect speech",4],
    ["Pronoun references",3],["Modifiers",4],["Sentence connectors",4],["Synonyms and antonyms",2],["Punctuation marks",2],
  ] },
  { paper:"English 2nd Paper", segment:"Writing", topic:"Writing · 3+ classes", marks:40, lessons:[
    ["Formal application",0],["Report writing",0],["Paragraph writing",0],["Composition",0],
  ] },
] satisfies {paper:string; segment:string; topic?:string; marks:number; lessons:[string,number][]}[];

async function seed() {
  if(process.env.NODE_ENV==="production" || process.env.ALLOW_DEVELOPMENT_SEED!=="yes") throw new Error("Use ALLOW_DEVELOPMENT_SEED=yes on an isolated development database.");
  await database().transaction(async tx=>{
    await tx.insert(courseCategories).values([
      {name:"HSC English",slug:"hsc-english"},{name:"Spoken English",slug:"spoken-english"},
      {name:"Grammar Solution",slug:"grammar-solution"},{name:"English Language Teaching (ELT)",slug:"elt"},
      {name:"Academic English",slug:"academic-english"},{name:"Professional English",slug:"professional-english"},
    ]).onConflictDoNothing();
    const category=await tx.query.courseCategories.findFirst({where:eq(courseCategories.slug,"hsc-english")});
    if(!category) throw new Error("HSC category not found");
    const [course]=await tx.insert(courses).values({
      categoryId:category.id,title:"HSC English Crush Course 2026",slug:"hsc-english-crush-course-2026",
      description:"Prepare for both HSC English papers with 30+ first-paper classes in reading and writing and 35+ second-paper classes in grammar and writing. Practise with theory and exercise sheets in each class, board questions, and exam-oriented suggestions.",
      coverUrl:"/media/hsc-english-2026.webp",
      duration:"4 months",totalMarks:200,totalClasses:65,mode:"HYBRID",status:"PUBLISHED",capacity:100,
    }).onConflictDoNothing({target:courses.slug}).returning({id:courses.id});
    if(!course) return;
    await tx.insert(coursePricing).values({courseId:course.id,amount:600000,installmentAmount:150000});
    await tx.insert(courseFeatures).values(["Reading and writing techniques","Grammar solutions","Theory sheets","Exercise sheets","Board question practice","Exam-oriented suggestions","Basic to advanced learning"].map(title=>({title,courseId:course.id})));
    for (const [position, group] of curriculum.entries()) {
      const [section]=await tx.insert(curriculumSections).values({courseId:course.id,title:group.paper+" · "+group.segment,marks:group.marks,position:position+1}).returning({id:curriculumSections.id});
      const [topic]=await tx.insert(curriculumTopics).values({sectionId:section.id,title:group.topic ?? group.segment,position:1}).returning({id:curriculumTopics.id});
      await tx.insert(lessons).values(group.lessons.map(([title,classCount],index)=>({topicId:topic.id,title,classCount,position:index+1,published:true})));
    }
  });
}

seed().then(()=>{console.log("Development catalog ready");},error=>{console.error(error);process.exitCode=1;});
