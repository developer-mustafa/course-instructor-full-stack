import { relations } from "drizzle-orm";
import { assignments,batches,batchTeachers,classSessions,courses,curriculumSections,curriculumTopics,enrollments,examResults,exams,lessons,meetingLinks,payments,studyMaterials,submissions,userRoles,users,whatsappGroups } from "./schema";

export const courseRelations=relations(courses,({many})=>({sections:many(curriculumSections),batches:many(batches),enrollments:many(enrollments)}));
export const sectionRelations=relations(curriculumSections,({one,many})=>({
  course:one(courses,{fields:[curriculumSections.courseId],references:[courses.id]}),topics:many(curriculumTopics),
}));
export const topicRelations=relations(curriculumTopics,({one,many})=>({
  section:one(curriculumSections,{fields:[curriculumTopics.sectionId],references:[curriculumSections.id]}),lessons:many(lessons),
}));
export const lessonRelations=relations(lessons,({one,many})=>({
  topic:one(curriculumTopics,{fields:[lessons.topicId],references:[curriculumTopics.id]}),materials:many(studyMaterials),
}));
export const userRelations=relations(users,({many})=>({enrollments:many(enrollments),teaching:many(batchTeachers),roles:many(userRoles)}));
export const userRoleRelations=relations(userRoles,({one})=>({user:one(users,{fields:[userRoles.userId],references:[users.id]})}));
export const batchRelations=relations(batches,({one,many})=>({
  course:one(courses,{fields:[batches.courseId],references:[courses.id]}),teachers:many(batchTeachers),enrollments:many(enrollments),
  classes:many(classSessions),assignments:many(assignments),exams:many(exams),whatsapp:one(whatsappGroups),
}));
export const batchTeacherRelations=relations(batchTeachers,({one})=>({
  teacher:one(users,{fields:[batchTeachers.teacherId],references:[users.id]}),batch:one(batches,{fields:[batchTeachers.batchId],references:[batches.id]}),
}));
export const enrollmentRelations=relations(enrollments,({one,many})=>({
  student:one(users,{fields:[enrollments.studentId],references:[users.id]}),
  course:one(courses,{fields:[enrollments.courseId],references:[courses.id]}),
  batch:one(batches,{fields:[enrollments.batchId],references:[batches.id]}),payments:many(payments),
}));
export const classroomRelations=relations(classSessions,({one})=>({
  batch:one(batches,{fields:[classSessions.batchId],references:[batches.id]}),meeting:one(meetingLinks),
}));
export const meetingRelations=relations(meetingLinks,({one})=>({class:one(classSessions,{fields:[meetingLinks.classId],references:[classSessions.id]})}));
export const whatsappRelations=relations(whatsappGroups,({one})=>({batch:one(batches,{fields:[whatsappGroups.batchId],references:[batches.id]})}));
export const materialRelations=relations(studyMaterials,({one})=>({lesson:one(lessons,{fields:[studyMaterials.lessonId],references:[lessons.id]})}));
export const paymentRelations=relations(payments,({one})=>({enrollment:one(enrollments,{fields:[payments.enrollmentId],references:[enrollments.id]})}));
export const assignmentRelations=relations(assignments,({one,many})=>({batch:one(batches,{fields:[assignments.batchId],references:[batches.id]}),submissions:many(submissions)}));
export const submissionRelations=relations(submissions,({one})=>({assignment:one(assignments,{fields:[submissions.assignmentId],references:[assignments.id]})}));
export const examRelations=relations(exams,({one,many})=>({batch:one(batches,{fields:[exams.batchId],references:[batches.id]}),results:many(examResults)}));
export const examResultRelations=relations(examResults,({one})=>({exam:one(exams,{fields:[examResults.examId],references:[exams.id]})}));
