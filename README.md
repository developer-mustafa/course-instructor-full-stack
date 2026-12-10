# Global English Point

A Next.js LMS and course admissions application for Prof. M. A. Mannan. The application uses Neon PostgreSQL, Drizzle, Auth.js credentials, and a single Node.js deployment. Class schedules use Asia/Dhaka. Prices and payments use integer poisha internally.

[Architecture, ERD and implementation order](docs/architecture.md)

## Local setup

Use a supported Node.js version 22 or later and npm. Copy `.env.example` to `.env.local` if no local configuration exists. Set `DATABASE_URL` to your pooled development branch connection and `DATABASE_URL_UNPOOLED` to the direct connection. Set a random `AUTH_SECRET`. Set `NEXTAUTH_URL` and `NEXT_PUBLIC_APP_URL` to the application origin.

```sh
npm ci
npm run db:migrate
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Set `ALLOW_DEVELOPMENT_SEED=yes` on an isolated development branch and run `npm run db:seed` to add the HSC course, its BDT 6,000 total fee and BDT 1,500 installment reference, and the English 1st and 2nd Paper curriculum. The seed skips existing courses and preserves their edits. Actual admission dates and batches are set by an administrator.

Create the first super administrator using your local process environment or a separate ignored environment file. Set `BOOTSTRAP_NAME`, `BOOTSTRAP_EMAIL`, `BOOTSTRAP_PASSWORD` with a unique password of at least 12 characters, and `BOOTSTRAP_ROLE=SUPER_ADMIN`. Then run `npx tsx --env-file=.env.local scripts/create-user.ts`. The same script supports ADMIN, TEACHER, and STAFF. Remove bootstrap secrets from your local environment after creating the account.

## Integrations

- Resend needs `RESEND_API_KEY` and a verified `EMAIL_FROM` sender. Account verification and password reset links are single-use. Set the origin before sending email.
- Study materials use a private S3-compatible bucket. Set `STORAGE_BUCKET`, `STORAGE_REGION`, `STORAGE_ACCESS_KEY`, and `STORAGE_SECRET_KEY`. Set `STORAGE_ENDPOINT` if the provider requires a custom endpoint. The app supports authenticated PDF, DOCX and PPTX downloads up to 4 MB.
- Teachers add their own Google Meet or Zoom URLs and administrators add batch WhatsApp invitation links. The app releases the links through a server-authorized redirect.
- Administrators review bKash, Nagad, bank and cash references manually. Verify references against the institution's own records before approving them.

## Verification

Run `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build`.

Create a dedicated Neon test branch before running integration tests. In an ignored `.env.test.local`, set `TEST_DATABASE_URL` and `DATABASE_URL_UNPOOLED` to that branch. Tests add isolated fixtures and refuse the same URL as a concurrently supplied application database URL.

```sh
node --env-file=.env.test.local node_modules/drizzle-kit/bin.cjs migrate
node --env-file=.env.test.local --import tsx --test tests/workflows.test.ts
```

To run the HTTP smoke test, start the app against a seeded development database, set `WEBSITE_TEST_ORIGIN=http://localhost:3000`, and run `npm test`. To exercise the credentials callback and role redirects as well, set `WEBSITE_AUTH_FIXTURE=yes` and run `node --env-file=.env.local --import tsx --test tests/http.test.ts`. The test creates and removes a temporary verified student in the same local development database.

## Vercel deployment

Import the repository into Vercel and choose the Next.js framework preset. Use distinct Neon branches and auth secrets for production and previews. Configure provider credentials as environment variables and use the public HTTPS origin for `NEXTAUTH_URL` and `NEXT_PUBLIC_APP_URL`. Apply checked-in migrations against the production direct connection before releasing the code. Keep development seeding and bootstrap secrets out of the hosting environment. Verify sign-in, email delivery, private downloads and payment review using a designated test user before opening admissions. Configure database recovery retention and rehearse a restore on a separate branch.

## Current scope

The application implements an English public site, a Bangla landing page, the database-backed public catalog, course and curriculum setup, batch creation, admissions, manual payment review and receipts, role workspaces, batch-scoped schedules and private invitations, attendance, lesson completion, text and private document submissions, examination marks and publication, private study materials, public page editing, and date-filtered CSV reporting. The ledger supports discounts, installment scheduling, partial payments, and recording refunds performed by the institution.

Remaining work includes full English/Bangla localization, recurring scheduling and advanced record management, email notifications for academic events, expanded reporting and notifications, and release verification with live email and storage providers.
# course-instructor-full-stack
