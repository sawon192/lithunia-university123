# GO ABROAD BD — Lithuania Admission Guide 2027

> Repository: `sawon192/lithunia-university123` (published 16 November 2026).
> Lineage: this project began as `sawon192/Lithunia-University` at commit `9a50f07`;
> that history and its README are preserved in the commit graph below.

A source-linked Lithuania university admissions guide **and** a student application desk for
Bangladeshi applicants, built with Next.js 16 (App Router, Turbopack), React 19, TypeScript and
Tailwind CSS 4.

- **Public site** — 27 researched institution profiles (12 universities + 15 colleges), the
  eight-point admission research table per institution, programme spotlight, shortlist, and a
  multi-step September 2027 application form.
- **Admin desk** — protected `/admin` area with dashboard counters, student table, filters,
  CSV export, status workflow, internal notes, audit history and signed document access.

> The existing design, branding, routes and research content were preserved. KTU and MRU were
> added; nothing was rebuilt from scratch and no institution record was removed.

---

## 1. Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16.2 (App Router, Turbopack) |
| UI | React 19, Tailwind 4 + the project's existing hand-written CSS system |
| Language | TypeScript 5.9 (strict) |
| Database | Supabase (managed PostgreSQL) |
| Storage | Supabase Storage — private `student-documents` bucket |
| Auth | Supabase Auth (staff) → signed httpOnly session cookie |
| Deployment | Vercel (production + preview) |

---

## 2. Quick start (no database needed)

```bash
git clone <your-repo-url>
cd Lithunia-University
npm install
npm run dev            # http://localhost:3000
```

Without Supabase environment variables the app runs in **local development mode**:

- applications are stored in `.data/applications.json` (git-ignored),
- uploaded files go to `.data/uploads/`,
- shared shortlists are stored in `.data/shortlists.json`,
- `/admin` sign-in uses `ADMIN_EMAIL` + `ADMIN_PASSWORD` from `.env.local`.

Create `.env.local`:

```bash
ADMIN_EMAIL=counsellor@goabroadbd.com
ADMIN_PASSWORD=choose-something-long
```

Then sign in at **/admin/login**.

---

## 3. Environment variables

Copy `.env.example` → `.env.local` (development) and paste the same keys into
**Vercel → Settings → Environment Variables**.

| Variable | Scope | Required | Purpose |
|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | client + server | prod | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | client + server | prod | Public key; RLS applies |
| `SUPABASE_SERVICE_ROLE_KEY` | **server only** | prod | Bypasses RLS. Never expose to the browser |
| `ADMIN_SESSION_SECRET` | server only | prod | HMAC key for the staff session cookie |
| `RATE_LIMIT_SALT` | server only | prod | Salt for hashed IP abuse detection |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | server only | dev only | Local staff sign-in fallback |

`SUPABASE_SERVICE_ROLE_KEY` is read exclusively inside `src/lib/supabase/server.ts`, which begins
with `import "server-only"` — importing it from a client component is a build error.

---

## 4. Database setup (Supabase)

1. Create a project at [supabase.com](https://supabase.com).
2. Apply the migrations in order:

   **Option A — Supabase CLI (recommended)**

   ```bash
   npm i -g supabase
   supabase link --project-ref <your-project-ref>
   supabase db push          # runs supabase/migrations/*.sql in order
   ```

   **Option B — SQL editor**
   Paste `supabase/migrations/0001_init.sql`, then `0002_research_catalogue.sql`, into the SQL
   editor and run them.

3. Create the first staff account:

   ```sql
   -- 1. Supabase dashboard → Authentication → Users → "Add user"
   --    (use email + password, confirm the email)
   -- 2. Then grant the staff role:
   insert into public.admin_users (id, email, full_name, role)
   select id, email, 'Your Name', 'admin'
   from auth.users where email = 'you@goabroadbd.com';
   ```

   Every additional counsellor needs the same row with role `counsellor`.

4. The migrations create the private bucket `student-documents` (10 MB limit, PDF/JPG/PNG/WEBP)
   plus storage policies. No manual bucket creation is needed.

### Tables

`universities`, `programmes`, `admission_requirements`, `application_deadlines`, `research_sources`,
`student_applications`, `student_education`, `student_english_tests`, `student_preferences`,
`student_documents`, `counsellor_notes`, `application_status_history`, `admin_users`, `counsellors`,
`shortlists`, `shortlist_items`.

All use UUID primary keys, foreign keys with `on delete cascade` where appropriate, `created_at` /
`updated_at` timestamps, and CHECK constraints (for example all three consents must be true).

### Security model

- **RLS is enabled on every table.** Student tables have *no* anon policy, so the public key
  cannot read them at all.
- Public form submissions go through `POST /api/applications` using the service role on the server.
- Staff reads/writes are gated by `public.is_staff()` / `public.is_admin()` SQL functions.
- Documents live in a private bucket; staff open them through 10-minute signed URLs.
- Status changes are recorded automatically by the `application_status_audit` trigger **and** by
  the API, so the history survives any client.

Verify the schema without a database using the bundled checker:

```bash
npm i -D @electric-sql/pglite   # embedded Postgres, in-process
npm run check:db
```

It executes both migrations against real PostgreSQL DDL, stubs the Supabase `auth`/`storage`
schemas, and asserts the consent constraint and audit trigger behave correctly.

---

## 5. Routes

| Route | Type | Description |
|---|---|---|
| `/` | static | Home, directory of 27 institutions |
| `/universities/[slug]` | dynamic | Research profile: 8-point table, programmes, Bangladesh lens, sources |
| `/shortlist` | static | Saved institutions + shareable link generator |
| `/s/[slug]` | dynamic | Public read-only shared shortlist |
| `/apply` | static | Admission enquiry QR panel — scans/links to the Go Abroad BD enquiry form |
| `/methodology` | static | Verification standard |
| `/privacy` | static | Student data notice |
| `/pakistan` | static | Pakistan admission guide hub — two-country selector, confirmed facts, source register |
| `/pakistan/universities` | static | All 27 institutions × 16 Pakistan fields, combined CSV export |
| `/pakistan/universities/[slug]` | static | Per-institution Pakistan row: 16 labelled fields, notes, sources |
| `/pakistan/documents` | static | Pakistan document checklist — mandatory / conditional / institution-specific |
| `/pakistan/english` | static | Per-university English comparison (never a shared assumption) |
| `/pakistan/legalisation` | static | IBCC → HEC → MoFA Apostille → SKVC, confirmed vs needs-confirmation |
| `/pakistan/eligibility` | static | Independent Pakistan eligibility engine + Aqsa Haq test profile, PDF/CSV export |
| `/germany` | static | Germany 2027/28 hub — hero, stats, six key facts with official source links, feature cards, 14 institution cards + filters |
| `/germany/universities/[slug]` | SSG ×14 | Institution profile — overview, programme table, English chips, deadlines, fee breakdown, BD card, entrance & selection A–F, sources |
| `/germany/programmes` | static | All 118 rows (39 Bachelor + 79 Master) with level toggle + filters |
| `/germany/eligibility` | static | Germany eligibility engine — HZB/grade/English/selection gates, ordered action plan, four strength groups |
| `/germany/deadlines` | static | Deadline calendar with urgency badges; early-deadline flags (Fulda, JLU, Paderborn) |
| `/germany/fees` | static | Tuition vs semester contribution vs processing fees, three categories kept separate |
| `/germany/methodology` | static | Research protocol, four honesty labels, full source register |
| `/admin/login` | dynamic | Staff sign-in |
| `/admin` | dynamic | Dashboard, table, research status board |

API:

| Endpoint | Auth | Purpose |
|---|---|---|
| `POST /api/applications` | public + rate limit | Create an application |
| `POST /api/applications/[id]/documents` | public (reference is the capability) | Upload a document |
| `POST /api/shortlist` | public + rate limit | Create a shareable shortlist |
| `GET /api/shortlist/[slug]` | public | Read a published shortlist |
| `PATCH /api/shortlist/[slug]` | `x-shortlist-token` header | Update a shortlist |
| `POST /api/admin/login` / `logout` | — | Staff session |
| `GET /api/admin/applications/[id]` | staff session | Single record |
| `GET /api/admin/applications/[id]/document` | staff session | Signed document URL |
| `POST /api/admin/applications/[id]/status` | staff session | Change status |
| `POST /api/admin/applications/[id]/notes` | staff session | Add internal note |
| `GET /api/admin/export` | staff session | CSV export of filtered records |
| `GET /api/health` | public | Deployment capability probe |
| `GET /api/narrative` | public | Whether the AI briefing is configured |
| `POST /api/narrative` | public, rate-limited (8/min/IP) | Counsellor-style briefing for a profile — explains the verdicts, never sets them |

---

## 5b. Pakistan admission guide (`/pakistan`)

A separate, source-verified system for Pakistani applicants — logically independent from the
Bangladesh data (no Bangladesh requirement is ever copied into it, and the Pakistan engine shares
no code with the Bangladesh eligibility rules).

- **Country selector** (BD/PK chips in the utility bar) + persistent **"Pakistan admission guide"**
  nav item on desktop and mobile.
- **`src/lib/pakistan/`** — `types.ts` (four protocol labels), `sources.ts` (source register with
  URL/title/priority/date-verified/nationality/level/status), `qualifications.ts` (SSC/Matric,
  HSSC/Intermediate incl. FA/FSc/ICS/ICom, A-Level, Bachelor, Master, DAE, Alim, study gaps, plus
  the four published grade floors), `universities.ts` (27 institutions × 16 fields), `content.ts`
  (document checklist, per-university English rows, legalisation steps), `eligibility.ts`
  (independent engine).
- **Four labels everywhere:** Officially Confirmed · University Confirmation Required · Not
  Published · Under Research. The canonical line appears wherever a requirement is unpublished:
  *“Pakistan-specific requirement not officially confirmed. Contact the university.”*
- **Confirmed highlights (17 November 2026):** SKVC's Pakistan row (IBCC+MoFA for SSC/HSSC,
  HEC+MoFA for degrees); LSU HSSC ≥50% + IBCC/Apostille + HEC/Apostille + 4-year Bachelor's rule;
  VU 75% / CGPA 3.00 with IBCC→MoFA and HEC→MoFA; VILNIUS TECH 60% + mandatory OMPT (60%/50%)
  for Pakistani secondary graduates; VMU 60% CGPA + B2 list; MRU's Pakistan row (DAE and
  Pass-degree exclusions, direct transcripts, OMPT); Kauno kolegija's Pakistan document row; LIK's
  full process (€100, maths ≥70%, interview, 1 Apr 2027, €4,000/yr); LTVK Enrolment 2027
  (1 Jan – 30 Apr 2027); KU OMPT-A ≥55% naming Pakistan; Pakistan–Lithuania Apostille in force
  9 March 2023 (HCCH + MOFA).
- **Engine verdicts:** Eligible · Conditionally Eligible · Not Eligible · Pending University
  Confirmation — unknown requirements return pending, never an invented number. The **Aqsa Haq**
  test profile (Humanities, HSSC 600/1100 = 54.55%) is one click away: conditional at LSU,
  pending at LIK/LTVK, not eligible where published floors (75/60/60) are unmet.
- **Exports:** per-institution PDF via print, combined CSV for all 27 rows and for assessment
  results (spreadsheet-formula-injection safe).

---

## 5c. Germany 2027/28 edition (`/germany`)

A second destination (Lithuania stays the default), same design language and research-desk honesty
standards. The dataset **`src/lib/germany/germany-data.json`** is the single source of truth
(research pass 2026-11-17): 14 institutions, 39 Bachelor's + 79 Master's programmes (118 rows),
31 register sources, 10 fixed Bangladesh rules.

- **Destination switcher** in the utility bar — `Lithuania 2027 | Germany 2027/28` — plus a
  Germany-aware header nav, mobile menu and footer note. All Lithuania pages and data are untouched.
- **Two raw schemas, one normalized model:** compact (`prog/deg/subj/…`) and long
  (`programme/degree/subject/…`) records map onto `GermanyProgramme` / `GermanyUniversity` in
  `src/lib/germany/data.ts`; absent values keep their honesty label so the UI renders chips, never
  invented numbers.
- **Six key facts with official source links** on the hub: no tuition ≠ free (€280–405 semester
  contribution), uni-assist €75 + €30 arrival rule, HSC ≠ HZB, APS not required for Bangladesh
  (scam warning), blocked account €11,904 + Consular Services Portal (embassy page), and the
  no-apostille legalisation chain — with the embassy's official *suspension* status note.
- **Eligibility engine** (`src/lib/germany/eligibility.ts`): HZB gate (HSC-only → *Conditional —
  pathway required* with the Studienkolleg Kurs by stream, never blocked), Master gate (180 vs 240
  ECTS, Modified Bavarian Formula with an adjustable pass-grade assumption 2.00–2.50, default 2.25,
  shown next to every conversion), English gate (per-programme minimums, C1 flags, MOI country-list
  trap "Bangladesh NOT included", Duolingo only where published), selection gate (class A–F with
  no-written-exam / TestAS-GATE-GRE / portfolio / motivation badges). The report opens with the
  ordered action plan, then STRONG/GOOD/CONDITIONAL/NOT SUITABLE groups, then "Conditions you
  cannot change", then the analyst disclaimer.
- **Pages:** hub (key facts, feature cards, 14 cards + city/level/English/entrance/tuition-free/
  urgency filters), 14 SSG profiles, the 118-row register with Bachelor/Master toggle, deadline
  calendar (within-60 badges, early flags for Fulda 15 Jun / JLU 15 Jun / Paderborn 31 May),
  the three-category fees page, and the methodology/source register.
- **Honesty locks:** "no regular tuition fee" never renders as "€0"; old deadlines are never shown
  as current (Winter 2027/28 publishes March–June 2027); MOI is never assumed from English-taught
  status; conversions are never silent; every footer carries "Analyst assessment — no admission
  guarantee".

---

## 6. Research data

All editorial research lives in `src/lib/research.ts` (universities + sources + helpers) and
`src/lib/colleges.ts` (colleges). Each fact carries:

```ts
{
  text: "...",
  sources: ["ktuBachelor"],     // key into `sources`
  status: "published",          // published | programme | earlier | unconfirmed | conflicting
  intake?: "September 2027",
  level?: "Bachelor" | "Master" | "Both",
  verifiedOn?: "15 November 2026",
}
```

The five verification states map to the labels counsellors see:

| `status` | Label shown |
|---|---|
| `published` | Officially Confirmed |
| `programme` | Published – Programme Specific |
| `earlier` | Previous Intake Information |
| `unconfirmed` | Awaiting Official Confirmation |
| `conflicting` | Conflicting Official Information |

`verificationRank()` rolls the worst case per profile into a **research status indicator** on every
university page, and `sectionsNeedingUpdate()` lists exactly which of the eight rows need re-checking.
The same list drives the research status board on `/admin`.

### What was added for KTU and MRU

Official sources used (all on the universities' own domains):

- KTU: `admissions.ktu.edu` (2027 announcement, Bachelor's, Master's, academic recognition),
  `apply.ktu.edu` programme pages, 2026 Admission Rules PDF.
- MRU: `mruni.eu` admission procedure, Bangladesh country-specific requirements, OMPT
  requirements PDF, and individual programme pages (`/en/study_program/...`).

Confirmed and published for September 2027:

| | KTU | MRU |
|---|---|---|
| Applications open | 15 Oct 2026 | 1 Nov 2026 |
| Non-EU deadline | 31 May 2027 | 1 June 2027 |
| Application fee | €100 | €100 (non-EU) + €50 registration on acceptance |
| Tuition (current published) | €3,250–€4,201 bachelor's, €4,690–€5,641 master's | €3,250–€4,200 bachelor's, €3,518–€4,690 master's |
| English | B2 bachelor's (IELTS 5.5 / TOEFL 75), C1 master's (IELTS 6.0 / TOEFL 85) | B2 (IELTS 5.5–6.5, TOEFL 72–94, PTE 59–75, Duolingo 100–125) |
| Entrance test | OMPT-A/D, 75% minimum, taken by 1 April, ≤2 attempts — country list confirms per programme | **OMPT mandatory for Bangladesh** (stated in MRU's own country table) |

Explicitly flagged rather than invented: KTU's 2027/28 fee table, its Bangladesh OMPT country
list, MRU's 2027–28 tuition, and MRU's Alim / Diploma-in-Engineering exclusions (which MRU states
positively).

### What was added for EHU

European Humanities University (EHU, `european-humanities-university`) is the 12th
university and the first institution in the guide whose Bachelor's English floor is
**A2 rather than B2**. Four things had to be modelled honestly:

- **No application fee exists.** EHU publishes no application or registration fee
  anywhere — admissions pages, calendar, financial conditions, both institutional
  rules PDFs. `feeSummary` says "No application fee published" rather than leaving
  the field blank, which would read as "not researched".
- **A2 at Bachelor's, B2 at Master's.** The engine's `cefr` type only allowed B2
  and C1, so it was widened to include A2. Rounding EHU up to B2 would have barred
  applicants the university admits; silently widening without recording it would
  have hidden that the lowest published threshold in the guide exists. H4 pins both
  levels; H5 checks that a low floor still does not act as a waiver.
- **OMPT is unmentioned, not waived.** Several third-party sites assert EHU
  "requires no OMPT". No EHU page says that, so the institution uses the shared
  `silence()` helper — `unconfirmed`, with the standing note that silence is not a
  formal exemption. H3 guards it.
- **The Bangladesh route is EHU's own country list**: HSC plus transcript and SSC
  plus transcript, and at Master's a confirmation of study period and degree sent
  directly from the awarding university to admission@ehu.lt. That list is a Google
  Document rather than a page on EHU's domain and is undated — recorded with an
  `earlier` caveat so the limitation travels with the claim.

Also worth knowing before advising a student: most EHU humanities teaching is in
**Russian**. English-taught Bachelor provision on the 2026 list is limited to
Informatics, Visual Design and Game Creation.

---
### What was added for KSU

**Kazimieras Simonavičius University (KSU)** — Vilnius, private, slug
`kazimieras-simonavicius-university`. Sources: `apply.ksu.lt` (its DreamApply international portal:
application overview, 2027/28 programme catalogue and every programme page), plus
`ksu.lt/en/admission-2027/`.

Everything below is what KSU has published for the **Fall 2027/28** cycle:

| Item | Published detail |
|---|---|
| Application fee | €250 non-refundable, paid by Flywire once the admissions team invites the applicant forward. Reduced €100 for Lithuanian applicants |
| Applications open | 5 Nov 2026 (Business Management, Aviation Management, Communication and Digital Media); 1 Dec 2026 (Fashion Business and Communication, Film Business Management); 15 Oct 2026 (MA Fashion Management) |
| Deadline | 1 March 2027, 23:59:59 EET — the same date on every open programme |
| Studies begin | 1 October 2027 |
| Bachelor's entry | Completed secondary education **plus** final-year exam proof in Mathematics and one other subject (Math replaceable by science/IT/commerce). Communication and Fashion instead require two subjects of choice |
| Master's entry | Undergraduate diploma in the named fields (Management, Business and other Social Sciences; Communication for Strategic Communication Studies) |
| English | Bachelor's: a certificate is **optional** — English is assessed in the recorded interview. Master's: diploma-supplement English grade 8+, or any B2+ certificate/test (IELTS/TOEFL named as examples). **No numeric band is published at either level** |
| Tuition | €2,450/semester (BA Business Management, Communication, Fashion, Film); €6,000/year (BA Aviation); €4,000/semester (MA Aviation); €3,450/semester (MBA); €9,300/programme (MA Organizational Innovation, MA Strategic Communication); €7,800/programme (MA Fashion) |
| Payment schedule | The **first payment must cover three semesters (1.5 years)** on the semester-priced bachelor's programmes, or the full programme fee on the 1.5-year master's — required before acceptance and before KSU will support a TRP application |
| Study gap | 1–5 years generally acceptable; longer is treated as an academic risk factor that can stop processing |
| OMPT | **Not mentioned anywhere** — recorded as `unconfirmed`, never as an exemption. The only maths element is the final-year Mathematics exam proof |

Recorded as **unconfirmed rather than invented**: KSU's country-specific requirements page is served
behind a security check that returned HTTP 454 to this build, so no Bangladesh-specific document list
or HSC GPA threshold could be read. KSU's programme pages publish no numeric grade minimum for
foreign qualifications either, so the profile says so in writing instead of quoting a number.
The Admission 2027 page also shows a €200 fee figure in one block, which conflicts with the €250 on
the portal and every programme page — that conflict is recorded, not resolved by guessing.

KSU's English route is the one genuinely unusual finding here: it is the first institution in this
guide where a **Bachelor's applicant can be admitted without any English certificate at all**, because
KSU assesses English inside the mandatory recorded interview. The profile states that explicitly —
and also states that this is an assessment, not a waiver a student can rely on in advance.

### English Test Alternatives

A second, purpose-built layer sits on top of the eight research rows:
`src/lib/english-alternatives.ts` holds one verified English profile per institution, keyed by the
same slug, and `src/lib/research.ts` attaches it as `institution.english`. There is no parallel
university model — the directory filter and the profile section read from this single source, so
counts and labels can never disagree.

```ts
{
  moiAccepted: "accepted" | "conditional" | "not_accepted" | "unconfirmed",
  moiConditions?: string,                       // the exact condition, when there is one
  internalEnglishTest: { available, name?, fee?, format?, minimumLevel?, notes? },
  alternativeEnglishCertificates: [...],        // never IELTS / PTE / TOEFL
  englishRequirementNotes: string,
  englishRequirementSource: SourceKey,          // key into `sources`
  englishRequirementVerifiedAt: "2026-11-16",
  englishRequirementStatus: "officially_confirmed" | "programme_specific" | "previous_intake"
                          | "not_officially_confirmed" | "conflicting",
}
```

Published IELTS / PTE / TOEFL bands live next to it in `standardScoresBySlug` and are shown verbatim.

**Classification counts (recomputed from the data, 18 November 2026):**

| Filter option | Institutions | Which ones |
|---|---|---|
| MOI Accepted | **8** | Accepted: VMU, KVK. Conditional: VU, VILNIUS TECH, ISM, KTU, MRU, **KSU** (LIK publishes no MOI rule) |
| University Internal English Test | **9** | KTU (free), MRU (free), VIKO (free), ISM, **KSU (recorded interview)**, **VBC (€50 Oxford placement test)**, Kauno kolegija (€45), Alytus (€45), SMK (€50) |
| Alternative English Certificate | **16** | Duolingo, LanguageCert IESOL, Cambridge, EF SET, EnglishScore, IGCSE |
| Any of the three | **19** | the union of the above |

**Explicitly *not* accepted:** LSU, LCC, Kauno kolegija and its Alytus faculty refuse an MOI
certificate as proof of English — they are shown as "Not accepted", never as unknown.
**Not officially confirmed:** VDA, LBC, Utenos, SMK, VCD, VIKO, Panevėžio, Šiaulių, ILK,
Kolpingo, LCSS. LCSS is a research institute without its own degree intake. VBC is no longer in this
list: its admission page publishes the exact accepted-certificate table, the €50 Oxford Online
Placement Test it runs itself, and the B2 preparatory-course route (see below).

**VBC (re-verified 17 November 2026).** The English profile was previously an approximate
CEFR-to-score mapping because only "B2" had been read from a programme page. VBC's Admission page and
FAQ actually publish the whole table: Cambridge B2 First / B2 Business Vantage, IELTS Academic
5.5–6.5, Pearson PTE **Level 3 (B2)**, TOEFL iBT **60**, TOEIC 785, LCCI Level 2/3 — plus the
**€50 Oxford Online Placement Test** VBC runs online, and one semester of the AEPP (**€1,700**, not
the €3,400 previously recorded) for applicants below B2. Two corrections followed: **Duolingo is not
on VBC's list**, so its invented Duolingo 105 and a guessed TOEFL 72 were removed, and VBC now shows
as having its own English test.

**VMU also accepts the EnglishScore (18 November 2026).** Vytautas Magnus University's own
admission FAQ publishes *"EnglishScore 400–499 (CoreSkills)"* in the B2 list — the same band it
applies to Duolingo 100–125 and IELTS 5.5–6.5, at both Bachelor's and Master's level. It is now
recorded in the facts, in `entryRules` (`englishScore: 400`) and in the alternative-certificate grid.

Reading that FAQ also exposed certificates our VMU row was silently missing, all now recorded:
Cambridge FCE and BEC Vantage 161–180, Michigan ECCE 650+, PTE General Level 3, TOEIC 785 (L&R) /
310 (S&W), Cambridge IGCSE English First or Second Language at grade B, and TOEFL PBT 534–633. The
FAQ also states plainly that VMU offers **no preparatory programme and no English admissions test**,
so a B2 certificate or an MOI is required with the application.

**LIK and the British Council EnglishScore (17 November 2026).** Lietuvos inžinerijos kolegija
(`lik.tech`) was not in the dataset at all — note that it is a *different* institution from ILK,
St. Ignatius of Loyola College, which already listed EnglishScore. It is now a full profile, and its
Degree Studies page publishes the EnglishScore acceptance directly:

| Test | LIK minimum |
|---|---|
| Academic IELTS | 5.5 overall |
| Pearson PTE Academic | 59 |
| TOEFL | 72 |
| CAE | 160 |
| **British Council EnglishScore** | **400** |

Everything else the profile now records, from the same page and the 2026 admission-procedure PDF:
a 7.5/10 (65%) entry score averaged over Mathematics, English, Physics and Chemistry/IT — with
Biology and Geography added for Environmental Engineering — the college's own **mathematics test at
70%**, a mandatory English interview, **€4,000/year** tuition, a **15 April** deadline with **no
spring intake**, and two years of tuition payable before the residence-permit stage.

One discrepancy is recorded rather than smoothed over: the formal admission-procedure PDF lists only
IELTS, PTE, TOEFL and CAE, and does **not** name EnglishScore. The Degree Studies page does, and it is
the more specific and more recent statement, so EnglishScore 400 is marked accepted with the
discrepancy documented in the fact itself.

**Diploma routes, audited college by college (17 November 2026).** Every college's diploma
status was re-checked against its own pages, so no college is left at "awaiting confirmation":

| College | Route | What the college publishes |
|---|---|---|
| SMK | Accepted | diploma listed as an entry document |
| Vilnius Business College | Accepted | "certificate of secondary education or diploma"; 60% overall, 70% English + 70% one subject |
| Kauno kolegija (incl. Alytus Faculty) | Accepted | "If you have a 4-year Diploma in Engineering qualification, you are eligible for admission to higher education in engineering" — Bangladesh HSC GPA ≥ 3.50 otherwise |
| LTVK, Utenos, VCD, VIKO, KVK, Panevėžys, Šiauliai, ILK, Kolpingo, LIK | Conditional | the document class is a diploma/qualification and admission turns on academic recognition, not on a named school-leaving certificate |
| LCSS | Not applicable | no bachelor's intake |

The important distinction this audit produced: a *conditional* route is not a hidden "yes". It means
the college accepts a qualification document in principle but the decision is a recognition
decision, so the profile names the threshold where one exists (Kolpingo 55% CGPA, Šiauliai
competitive score 2.0/10, ILK 46% exam average, KVK 50% in the required subject) and says what to
ask the admissions office where one does not.

Two results worth calling out because they contradict the usual agent advice:

- **KVK accepts an MOI certificate** and states the Duolingo test is *not* accepted
  (EF SET 41–50, LanguageCert B1 and EnglishScore 317 are).
- **Alytus College is now a faculty of Kauno kolegija**, so Kauno kolegija's stricter rule
  (MOI refused, €45 Cambridge placement test) applies there too.

A "conditional" MOI verdict means the institution accepts English-medium prior study but attaches
conditions; it is never rendered as a general acceptance. Standard tests are listed in their own
row above the alternatives grid so they can never be mistaken for an alternative.

**Files:** `src/lib/english-alternatives.ts` (data + helpers), `src/components/english-alternatives-profile.tsx`
(profile section), `src/components/university-directory.tsx` (filter + card chips),
`src/app/globals.css` (`.english-*` blocks), `src/app/universities/[slug]/page.tsx` (section + anchor).

### OMPT requirement table — with / without

A third single-source layer sits beside the English profiles: `src/lib/ompt.ts` holds one verified
OMPT record per institution, keyed by the same slug. The directory filter, the card chip, the
`omptSummary` line in the card footer and sidebar, the profile panel, and the eligibility engine all
read from it — so a count in the UI can never disagree with a verdict in a report.

```ts
{
  status: "required" | "programme" | "unconfirmed" | "not-applicable",
  minimumPercent?: 75,                 // only when the institution publishes a score
  versions?: ["A", "D"],               // only when it names the versions
  alternative?: "…",                   // a published assessment that is NOT OMPT
  exemptProgrammes?: ["…"],            // programmes verified as OMPT-free
  listIncomplete?: "…",                // institution's own list omits a required programme
  verifiedOn: "2026-11-17",
  note: "…",                           // the sourced rule, in full
}
```

**Classification (recomputed from the data, 17 November 2026):**

| Filter | Institutions | Which ones |
|---|---|---|
| **With OMPT** | **6** | VU (by programme, from 55%), VILNIUS TECH (≥60% / ≥50%), VMU (by programme, from 55%), KTU (A/D, 75%), MRU (A/D, 75%), KU (OMPT-A, 55%) |
| **Without OMPT** | **21** | 6 universities + 15 colleges |

Two rules were applied rather than assumed:

- **Silence is not an exemption.** 20 institutions publish no OMPT rule at all (KSU, LIK and EHU among them); they are recorded as
  `unconfirmed`, counted under *Without OMPT* (no published obligation) and never rendered as
  "OMPT not required". The profile panel says so in writing. EHU is the newest of the 20 — and the one where third-party sites most confidently assert an exemption EHU never published.
- **An exemption must be named programme by programme.** VMU's 2027 OMPT chart marks five
  programmes `NOT REQUIRED` — BA Music Production, BA Performing Arts, MA Choreomundus,
  MA Social Anthropology and MA Performing Arts. That is the institution stating an exemption, which
  is different from staying silent, so it is recorded in `exemptProgrammes` and the eligibility engine
  clears the OMPT check **only** when the student's stated subject matches one of those rows. Every
  other VMU programme keeps the requirement, and an unstated subject never gets the exemption.
- **An official list can be wrong, and absence from it proves nothing.** VU publishes a real list
  of OMPT programmes, which makes it tempting to treat "not on the list" as "no test needed". That
  would be unsafe: **MA Software Engineering is absent from the list, yet its own page requires
  OMPT-E at 70%** and says the committee only invites an applicant to interview after that result
  arrives. So VU carries a `listIncomplete` flag, and only the twelve programmes whose own pages were
  checked individually are recorded as exempt — BA Medicine, Dentistry, Nursing, Bioinformatics,
  Light Engineering; MA Informatics, Financial and Actuarial Mathematics, Laser Physics, Laser
  Technology, International and European Law, International Cybersecurity, Arqus European Studies.
  The panel says "do not read a missing programme as exempt" in as many words. K2, K3 and K10 guard
  this.
- **A published alternative is never called an exemption.** LSU and ISM run their own maths
  assessment, LCC adds a Skills and Knowledge Test, VDA/VCD use a portfolio, VBC/SMK an interview,
  KVK a competitive-score weighting. Those are recorded in `alternative` and the engine keeps any
  real OMPT obligation open.

`npm run test:eligibility` asserts the 5 / 19 split, that no record is silently `"none"`, and that a
minimum score exists only where one was published.

### Eligibility engine: any-type qualifications, any-type assessments, automatic gap

`src/lib/student-profile.ts` replaces the engine's fixed SSC → HSC → Diploma → Bachelor slots with
two open lists, so a student can record **any qualification type** and **any entrance assessment**:

- `qualificationLabels` — SSC/O-Level, HSC/A-Level, Alim/Fazil, separate O-Level, separate A-Level,
  Diploma, Bachelor, Master, or a free-text "other".
- `assessmentLabels` — OMPT (with version), an institution's own entrance test, a state/board
  examination, SAT, ACT, portfolio, interview, or "other".

The research rules are unchanged and still enforced by tests:

1. **No cross-scale conversion.** A percentage rule is only ever measured as the student's own
   result ÷ the student's own scale maximum. An HSC GPA of 4.50/5.00 matches a 60% rule; an
   O-Level grade of 7/9 does not become an HSC GPA, so VU's HSC-4.50 rule stays unmet.
2. **A published HSC rule only reads an HSC-scale award.** `hscGpa5` looks at the HSC row (or an
   A-Level row explicitly on a 5.00 scale) and nothing else.
3. **Unknowns never upgrade.** The existing downgrade rule applies to the new fields too.

**Passing-year auto gap.** Each qualification carries a `passingYear`. The engine takes the latest
one and derives the gap to September 2027 (`derivedGapYears`); the form shows the working
("Latest passing year 2024 → September 2027, so the study gap is 3 years"). An explicit override is
available, and how it was decided is shown in the form and the report (`auto` / `override`).
A gap that cannot be derived is **not** treated as zero: institutions that publish a limit are
noted, never passed or failed on a figure the desk does not have.

**Any-type assessments.** A recorded OMPT result is checked against the institution's own published
rule — version and score (`checkOmptResult`). OMPT-D 80% satisfies KTU; OMPT-D 60% stays open;
OMT-C is rejected because KTU names only A and D. Any other assessment is recorded as evidence and
the report says in as many words that it is *not* an OMPT certificate, so an own test never
silently fills an OMPT obligation.

**Files:** `src/lib/ompt.ts` (OMPT table + checks), `src/lib/student-profile.ts` (open model + gap),
`src/lib/eligibility.ts` (engine), `src/components/eligibility-tool.tsx` (form + report),
`src/components/ompt-panel.tsx` (profile panel), `src/components/university-directory.tsx`
(with/without filter + chips), `src/app/globals.css` (`.ompt-*`, `.el-row*`, `.el-gap-*`, `.el-tally`),
`scripts/eligibility-features.check.ts` (129 acceptance checks), `src/lib/action-plan.ts` (the ordered plan).

---

### Qualification backgrounds and streams (A9)

A qualification row now records *what the student studied*, not only *what level they reached*.
A student can say "SSC in Science", "HSC in Business Studies", "Diploma in Mechanical Engineering"
or "BSc in Computer Science", and the same for masters level.

- `streamOptions` in `src/lib/student-profile.ts` — **102 options** across nine types:
  SSC 5, HSC 5, Alim/Fazil 2, O-Level 3, A-Level 4, Diploma 23, Bachelor 49, Master 10, Other 1.
  The list is deliberately longer than the handful of examples in the request (science,
  humanities, commerce, BBA, BSc CS, EEE, mechanical) so it reads as exhaustive; every type ends
  with an "Other …" entry plus a free-text field, so a student is never blocked by a missing option.
- Diploma streams cover Civil, Electrical, Electronics, Mechanical, Computer, Automobile,
  Construction, Textile, Chemical, Agriculture, Fisheries, Livestock, Forestry, Medical, Nursing,
  Pharmacy, Business, Accounting, Marketing, Tourism, IT and Design.
- Bachelor streams cover BBA/BCom variants, the BA family, BSc CS/SE/IT/Data, EEE, Electrical,
  Mechanical, Civil, Chemical, Industrial, Textile, Automobile, Aeronautical, Architecture, the
  science family, Pharmacy, Nursing, Agriculture, Environmental, LLB, B.Ed, B.Arch, MBBS,
  Design and Journalism.

Two rules keep this from becoming a hidden upgrade path:

1. **A stream describes the student, never the institution.** It is used only to *find* the
   programme the student names; the verdict still comes exclusively from the institution's
   published `entryRules`. S5 asserts this.
2. **Streams never rewrite a grade scale.** `defaultMaxGrade`, the HSC-scale rules and the
   no-cross-scale-conversion rule are untouched, so adding a stream cannot move a verdict either
   way on its own.

`eligibility.ts` passes the recorded stream words into `subjectMatchFor`, so a programme named
"Software Engineering" matches `BSc — Software Engineering` and a "Physiotherapy" programme
matches `BSc — Physiotherapy`, without loosening the grade checks. `disciplineOf()` buckets each
stream (`science`, `humanities`, `business`, `engineering`, `it`, `health`, `design`, `law`,
`education`, `agriculture`, `other`); engineering and IT are kept apart on purpose, so
`Diploma in Electrical Engineering` and `BSc — Computer Science` do not collapse into one another.

**Taxonomy in the enquiry pipeline.** `src/lib/validation.ts` accepts **18** qualification labels
(SSC, O-Level, HSC, A-Level, Alim, Fazil, Diploma, Diploma in Engineering, Bachelors, BBA, BSc,
BEng, LLB, MBBS, Masters, MBA, MSc, Other) — validating at 40 characters instead of 20 so
"Diploma in Engineering" is not truncated into an invalid value. `src/components/apply-form.tsx`
offers the same 18 labels with per-label group hints. The stored `student_education` rows now carry
a `discipline` column.

**Migration required:** `supabase/migrations/0003_education_taxonomy.sql` replaces the anonymous
`qualification` CHECK with a named 18-value constraint and adds `discipline` + an index. Until it
is run against the Supabase project, an application that uses one of the new labels is rejected by
the database (the CHECK still lists the original six). The page itself is unaffected — `/apply`
has no form of its own.


---

---

### Content refresh (17 November 2026)

The site-wide "last researched" date had drifted. It is now `VERIFIED_ON` in
`src/lib/research.ts` (17 November 2026), and every page imports it rather than
repeating a literal — `/eligibility` had its own hardcoded copy, which is how it
went stale while the rest of the site moved on.

Two claims on the homepage were also wrong and are fixed:

- **"OMPT is confirmed at only three universities"** — the OMPT table has five
  institutions with a published obligation (VU and VMU per programme; VILNIUS
  TECH, KTU and MRU as a requirement). The card now states the real count and
  keeps the rule that silence is never an exemption.
- **The "NEW IN THIS EDITION" block** still announced KTU and MRU, which have
  been in the guide for several editions. It now announces what actually
  changed: the ordered action plan, the stream/discipline taxonomy, and the
  EnglishScore acceptance map including Vilnius University's refusal.

Per-institution dates are recorded where a profile was re-checked after the
baseline: VMU and KTU 15 November, LIK 16 November, KSU 17 November. The
institution's own `verifiedOn` wins wherever a per-institution claim is made.

---
### The action plan and the AI briefing

The engine answers "is this institution a yes?" correctly but unhelpfully: with a
strong applicant it still returns 20 unverified and 5 conditional rows, and the
report's "Missing requirement" column mixed three different things into one list —
things to **do**, paperwork to **prepare**, and statements about the institution's
own rules. That last group can never be completed, so an institution whose only
remaining line was a caveat could never reach "eligible" no matter what the student did.

`src/lib/action-plan.ts` separates them and ranks what to do first:

- `classifyRequirement()` sorts every requirement into a category, falling back to
  **caveat** for anything that does not read like an instruction ("Only final
  (not provisional) diplomas are accepted", "SKVC makes the final eligibility
  decision", "Apply through Kauno kolegija").
- `buildActionPlan()` orders the rest by leverage. `unlocks` counts an institution
  only when a step's category is the **last** thing standing between it and
  "eligible" **and** the row is `conditional` — an `unverified` row is blocked by an
  unpublished rule, so no document resolves it. P3 and P4 assert this against the
  engine's own output.
- Caveats are shown, collapsed, as "conditions you cannot change". They are never
  presented as tasks and never promoted into a verdict.

**The AI layer explains; it never decides.** `src/lib/ai-narrative.ts` and
`POST /api/narrative`. The browser posts the student profile only; the server
re-runs the engine, builds a fact sheet from its output, and asks OpenAI for a
180–260 word briefing. `verifyNarrative()` then rejects the result unless it
agrees with the engine:

| Guard | Rejects |
|---|---|
| Sourced numbers | any figure not present in the fact sheet (a fabricated IELTS/CGPA threshold) |
| Verdict integrity | "you are eligible / guaranteed" when the engine found no verified yes |
| Unverified integrity | describing unverified options as "all confirmed" or "safe" |
| OMPT silence | "not required", "waived", "exempt" wherever the fact sheet is silent |
| Length | anything too short to be a briefing |

Failures are silent by design: no key, a timeout, a non-200, or a rejected
narrative all fall back to the deterministic plan, and the report says so. An AI
outage never takes the eligibility check down, and a fluent paragraph never
overrides a sourced verdict.

`GET /api/narrative` reports `{ configured }` so the UI only offers the briefing
when a key exists. Configuration: `OPENAI_API_KEY` (required to enable),
`OPENAI_MODEL` (default `gpt-4o-mini`), `OPENAI_BASE_URL` (for a proxy or
regional endpoint).

---
## 7. Admission enquiry (`/apply`)

`/apply` is deliberately **one thing**: a QR panel that puts a student in front of a real
counsellor. It contains no form of its own.

- Large, high-contrast QR at a fixed 240 px (200 px on small screens) as the scan target, generated
  from the same URL the printed artwork encodes:
  `https://app.leadsnimble.com/go-abroad-bd/f/admission-inquiry-online`
- The Go Abroad BD poster beside it as the visual anchor (WebP 141 KB + JPG fallback, served from
  `public/qr/`; the 5 MB PNG is kept as the print master and is not loaded by the page).
- A visible text fallback link for desktop visitors, who cannot scan their own screen.
- Plain `<img>` rather than `next/image` for the QR: the optimiser can alter the module pattern.

All existing "Apply" links (header, footer, homepage, `/diploma`, `/eligibility`, the report
footnote, `/s/[slug]`) keep their labels and land on this panel.

**The in-house application form is retired from the page.** `src/components/apply-form.tsx` and the
`/api/applications*` routes remain in the codebase but are no longer reachable from the UI, so
nothing new reaches the `/admin` pipeline. Existing applications, notes, status workflow, audit
history and CSV export all keep working from the `/admin` desk. Re-enabling the form is a matter of
rendering `ApplyForm` on a page again — the validation, store and database layers are untouched.

Because submissions are now collected by the enquiry system, `/privacy` carries a short note saying
where the form lives and that this site no longer stores application forms or uploaded documents.

**Assets:** `public/qr/admission-poster.png` (print master) and
`public/qr/admission-poster-web.png` (what the page loads). Both are verified by
decoding the QR out of the finished artwork, not just out of the source image —
the code sits inside the poster, so only a decode of the whole file proves the
composite survived compression.

> **The URLs are not interchangeable.** `/admission-inquiry` and
> `/admission-inquiry-online` are two different LeadsNimble forms. The site, the
> text fallback link and the poster artwork all use `-online`; the earlier
> printed posters still carry the short one, so both have to keep working until
> those are re-printed.

> Regenerate the QR with the same URL only. Changing it silently breaks every printed poster.

## 8. Admin workflow

`/admin` (staff only):

- eight counters: total, new, under review, documents pending, eligible, with universities,
  offers, rejected;
- filter by status, university, free text (name, reference, email, phone);
- open a record: contact, academics, English, preferences, documents (signed links), status
  change, notes, history, consents;
- CSV export respects the active filters and neutralises spreadsheet formula injection;
- research status board listing every profile with a stale section.

Statuses: `New → Under Review → Documents Required → Eligible / Not Eligible → Ready to Apply →
Application Submitted → Offer Received → Visa Processing → Visa Approved / Visa Refused → Closed`.

---

## 9. Shareable shortlists

Students save institutions in the browser as before. **Share this shortlist** on `/shortlist` now
POSTs the list to the server and returns a permanent link (`/s/abc123`):

- works across devices, browsers and offices — nothing depends on `localStorage`;
- public visitors get a read-only page;
- the edit token is stored only in the owner's browser and is never placed in the URL;
- `PATCH /api/shortlist/[slug]` returns 401/403 without the token.

---

## 10. Deployment (Vercel)

1. Push the branch: `git push origin feat/ktu-mru-apply-admin`.
2. In the existing Vercel project, set the environment variables from §3 for **Production** and
   **Preview**.
3. Deploy: Vercel builds with `npm run build`; `vercel.json` adds security headers for `/api`,
   `/admin` and `/s`.
4. After the first deploy check:

   ```bash
   curl -s https://<your-domain>/api/health
   # {"ok":true,"database":"supabase","documents":"supabase-private-bucket",...}
   ```

   `"database":"disabled"` means the Supabase variables are missing — the site still renders, but
   applications would be written to a local file that does not persist on serverless hosts.
5. Create the first `admin_users` row (§4.3) before trying `/admin/login`.

### Branch strategy

- `main` stays the production branch.
- Work happens on `feat/ktu-mru-apply-admin` (and any follow-ups), merged only after
  `npm run verify` and a manual pass through the checklist in §12.

---

## 11. Scripts

```bash
npm run dev         # dev server
npm run build       # production build
npm run start       # serve the production build
npm run lint        # eslint
npm run typecheck   # tsc --noEmit
npm run check:db    # run migrations against embedded Postgres
npm run test:eligibility  # 129 checks over the OMPT table, open profiles, streams, the action plan and the AI guard rails
npm run verify      # typecheck + lint + build
```

---

## 12. Testing status

Verified on 15–16 November 2026 (English Test Alternatives added 16 November) against a production build (`npm run build` + `npm run start`)
in local mode, plus real PostgreSQL DDL for the migrations.

| # | Test | Result |
|---|---|---|
| 1 | Homepage renders, counters show 27 / 12 / 15 | Pass |
| 2 | Directory search & filters | Pass (unchanged component) |
| 3 | KTU profile (dates, fees, OMPT, sources, status panel) | Pass |
| 4 | MRU profile (Bangladesh table, OMPT, exclusions) | Pass |
| 5–9 | Programme spotlight, methodology, shortlist, privacy, eligibility notes | Pass |
| 10 | `/apply` renders the QR panel: QR + poster + fallback URL, no form markup | Pass (structure checked in the rendered HTML) |
| 11 | Server validation rejects bad name/email/phone/consent → 422 | Pass |
| 12 | Document upload accepts PDF, rejects .exe → 415 | Pass |
| 13 | Application persisted with education/English/preferences rows | Pass |
| 14 | Duplicate submission blocked → 409 | Pass |
| 15 | `/admin` without session → 307 redirect to `/admin/login` | Pass |
| 16 | Admin API without session → 401 | Pass |
| 17 | Staff login (correct / wrong password) | Pass |
| 18 | Status change + automatic history entry | Pass |
| 19 | Internal note stored | Pass |
| 20 | CSV export, filtered, formula-injection safe | Pass |
| 21 | Shared shortlist create / public read / 401 without token | Pass |
| 22 | Migrations run clean; consent constraint + audit trigger fire | Pass |
| 23 | Production build, all 24 routes | Pass |
| 24 | Mobile layout | Reviewed at 650/760/820 px breakpoints in CSS; manual device pass recommended |

### English Test Alternatives — acceptance tests

Run against the production build with a headless Chromium (`node scripts/english-alternatives.test.mjs`,
requires `npm run start` on port 3100 and `playwright` installed locally). **11/11 pass.**

| # | Test | Result |
|---|---|---|
| E1 | Exactly three multi-select options are rendered | Pass — MOI Accepted / Internal Test / Alternative Certificate |
| E2 | Per-option counts are computed from data | Pass — 9 / 10 / 17 |
| E3 | MOI Accepted alone → 9 institutions | Pass |
| E4 | Two options selected → union of 11, shared institutions counted once | Pass |
| E5 | Active-filter indicator + clear-all button appear | Pass — "2 of 3 selected" |
| E6 | Clear-all restores all 27 institutions | Pass |
| E7 | English filter combines with the city filter | Pass — Vilnius-only subset |
| E8 | Alternative-certificate result (17) and no IELTS/PTE/TOEFL anywhere in the alternative lists or chips | Pass |
| E9 | 390 px mobile: single column, no horizontal overflow | Pass |
| E10 | Profile section renders with anchor nav, IELTS/PTE/TOEFL bands, alternatives, "Last verified" | Pass |
| E11 | A conditional policy is labelled "Conditionally accepted", never as a general acceptance | Pass — MRU |

### Queued eligibility features — acceptance checks

`npm run test:eligibility` (bundles `scripts/eligibility-features.check.ts` with the project's own
esbuild, then runs it in Node). **119/119 pass** (87 Bangladesh checks + 14 Pakistan checks: PK1–PK14
cover the 27×16 field structure, the four verification labels, official-host sources, the four
published grade floors, the Aqsa Haq test profile, verified-only failures, the English comparison
rows, the three document tiers, the legalisation flow, nav + canonical pending line, no Bangladesh
rule leakage into the Pakistan engine, the ten priority deep dives, the institution-photo reuse on
Pakistan cards and profiles (PK13), and the hidden empty sources block on the LCSS record (PK14);
+ 16 Germany checks: DE1–DE16 cover the 14/39+79/31/10 dataset counts, normalization (mapped
institutions, unique slugs, source URLs), honesty-label survival, HSC-only →
Conditional-with-Studienkolleg (never blocked by HZB), CGPA 3.70/4.00 → ≈1.5 with the visible
pass-grade assumption, IELTS 6.5 meeting 6.0/6.5 but flagged short of C1 (7.0), MOI country-list
rows showing "Bangladesh NOT included", the report structure (action plan → four groups →
conditions you cannot change → disclaimer), the seven routes + 14-SSG profiles, deadline
urgency/early flags, the three fee categories with no €0 tuition, the destination switcher +
footer disclaimer, the nav/home destination links (DE13), the four CSS country flags (DE14), the
14 credited German campus photos on cards, profile banners and `/credits` (DE15), and the rule
that no institution detail may carry a future verified date (DE16); + 2 visual checks VIS1–VIS2
for flag coverage across the nav, footer, badge and every hero eyebrow).

### Campus photographs

Every institution carries a real photograph of itself, shown on its directory card and
as a banner on its profile page. Photographs are third-party material, so the path, the
alt text, the named credit and the source page live together in one table
(`institutionPhotos` in `src/lib/research.ts`) and `withEnglish()` attaches the matching
entry to each institution:

```ts
type InstitutionPhoto = { src: string; alt: string; credit: string; sourceUrl: string };
```

The fourteen German institutions use the same pattern in `GERMANY_PHOTOS`
(`src/lib/germany/photos.ts`), whose entries add a `provider` field (Wikimedia, official
university or public portal — never a stock-agency preview). DE15 keeps the registry, the
files under `public/images/institutions/germany/`, the card/banner rendering and the
Germany section of `/credits` in lockstep.

Three things follow from that, and K13–K15 guard them:

- the card, the profile banner and `/credits` all read the same table, so a picture
  cannot appear on the site without its credit appearing on the credits page;
- `photo` is optional in the type so a missing image degrades to the monogram rather
  than rendering an empty box, but the checks assert that all 27 are present;
- images are shipped at 1600×900 (or the source's native size when smaller), 16:9
  cropped, progressive JPEG at quality 80 — about 3.2 MB for all 27. `next/image`
  downsizes per placement, so cards do not download the full file.

### Directory card anatomy

The card is one component (`InstitutionCard`) with four bands, in this order:

1. **photo band** — the campus photograph, with the University/College pill and the
   save button floating over it (the save button becomes a round glass control so it
   stays legible on any photo);
2. **body** — one meta row (city · subject areas · research status), the name, a
   three-line description, then a two-up fee/deadline panel;
3. **fit row** — English evidence under an explicit `English` label;
4. **footer** — the single OMPT line, tinted by status, next to `View research`.

Two rules came out of the redesign and K16–K18 enforce them. The OMPT position is
stated **once** per card (it used to appear as a chip *and* in the footer, saying the
same thing in two different styles), and English evidence is a labelled row rather
than four separately-bordered badges with no heading. An institution with no published
English alternative shows one plain "No English alternative published" chip instead of
three absences.

| # | Test | Result |
|---|---|---|
| O1–O3 | Every institution has an OMPT record; 6 with / 21 without; silence is `unconfirmed`, never `"none"` | Pass |
| O4–O7 | A minimum score exists only where published; KTU 75% A/D, MRU mandatory, VMU programme floor 55% | Pass |
| O8–O13 | OMPT-D 80% passes KTU, 60% fails, OMPT-C rejected; KU's published OMPT-A 55% rule passes/fails on score and version; KSU silence stays unconfirmed | Pass |
| Q1–Q5 | Alim-only, A-Level-only, O-Level-only and custom "other" profiles all assess; no cross-scale conversion | Pass |
| A1–A3 | Recorded OMPT satisfies KTU; missing OMPT keeps it conditional; an own test is never substituted | Pass |
| G1–G7 | Latest passing year wins, 2024 → 3 years, override wins, unknown gap is not zero, 9-year gap flags MRU | Pass |
| D1–D2 | Legacy flat fields still work and agree with the open list | Pass |
| D5–D6 | Kauno kolegija's published 4-year Diploma in Engineering route passes; every college has a resolved diploma route | Pass |
| E1–E4 | EnglishScore appears only where an institution publishes it; VMU's 400 floor is judged both directions; Vilnius University is never treated as accepting it | Pass |
| S1–S5 | Every stream option resolves to a label and a discipline; codes are unique per type; engineering and IT stay apart; a written-in stream survives; a student's own group never becomes an institution rule | Pass |
| T1–T2 | Every qualification label the form offers is accepted by server validation; the diploma-in-engineering and degree names the user asked for are all present | Pass |
| P1–P5 | Caveats are split out of the to-do list; no caveat becomes a step; "unlocks" never counts an unverified institution; the promised count matches what the engine actually does; the headline names a real next action | Pass |
| N1–N4 | A fabricated threshold is rejected; a faithful briefing passes; an unverified institution sold as eligible is rejected; OMPT silence read as a waiver is rejected | Pass |
| K1–K12 | VU's verified no-OMPT programmes are recorded; its official list's incompleteness is recorded with the counter-example; MA Software Engineering keeps its requirement; a verified programme clears the check; level suffixes don't block matching; VU still requires OMPT generally; unverified programmes are never exempted; the summary says "verified exempt"; an incomplete list is never confused with a published NOT REQUIRED chart; a shared word never grants an exemption; word-form differences still match; no internal field name leaks into student-facing OMPT copy | Pass |
| K13–K15 | All 27 institutions carry a campus photograph; every photograph has a credit, an https source page and descriptive alt text; every referenced image file exists on disk | Pass |
| K16–K18 | The directory card states the OMPT position once; English evidence sits in a labelled row rather than an unlabelled badge stack; the photo band + body structure survives and the emblem is not printed twice | Pass |
| J1–J8 | VMU's five NOT REQUIRED programmes are recorded as exemptions; an exemption is distinct from silence; choosing an exempt programme clears the check; the exemption never leaks to a required programme; an unstated subject keeps the requirement; an unlisted programme is never force-matched; no other institution inherits it; the summary line says programmes differ | Pass |
| H1–H7 | EHU carries a sourced profile; its absent application fee is stated as absent; its OMPT silence stays unconfirmed; the A2 Bachelor's floor survives with B2 at Master's; a low floor is still not a waiver; its MOI and internal test are recorded; its Bangladesh document route matches its own country list | Pass |

DOM-level checks (needs a headless Chromium, as with E1–E11): the with/without filter, its live
counts, the card chips, the profile OMPT panel, adding/removing qualification and assessment rows,
and the gap card recalculating on a passing-year change.

Not testable in this environment (needs your credentials):

- live Supabase reads/writes and storage signed URLs,
- Supabase Auth staff sign-in,
- Vercel deployment itself,
- uploads larger than the 10 MB limit against the real bucket,
- real-device iPhone/Android rendering.

---

## 13. Known gaps

- **Sanctioned migration**: `supabase/migrations` has been executed against real PostgreSQL DDL,
  but not against your Supabase project — run `supabase db push` and confirm.
- **Images**: `/images/vilnius-old-town.jpg` was already missing from the repository before this
  work (`next/image` returns 404). Add `public/images/vilnius-old-town.jpg` or the hero falls back
  to the overlay only.
- **PTE for KTU**: KTU does not name PTE Academic in its published English list. This is flagged as
  "not officially confirmed" rather than assumed.
- **OMPT versions**: VILNIUS TECH and KTU's Bangladesh/Alim route do not publish which letter
  version applies to a given applicant. The table records the versions each institution names
  overall and the engine treats an unnamed version as unverified rather than a pass.
- **Rate limiting** is in-memory; on multi-region serverless scale, swap in Upstash Redis.
- **Audit history** is written by both trigger and API; if you later remove the API write, the
  trigger still covers it.
- **Deletion**: the privacy notice promises deletion on request. Use the Supabase dashboard or a
  small admin action — there is no delete button in the UI yet, deliberately, to prevent accidents.
