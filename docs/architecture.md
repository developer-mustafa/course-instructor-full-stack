# Global English Point architecture

A single Next.js Node application hosts the public catalog and authenticated role workspaces. Server actions validate form data and resolve the actor from the Auth.js session and current database state. Application services enforce permissions and tenant-independent batch and student scope before querying through Drizzle. Postgres is authoritative for identity, academic records and BDT accounting. External meeting and invitation URLs are released only after audience checks. Private document downloads should authorize each request against the owning course, batch or submission. Email delivery uses Resend.

```mermaid
erDiagram
  USERS ||--o{ USER_ROLES : holds
  USERS ||--o{ ENROLLMENTS : applies
  USERS ||--o{ BATCH_TEACHERS : teaches
  COURSE_CATEGORIES ||--o{ COURSES : groups
  COURSES ||--o{ CURRICULUM_SECTIONS : contains
  CURRICULUM_SECTIONS ||--o{ CURRICULUM_TOPICS : contains
  CURRICULUM_TOPICS ||--o{ LESSONS : contains
  LESSONS ||--o{ STUDY_MATERIALS : supports
  LESSONS ||--o{ LESSON_PROGRESS : tracks
  COURSES ||--o{ BATCHES : offers
  BATCHES ||--o{ BATCH_TEACHERS : assigns
  BATCHES ||--o{ ENROLLMENTS : admits
  BATCHES ||--o{ CLASS_SESSIONS : schedules
  BATCHES ||--o{ WHATSAPP_GROUPS : configures
  ENROLLMENTS ||--o{ PAYMENTS : bills
  ENROLLMENTS ||--o{ CLASS_ATTENDANCE : tracks
  ENROLLMENTS ||--o{ LESSON_PROGRESS : tracks
  CLASS_SESSIONS ||--o{ CLASS_ATTENDANCE : records
  CLASS_SESSIONS ||--o| MEETING_LINKS : joins
  BATCHES ||--o{ ASSIGNMENTS : sets
  ASSIGNMENTS ||--o{ SUBMISSIONS : receives
  BATCHES ||--o{ EXAMS : holds
  EXAMS ||--o{ EXAM_RESULTS : records
```

## Implementation order

1. Establish the Next.js app, schema and migration tooling, authentication, role checks and protected workspaces.
2. Build public pages and database-backed catalog and curriculum previews.
3. Add catalog, curriculum and private material administration.
4. Implement batches, teacher assignments, applications and capacity-safe approval and transfers.
5. Implement scheduling, calendar and protected meeting and WhatsApp access.
6. Add attendance, completion, submissions and published results.
7. Implement manual verification, receipts, installments and financial records.
8. Build role dashboards, notifications, reports and export.
9. Verify on a dedicated database and deploy to Vercel with isolated environments.

## Dependencies and risks

Postgres transactions serialize capacity-changing operations on course and batch records. Unique constraints prevent duplicate attendance, results and payment references. All money is integer poisha. Store class times as timezone-aware timestamps and render in Asia/Dhaka. Never include private links in public queries. Email verification and reset require a verified Resend sender. Production readiness depends on migration verification, a dedicated integration database, access-control tests, backups and operational credentials.
