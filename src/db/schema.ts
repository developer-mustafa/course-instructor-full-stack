import { sql } from "drizzle-orm";
import { boolean, check, date, index, integer, jsonb, pgEnum, pgTable, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";

const timestamps = () => ({
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().$onUpdate(() => new Date()).notNull(),
});

export const roleEnum = pgEnum("role", ["SUPER_ADMIN","ADMIN","TEACHER","STAFF","STUDENT"]);
export const modeEnum = pgEnum("mode", ["ONLINE","OFFLINE","HYBRID"]);
export const batchModeEnum = pgEnum("batch_mode", ["ONLINE","OFFLINE"]);
export const courseStatusEnum = pgEnum("course_status", ["DRAFT","PUBLISHED","CLOSED","ARCHIVED"]);
export const batchStatusEnum = pgEnum("batch_status", ["UPCOMING","ACTIVE","FULL","COMPLETED","CANCELLED","ARCHIVED"]);
export const enrollmentStatusEnum = pgEnum("enrollment_status", ["PENDING","APPROVED","ACTIVE","COMPLETED","SUSPENDED","CANCELLED","REJECTED"]);
export const classStatusEnum = pgEnum("class_status", ["SCHEDULED","LIVE","COMPLETED","CANCELLED"]);
export const platformEnum = pgEnum("platform", ["GOOGLE_MEET","ZOOM","OTHER"]);
export const attendanceStatusEnum = pgEnum("attendance_status", ["PRESENT","ABSENT","LATE","EXCUSED"]);
export const submissionStatusEnum = pgEnum("submission_status", ["SUBMITTED","LATE","REVIEWED","RETURNED"]);
export const paymentStatusEnum = pgEnum("payment_status", ["PENDING","VERIFIED","REJECTED","REFUNDED"]);
export const paymentMethodEnum = pgEnum("payment_method", ["BKASH","NAGAD","BANK_TRANSFER","CASH"]);

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  emailVerified: timestamp("email_verified", { withTimezone: true }),
  disabled: boolean("disabled").notNull(),
  sessionVersion: integer("session_version").notNull(),
  ...timestamps(),
});

export const profiles = pgTable("profiles", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").references(() => users.id).notNull().unique(),
  phone: text("phone"),
  address: text("address"),
  ...timestamps(),
});

export const accounts = pgTable("accounts", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").references(() => users.id).notNull(),
  provider: text("provider").notNull(),
  providerAccountId: text("provider_account_id").notNull(),
  ...timestamps(),
}, (table) => [
  index("accounts_user_id_idx").on(table.userId),
  uniqueIndex("accounts_identity").on(table.provider, table.providerAccountId),
]);

export const sessions = pgTable("sessions", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").references(() => users.id).notNull(),
  sessionToken: text("session_token").notNull().unique(),
  expires: timestamp("expires", { withTimezone: true }).notNull(),
  ...timestamps(),
}, (table) => [
  index("sessions_user_id_idx").on(table.userId),
]);

export const verificationTokens = pgTable("verification_tokens", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").references(() => users.id).notNull(),
  digest: text("digest").notNull().unique(),
  purpose: text("purpose").notNull(),
  expires: timestamp("expires", { withTimezone: true }).notNull(),
  ...timestamps(),
}, (table) => [
  index("verification_tokens_user_id_idx").on(table.userId),
]);

export const userRoles = pgTable("user_roles", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").references(() => users.id).notNull().unique(),
  role: roleEnum("role").notNull(),
  ...timestamps(),
});

export const permissions = pgTable("permissions", {
  id: uuid("id").defaultRandom().primaryKey(),
  key: text("key").notNull().unique(),
  label: text("label").notNull(),
  ...timestamps(),
});

export const rolePermissions = pgTable("role_permissions", {
  id: uuid("id").defaultRandom().primaryKey(),
  role: roleEnum("role").notNull(),
  permissionId: uuid("permission_id").references(() => permissions.id).notNull(),
  ...timestamps(),
}, (table) => [
  index("role_permissions_permission_id_idx").on(table.permissionId),
  uniqueIndex("role_permissions_identity").on(table.role, table.permissionId),
]);

export const courseCategories = pgTable("course_categories", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  ...timestamps(),
});

export const courses = pgTable("courses", {
  id: uuid("id").defaultRandom().primaryKey(),
  categoryId: uuid("category_id").references(() => courseCategories.id).notNull(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description").notNull(),
  duration: text("duration").notNull(),
  totalMarks: integer("total_marks").notNull(),
  totalClasses: integer("total_classes").notNull(),
  mode: modeEnum("mode").notNull(),
  status: courseStatusEnum("status").notNull(),
  capacity: integer("capacity").notNull(),
  deadline: timestamp("deadline", { withTimezone: true }),
  coverUrl: text("cover_url"),
  discountAmount: integer("discount_amount"),
  offerExpiresAt: timestamp("offer_expires_at", { withTimezone: true }),
  whatsappUrl: text("whatsapp_url"),
  ...timestamps(),
}, (table) => [
  index("courses_category_id_idx").on(table.categoryId),
  check("courses_check_1", sql`capacity > 0`),
  check("courses_check_2", sql`total_marks > 0`),
  check("courses_check_3", sql`total_classes > 0`),
]);

export const coursePricing = pgTable("course_pricing", {
  id: uuid("id").defaultRandom().primaryKey(),
  courseId: uuid("course_id").references(() => courses.id).notNull().unique(),
  amount: integer("amount").notNull(),
  installmentAmount: integer("installment_amount"),
  ...timestamps(),
}, () => [
  check("course_pricing_check_1", sql`amount >= 0`),
  check("course_pricing_check_2", sql`installment_amount > 0 and installment_amount <= amount`),
]);

export const courseFeatures = pgTable("course_features", {
  id: uuid("id").defaultRandom().primaryKey(),
  courseId: uuid("course_id").references(() => courses.id).notNull(),
  title: text("title").notNull(),
  ...timestamps(),
}, (table) => [
  index("course_features_course_id_idx").on(table.courseId),
]);

export const curriculumSections = pgTable("curriculum_sections", {
  id: uuid("id").defaultRandom().primaryKey(),
  courseId: uuid("course_id").references(() => courses.id).notNull(),
  title: text("title").notNull(),
  position: integer("position").notNull(),
  marks: integer("marks"),
  ...timestamps(),
}, (table) => [
  index("curriculum_sections_course_id_idx").on(table.courseId),
]);

export const curriculumTopics = pgTable("curriculum_topics", {
  id: uuid("id").defaultRandom().primaryKey(),
  sectionId: uuid("section_id").references(() => curriculumSections.id).notNull(),
  title: text("title").notNull(),
  position: integer("position").notNull(),
  ...timestamps(),
}, (table) => [
  index("curriculum_topics_section_id_idx").on(table.sectionId),
]);

export const lessons = pgTable("lessons", {
  id: uuid("id").defaultRandom().primaryKey(),
  topicId: uuid("topic_id").references(() => curriculumTopics.id).notNull(),
  title: text("title").notNull(),
  position: integer("position").notNull(),
  classCount: integer("class_count").notNull(),
  durationMinutes: integer("duration_minutes"),
  published: boolean("published").notNull(),
  ...timestamps(),
}, (table) => [
  index("lessons_topic_id_idx").on(table.topicId),
]);

export const batches = pgTable("batches", {
  id: uuid("id").defaultRandom().primaryKey(),
  courseId: uuid("course_id").references(() => courses.id).notNull(),
  name: text("name").notNull(),
  code: text("code").notNull().unique(),
  mode: batchModeEnum("mode").notNull(),
  startsOn: date("starts_on").notNull(),
  endsOn: date("ends_on").notNull(),
  capacity: integer("capacity").notNull(),
  status: batchStatusEnum("status").notNull(),
  routine: text("routine"),
  location: text("location"),
  admissionOpen: boolean("admission_open").notNull(),
  ...timestamps(),
}, (table) => [
  index("batches_course_id_idx").on(table.courseId),
  check("batches_check_1", sql`capacity > 0`),
  check("batches_check_2", sql`ends_on >= starts_on`),
]);

export const batchTeachers = pgTable("batch_teachers", {
  id: uuid("id").defaultRandom().primaryKey(),
  batchId: uuid("batch_id").references(() => batches.id).notNull(),
  teacherId: uuid("teacher_id").references(() => users.id).notNull(),
  ...timestamps(),
}, (table) => [
  index("batch_teachers_batch_id_idx").on(table.batchId),
  index("batch_teachers_teacher_id_idx").on(table.teacherId),
  uniqueIndex("batch_teachers_identity").on(table.batchId, table.teacherId),
]);

export const enrollments = pgTable("enrollments", {
  id: uuid("id").defaultRandom().primaryKey(),
  studentId: uuid("student_id").references(() => users.id).notNull(),
  courseId: uuid("course_id").references(() => courses.id).notNull(),
  batchId: uuid("batch_id").references(() => batches.id),
  mode: batchModeEnum("mode").notNull(),
  status: enrollmentStatusEnum("status").notNull(),
  agreedAmount: integer("agreed_amount").notNull(),
  notes: text("notes"),
  ...timestamps(),
}, (table) => [
  index("enrollments_student_id_idx").on(table.studentId),
  index("enrollments_course_id_idx").on(table.courseId),
  index("enrollments_batch_id_idx").on(table.batchId),
  check("enrollments_check_1", sql`agreed_amount >= 0`),
  uniqueIndex("enrollments_open_per_course").on(table.studentId, table.courseId).where(sql`status in ('PENDING', 'APPROVED', 'ACTIVE', 'SUSPENDED')`),
]);

export const classSessions = pgTable("class_sessions", {
  id: uuid("id").defaultRandom().primaryKey(),
  batchId: uuid("batch_id").references(() => batches.id).notNull(),
  teacherId: uuid("teacher_id").references(() => users.id).notNull(),
  lessonId: uuid("lesson_id").references(() => lessons.id),
  title: text("title").notNull(),
  startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
  endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
  status: classStatusEnum("status").notNull(),
  notes: text("notes"),
  ...timestamps(),
}, (table) => [
  index("class_sessions_batch_id_idx").on(table.batchId),
  index("class_sessions_teacher_id_idx").on(table.teacherId),
  index("class_sessions_lesson_id_idx").on(table.lessonId),
  check("class_sessions_check_1", sql`ends_at > starts_at`),
]);

export const meetingLinks = pgTable("meeting_links", {
  id: uuid("id").defaultRandom().primaryKey(),
  classId: uuid("class_id").references(() => classSessions.id).notNull().unique(),
  platform: platformEnum("platform").notNull(),
  url: text("url").notNull(),
  ...timestamps(),
});

export const whatsappGroups = pgTable("whatsapp_groups", {
  id: uuid("id").defaultRandom().primaryKey(),
  batchId: uuid("batch_id").references(() => batches.id).notNull().unique(),
  title: text("title").notNull(),
  url: text("url").notNull(),
  instructions: text("instructions"),
  active: boolean("active").notNull(),
  ...timestamps(),
});

export const classAttendance = pgTable("class_attendance", {
  id: uuid("id").defaultRandom().primaryKey(),
  classId: uuid("class_id").references(() => classSessions.id).notNull(),
  enrollmentId: uuid("enrollment_id").references(() => enrollments.id).notNull(),
  markedBy: uuid("marked_by").references(() => users.id).notNull(),
  status: attendanceStatusEnum("status").notNull(),
  ...timestamps(),
}, (table) => [
  index("class_attendance_class_id_idx").on(table.classId),
  index("class_attendance_enrollment_id_idx").on(table.enrollmentId),
  index("class_attendance_marked_by_idx").on(table.markedBy),
  uniqueIndex("class_attendance_identity").on(table.classId, table.enrollmentId),
]);

export const lessonProgress = pgTable("lesson_progress", {
  id: uuid("id").defaultRandom().primaryKey(),
  lessonId: uuid("lesson_id").references(() => lessons.id).notNull(),
  enrollmentId: uuid("enrollment_id").references(() => enrollments.id).notNull(),
  markedBy: uuid("marked_by").references(() => users.id).notNull(),
  completed: boolean("completed").notNull(),
  ...timestamps(),
}, (table) => [
  index("lesson_progress_lesson_id_idx").on(table.lessonId),
  index("lesson_progress_enrollment_id_idx").on(table.enrollmentId),
  index("lesson_progress_marked_by_idx").on(table.markedBy),
  uniqueIndex("lesson_progress_identity").on(table.lessonId, table.enrollmentId),
]);

export const studyMaterials = pgTable("study_materials", {
  id: uuid("id").defaultRandom().primaryKey(),
  courseId: uuid("course_id").references(() => courses.id).notNull(),
  batchId: uuid("batch_id").references(() => batches.id),
  sectionId: uuid("section_id").references(() => curriculumSections.id),
  topicId: uuid("topic_id").references(() => curriculumTopics.id),
  lessonId: uuid("lesson_id").references(() => lessons.id),
  title: text("title").notNull(),
  objectKey: text("object_key").notNull(),
  filename: text("filename").notNull(),
  published: boolean("published").notNull(),
  ...timestamps(),
}, (table) => [
  index("study_materials_course_id_idx").on(table.courseId),
  index("study_materials_batch_id_idx").on(table.batchId),
  index("study_materials_section_id_idx").on(table.sectionId),
  index("study_materials_topic_id_idx").on(table.topicId),
  index("study_materials_lesson_id_idx").on(table.lessonId),
]);

export const assignments = pgTable("assignments", {
  id: uuid("id").defaultRandom().primaryKey(),
  batchId: uuid("batch_id").references(() => batches.id).notNull(),
  topicId: uuid("topic_id").references(() => curriculumTopics.id),
  title: text("title").notNull(),
  instructions: text("instructions").notNull(),
  dueAt: timestamp("due_at", { withTimezone: true }).notNull(),
  totalMarks: integer("total_marks").notNull(),
  published: boolean("published").notNull(),
  ...timestamps(),
}, (table) => [
  index("assignments_batch_id_idx").on(table.batchId),
  index("assignments_topic_id_idx").on(table.topicId),
  check("assignments_check_1", sql`total_marks > 0`),
]);

export const assignmentAttachments = pgTable("assignment_attachments", {
  id: uuid("id").defaultRandom().primaryKey(),
  assignmentId: uuid("assignment_id").references(() => assignments.id).notNull(),
  materialId: uuid("material_id").references(() => studyMaterials.id).notNull(),
  ...timestamps(),
}, (table) => [
  index("assignment_attachments_assignment_id_idx").on(table.assignmentId),
  index("assignment_attachments_material_id_idx").on(table.materialId),
]);

export const submissions = pgTable("submissions", {
  id: uuid("id").defaultRandom().primaryKey(),
  assignmentId: uuid("assignment_id").references(() => assignments.id).notNull(),
  enrollmentId: uuid("enrollment_id").references(() => enrollments.id).notNull(),
  answer: text("answer").notNull(),
  objectKey: text("object_key"),
  status: submissionStatusEnum("status").notNull(),
  ...timestamps(),
}, (table) => [
  index("submissions_assignment_id_idx").on(table.assignmentId),
  index("submissions_enrollment_id_idx").on(table.enrollmentId),
  uniqueIndex("submissions_identity").on(table.assignmentId, table.enrollmentId),
]);

export const submissionFeedback = pgTable("submission_feedback", {
  id: uuid("id").defaultRandom().primaryKey(),
  submissionId: uuid("submission_id").references(() => submissions.id).notNull(),
  reviewerId: uuid("reviewer_id").references(() => users.id).notNull(),
  marks: integer("marks").notNull(),
  feedback: text("feedback").notNull(),
  ...timestamps(),
}, (table) => [
  index("submission_feedback_submission_id_idx").on(table.submissionId),
  index("submission_feedback_reviewer_id_idx").on(table.reviewerId),
]);

export const exams = pgTable("exams", {
  id: uuid("id").defaultRandom().primaryKey(),
  batchId: uuid("batch_id").references(() => batches.id).notNull(),
  title: text("title").notNull(),
  type: text("type").notNull(),
  examDate: timestamp("exam_date", { withTimezone: true }).notNull(),
  totalMarks: integer("total_marks").notNull(),
  passingMarks: integer("passing_marks").notNull(),
  published: boolean("published").notNull(),
  ...timestamps(),
}, (table) => [
  index("exams_batch_id_idx").on(table.batchId),
  check("exams_check_1", sql`total_marks > 0`),
  check("exams_check_2", sql`passing_marks between 0 and total_marks`),
]);

export const examQuestions = pgTable("exam_questions", {
  id: uuid("id").defaultRandom().primaryKey(),
  examId: uuid("exam_id").references(() => exams.id).notNull(),
  prompt: text("prompt").notNull(),
  marks: integer("marks").notNull(),
  ...timestamps(),
}, (table) => [
  index("exam_questions_exam_id_idx").on(table.examId),
]);

export const examResults = pgTable("exam_results", {
  id: uuid("id").defaultRandom().primaryKey(),
  examId: uuid("exam_id").references(() => exams.id).notNull(),
  enrollmentId: uuid("enrollment_id").references(() => enrollments.id).notNull(),
  marks: integer("marks").notNull(),
  ...timestamps(),
}, (table) => [
  index("exam_results_exam_id_idx").on(table.examId),
  index("exam_results_enrollment_id_idx").on(table.enrollmentId),
  uniqueIndex("exam_results_identity").on(table.examId, table.enrollmentId),
  check("exam_results_check_1", sql`marks >= 0`),
]);

export const payments = pgTable("payments", {
  id: uuid("id").defaultRandom().primaryKey(),
  enrollmentId: uuid("enrollment_id").references(() => enrollments.id).notNull(),
  amount: integer("amount").notNull(),
  method: paymentMethodEnum("method").notNull(),
  reference: text("reference").notNull(),
  paidAt: timestamp("paid_at", { withTimezone: true }).notNull(),
  status: paymentStatusEnum("status").notNull(),
  verifiedAt: timestamp("verified_at", { withTimezone: true }),
  verifiedBy: uuid("verified_by").references(() => users.id),
  notes: text("notes"),
  ...timestamps(),
}, (table) => [
  index("payments_enrollment_id_idx").on(table.enrollmentId),
  index("payments_verified_by_idx").on(table.verifiedBy),
  uniqueIndex("payments_identity").on(table.method, table.reference),
  check("payments_check_1", sql`amount > 0`),
]);

export const paymentTransactions = pgTable("payment_transactions", {
  id: uuid("id").defaultRandom().primaryKey(),
  paymentId: uuid("payment_id").references(() => payments.id).notNull(),
  actorId: uuid("actor_id").references(() => users.id).notNull(),
  status: paymentStatusEnum("status").notNull(),
  notes: text("notes"),
  ...timestamps(),
}, (table) => [
  index("payment_transactions_payment_id_idx").on(table.paymentId),
  index("payment_transactions_actor_id_idx").on(table.actorId),
]);

export const paymentReceipts = pgTable("payment_receipts", {
  id: uuid("id").defaultRandom().primaryKey(),
  paymentId: uuid("payment_id").references(() => payments.id).notNull().unique(),
  number: text("number").notNull().unique(),
  ...timestamps(),
});

export const discounts = pgTable("discounts", {
  id: uuid("id").defaultRandom().primaryKey(),
  enrollmentId: uuid("enrollment_id").references(() => enrollments.id).notNull(),
  reason: text("reason").notNull(),
  amount: integer("amount").notNull(),
  ...timestamps(),
}, (table) => [
  index("discounts_enrollment_id_idx").on(table.enrollmentId),
]);

export const installmentPlans = pgTable("installment_plans", {
  id: uuid("id").defaultRandom().primaryKey(),
  enrollmentId: uuid("enrollment_id").references(() => enrollments.id).notNull(),
  dueOn: date("due_on").notNull(),
  amount: integer("amount").notNull(),
  ...timestamps(),
}, (table) => [
  index("installment_plans_enrollment_id_idx").on(table.enrollmentId),
]);

export const announcements = pgTable("announcements", {
  id: uuid("id").defaultRandom().primaryKey(),
  batchId: uuid("batch_id").references(() => batches.id),
  authorId: uuid("author_id").references(() => users.id).notNull(),
  title: text("title").notNull(),
  body: text("body").notNull(),
  ...timestamps(),
}, (table) => [
  index("announcements_batch_id_idx").on(table.batchId),
  index("announcements_author_id_idx").on(table.authorId),
]);

export const notifications = pgTable("notifications", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").references(() => users.id).notNull(),
  title: text("title").notNull(),
  body: text("body").notNull(),
  readAt: timestamp("read_at", { withTimezone: true }),
  ...timestamps(),
}, (table) => [
  index("notifications_user_id_idx").on(table.userId),
]);

export const notificationPreferences = pgTable("notification_preferences", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").references(() => users.id).notNull().unique(),
  email: boolean("email").notNull(),
  ...timestamps(),
});

export const auditLogs = pgTable("audit_logs", {
  id: uuid("id").defaultRandom().primaryKey(),
  actorId: uuid("actor_id").references(() => users.id),
  operation: text("operation").notNull(),
  entity: text("entity").notNull(),
  entityId: uuid("entity_id"),
  details: jsonb("details").notNull(),
  ...timestamps(),
}, (table) => [
  index("audit_logs_actor_id_idx").on(table.actorId),
]);

export const systemSettings = pgTable("system_settings", {
  id: uuid("id").defaultRandom().primaryKey(),
  key: text("key").notNull().unique(),
  value: jsonb("value").notNull(),
  ...timestamps(),
});

export const websitePages = pgTable("website_pages", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  body: text("body").notNull(),
  description: text("description"),
  ...timestamps(),
});

export const contactMessages = pgTable("contact_messages", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  message: text("message").notNull(),
  ...timestamps(),
});

export const rateLimits = pgTable("rate_limits", {
  id: uuid("id").defaultRandom().primaryKey(),
  key: text("key").notNull().unique(),
  count: integer("count").notNull(),
  expires: timestamp("expires", { withTimezone: true }).notNull(),
  ...timestamps(),
});
