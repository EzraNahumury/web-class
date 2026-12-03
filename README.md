# One Last Chapter — A Digital Farewell Book

An editorial, scrapbook-styled memory book for a class farewell (PB). Classmates
fill a warm, multi-step reflection form; every answer is stored in Supabase and
can be read back by a keeper through a private admin dashboard.

It is designed to feel like a printed journal — warm cream paper, editorial
serif type, handwritten notes — not a web form.

---

## 1. Project overview

- **Landing** (`/`) — an editorial hero that invites you to start.
- **Reflection form** (`/reflect`) — a 4-step form:
  1. A reflective "deep question" the participant **writes themselves**
     (kept positive — no personal or traumatic content; examples are offered
     as inspiration).
  2. Your impression of PB.
  3. A message to remember.
  4. What you take with you (multi-select cards: one or more of five values).
- **Thank-you** (`/thank-you`) — shown only after the database confirms the save.
- **Admin** (`/admin`) — password-protected dashboard with two sections:
  - **Responden** — read, filter, search, sort, paginate, and export
    (CSV / JSON) every response.
  - **Pertanyaan** — a shuffled deck of the questions participants wrote;
    each card is covered by a number, click it to reveal, "Tutup" to cover.

Responses are **anonymous** — no name, email, or phone is requested.

## 2. Tech stack

- [Next.js 16](https://nextjs.org) (App Router, Cache Components)
- React 19 + TypeScript
- Tailwind CSS v4
- [Motion](https://motion.dev) (`motion/react`) for animation
- [Supabase](https://supabase.com) (PostgreSQL + JS client)
- Deployed on [Vercel](https://vercel.com)

## 3. Installation

```bash
npm install
cp .env.example .env.local   # then fill in the values (see §4)
npm run dev
```

Open http://localhost:3000.

## 4. Environment variables

| Variable | Where | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Settings → API | Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Settings → API | Public key, INSERT-only via RLS |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Settings → API | **Server only.** Admin reads |
| `ADMIN_PASSWORD` | You choose | Password for `/admin` |
| `ADMIN_SESSION_SECRET` | You generate | Signs the admin session cookie (≥16 chars) |

Generate a session secret:

```bash
openssl rand -hex 32
```

> The service-role key and admin secrets have **no** `NEXT_PUBLIC_` prefix, so
> they are never bundled into client code.

## 5. Supabase setup

1. Create a project at https://supabase.com.
2. Open **SQL Editor** and run the contents of [`supabase/migration.sql`](supabase/migration.sql).
3. Copy the Project URL, `anon` key, and `service_role` key into `.env.local`.

## 6. Database schema

Table `public.farewell_responses`:

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` | primary key, `gen_random_uuid()` |
| `deep_question` | `text` | required, 1–2000 chars (the question the participant wrote) |
| `impression` | `text` | required, 1–2000 chars |
| `message` | `text` | required, 1–2000 chars |
| `takeaway` | `text[]` | one or more of the five allowed values (CHECK) |
| `created_at` | `timestamptz` | default `now()` |

Allowed `takeaway` values (Field 04 is **multi-select**, pick one or more):
`Tekanan Belajar`, `Kerjasama`, `Bahagia`, `Tanggung Jawab`, `Keluarga`.

## 7. SQL migration

The full, idempotent migration (table, constraints, index, RLS, policies) is in
[`supabase/migration.sql`](supabase/migration.sql). Paste it into the Supabase
SQL Editor and run.

## 8. RLS policies

Row Level Security is **enabled**. Table privileges are explicit:

- The public (`anon`) role is granted **`INSERT` only**.
- A single policy — `public can insert responses` — allows inserts.
- **No** `SELECT` / `UPDATE` / `DELETE` policy exists for the public role, so
  submissions are write-only; nobody can read the data with the public key.
- The admin API uses the `service_role` key, which **bypasses RLS**, and only
  after the request passes the signed-cookie auth check.

## 9. Admin authentication

- Visit `/admin`. Enter `ADMIN_PASSWORD`.
- The server verifies the password (constant-time) and sets an **httpOnly**,
  signed (HMAC-SHA256) session cookie (`ADMIN_SESSION_SECRET`), valid 8 hours.
- `GET /api/admin/responses` verifies that cookie before reading anything.
- No database table or Supabase Auth user is required for admin login.

To rotate access: change `ADMIN_PASSWORD` (and/or `ADMIN_SESSION_SECRET`, which
invalidates all existing sessions) and redeploy.

## 10. Local development

```bash
npm run dev     # start dev server (Turbopack)
npm run build   # production build
npm run start   # run the production build
npm run lint    # eslint
```

## 11. Vercel deployment

1. Push the repo to GitHub and import it into Vercel.
2. In **Project Settings → Environment Variables**, add all five variables from
   §4 (for Production and Preview).
3. Deploy. The build runs `next build`.

> Do not deploy with `next build --debug-prerender`; that mode is for debugging
> only.

## 12. Exporting JSON / CSV

In the admin dashboard, use the **CSV** and **JSON** buttons. Exports honor the
current search/filter, so you can export a subset or the whole book. CSV files
include a UTF-8 BOM so Excel opens them with correct characters.

## 13. Configuration

- **Example questions** — edit the `EXAMPLE_QUESTIONS` array in
  [`lib/questions.ts`](lib/questions.ts). These are shown in Step 01 only as
  inspiration; each participant still writes their own question.
- **Responses per page** — `PAGE_SIZE` in
  [`components/admin/AdminDashboard.tsx`](components/admin/AdminDashboard.tsx).

## 14. Project structure

```
app/
  page.tsx                 # Landing
  reflect/page.tsx         # Reflection form
  thank-you/page.tsx       # Thank-you
  admin/page.tsx           # Admin (login + dashboard)
  api/
    responses/route.ts            # POST — public submit (RLS insert)
    admin/login/route.ts          # POST — password → session cookie
    admin/logout/route.ts         # POST — clear session
    admin/session/route.ts        # GET  — is the session valid?
    admin/responses/route.ts      # GET  — read all (auth required)
components/
  landing/ form/ admin/ decor/ ui/
lib/
  questions.ts validation.ts auth.ts rate-limit.ts
  supabase/server.ts
types/  hooks/  utils/
supabase/migration.sql
```

## 15. Troubleshooting

- **"Server belum dikonfigurasi dengan benar."** — a Supabase env var is
  missing. Check `.env.local` and restart `npm run dev`.
- **Admin login returns 500** — `ADMIN_PASSWORD` or `ADMIN_SESSION_SECRET` is
  unset (or the secret is shorter than 16 chars).
- **Submissions fail with a DB error** — confirm you ran the migration and that
  the `takeaway` value is one of the five allowed strings.
- **Admin shows 0 memories but submissions work** — the `service_role` key is
  wrong; the admin read needs it to bypass RLS.
- **Cookie not set on localhost** — expected: the cookie is `secure` only in
  production, so it works over plain `http://localhost` in dev.
