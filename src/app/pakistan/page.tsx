import { SiteHeader } from "@/components/site-shell";
import { PkStatusBadge } from "@/components/pk-status-badge";
import { ArrowRight, ArrowUpRight, BadgeCheck, BookOpen, ClipboardCheck, Globe2, Landmark, ScrollText, ShieldCheck, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { pkSourceCount } from "@/lib/pakistan/content";
import { PK_QUALIFICATIONS } from "@/lib/pakistan/qualifications";
import { PAKISTAN_SOURCES, PK_VERIFIED_ON } from "@/lib/pakistan/sources";
import { PAKISTAN_UNIVERSITIES, pkInstitutionsWithRow } from "@/lib/pakistan/universities";

export const metadata = {
  title: "Pakistan Admission Guide",
  description:
    "Source-verified Lithuanian admission requirements for Pakistani students: HSSC and degree rules, IBCC/HEC attestation, Apostille, per-university English lists and an independent eligibility engine.",
  openGraph: { title: "Pakistan Admission Guide", description: "Source-verified Lithuanian admission requirements for Pakistani students: HSSC and degree rules, IBCC/HEC attestation, Apostille, per-university English lists and an independent eligibility engine.", images: [{ url: "/brand/og-image.png", width: 1200, height: 630, alt: "GO ABROAD BD" }] },
};

const LINKS = [
  {
    href: "/pakistan/universities",
    icon: Landmark,
    kicker: "27 INSTITUTIONS",
    title: "Pakistan requirements by university",
    body: "Sixteen researched fields per institution — academics, documents, attestation, English, maths tests, window, fee, tuition and more, each with its own verification label.",
  },
  {
    href: "/pakistan/documents",
    icon: ClipboardCheck,
    kicker: "CHECKLIST",
    title: "Documents for Pakistan applicants",
    body: "Mandatory, conditional and institution-specific items — SSC/HSSC chains, degree attestation, Apostille, sealed transcripts and every university-specific extra.",
  },
  {
    href: "/pakistan/english",
    icon: Globe2,
    kicker: "PER UNIVERSITY",
    title: "English requirements, university by university",
    body: "IELTS, PTE, TOEFL, Duolingo, EnglishScore, MOI and internal tests — each list is that university's own publication. Never assume one accepts another's test.",
  },
  {
    href: "/pakistan/legalisation",
    icon: ScrollText,
    kicker: "IBCC → MOFA → SKVC",
    title: "Document legalisation, step by step",
    body: "IBCC attestation, HEC attestation, the MoFA Apostille (in force for Pakistan since 9 March 2023), what Lithuania accepts, and SKVC recognition.",
  },
  {
    href: "/pakistan/eligibility",
    icon: BadgeCheck,
    kicker: "INDEPENDENT ENGINE",
    title: "Pakistan eligibility assessment",
    body: "Enter your own profile — or load the Aqsa Haq test case — and get Eligible, Conditionally Eligible, Not Eligible or Pending University Confirmation, with reasons.",
  },
];

export default async function PakistanHubPage() {
  const rowInstitutions = pkInstitutionsWithRow();
  const sources = Object.values(PAKISTAN_SOURCES);

  return (
    <>
      <SiteHeader savedCount={0} />
      <main className="pk-page">
        <section className="simple-hero pk-hero">
          <div className="container">
            <div className="eyebrow"><span className="eyebrow-rule" /><span className="flag flag-pk" aria-hidden="true" /> PAKISTAN ADMISSION GUIDE · {PK_VERIFIED_ON.toUpperCase()}</div>
            <h1>Lithuania, from <em>Pakistan.</em></h1>
            <p>
              A separate, source-verified requirements system for Pakistani applicants — HSSC and degree rules, the IBCC→MoFA and HEC→MoFA
              chains, the Apostille route, and each university&apos;s own English list. Nothing here is copied from the Bangladesh database;
              every field carries its own verification label.
            </p>
            <div className="hero-buttons">
              <Link href="/pakistan/eligibility" className="button button-gold">Check eligibility <ArrowRight size={17} /></Link>
              <Link href="/pakistan/universities" className="button button-outline">Browse 26 institutions <ArrowUpRight size={16} /></Link>
            </div>
          </div>
        </section>

        <div className="stats-strip"><div className="container stats-inner">
          <div><strong>{PAKISTAN_UNIVERSITIES.length.toString().padStart(2, "0")}</strong><span>Institutions in the PK database</span></div>
          <span className="stats-divider" />
          <div><strong>{rowInstitutions.length}</strong><span>Rows fully confirmed</span></div>
          <span className="stats-divider" />
          <div><strong>16</strong><span>Research fields each</span></div>
          <span className="stats-divider" />
          <div><strong>{pkSourceCount()}</strong><span>Official sources recorded</span></div>
        </div></div>

        <nav className="on-this-page" aria-label="On this page"><div className="container">
          <span>On this page</span>
          <a href="#explore">Five ways to research</a>
          <a href="#sources">Source register</a>
          <Link href="/pakistan/universities">All 26 institutions</Link>
          <Link href="/pakistan/documents">Documents</Link>
          <Link href="/pakistan/english">English rules</Link>
          <Link href="/pakistan/legalisation">Legalisation</Link>
          <Link href="/pakistan/eligibility">Eligibility</Link>
        </div></nav>

        <section className="welcome-section container">
          <div className="welcome-left">
            <div className="section-kicker"><span>01</span> TWO COUNTRIES, TWO DATABASES</div>
            <h2>Bangladesh and Pakistan,<br /><em>never mixed.</em></h2>
            <p>
              The requirements a Pakistani applicant faces are not the requirements a Bangladeshi applicant faces. Different attestation
              bodies, different country rows, different floors. This section reads only Pakistan-specific and nationality-neutral sources —
              the Bangladesh pages are untouched and still stand for Bangladesh.
            </p>
          </div>
          <div className="welcome-note">
            <span className="note-icon"><TriangleAlert size={22} strokeWidth={1.6} /></span>
            <div>
              <strong>The status labels</strong>
              <p>
                <b>Officially confirmed</b> — published by the university or authority. <b>Awaiting confirmation</b> — ask the
                institution. <b>Not published</b> — checked: nothing is published. <b>Under Research</b> — not yet verified. Where a
                requirement is unknown the canonical line appears: <em>&ldquo;Pakistan-specific requirement not officially confirmed.
                Contact the university.&rdquo;</em>
              </p>
            </div>
          </div>
        </section>

        <section className="colleges-section container" id="explore">
          <div className="section-heading-row">
            <div>
              <div className="section-kicker"><span>02</span> EXPLORE THE PAKISTAN SECTION</div>
              <h2>Five ways to <em>research.</em></h2>
              <p>Every page below is built from the Pakistan database alone, with sources and verification dates on screen.</p>
            </div>
            <span className="colleges-count">{PAKISTAN_UNIVERSITIES.length} INSTITUTIONS · {PK_QUALIFICATIONS.length} QUALIFICATION TOPICS <span>↗</span></span>
          </div>
          <div className="pk-link-grid">
            {LINKS.map((item) => (
              <Link href={item.href} className="pk-link-card" key={item.href}>
                <span className="pk-link-icon"><item.icon size={22} strokeWidth={1.6} /></span>
                <span className="pk-link-kicker">{item.kicker}</span>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
                <span className="pk-link-more">Open <ArrowUpRight size={14} /></span>
              </Link>
            ))}
          </div>
        </section>

        <section className="pathway-section">
          <div className="container">
            <div className="section-heading-row pathway-heading">
              <div>
                <div className="section-kicker"><span>03</span> WHAT IS ALREADY CONFIRMED</div>
                <h2>Published for Pakistan —<br /><em>as of {PK_VERIFIED_ON}.</em></h2>
              </div>
              <p>Only claims that a primary source publishes appear here. Everything else stays labelled until a source carries it.</p>
            </div>
            <div className="pathway-grid">
              <div className="pathway-card">
                <span className="pathway-number">01 / SKVC</span>
                <div className="pathway-icon"><ShieldCheck size={24} strokeWidth={1.6} /></div>
                <h3>The document chain</h3>
                <p>SKVC publishes Pakistan&apos;s row: SSC and HSSC certificates with statements of marks attested by IBCC and MoFA (originals where stated); degree diploma and full transcript attested by HEC and MoFA.</p>
                <a href={PAKISTAN_SOURCES.skvcPk.url} target="_blank" rel="noreferrer">SKVC Pakistan row <ArrowUpRight size={16} /></a>
              </div>
              <div className="pathway-card">
                <span className="pathway-number">02 / APOSTILLE</span>
                <div className="pathway-icon"><Landmark size={24} strokeWidth={1.6} /></div>
                <h3>Apostille, not legalisation</h3>
                <p>The Apostille Convention entered into force for Pakistan on 9 March 2023 and MOFA Islamabad issues Apostilles. Eight states objected — Lithuania is not one of them, so the route applies between Pakistan and Lithuania.</p>
                <a href={PAKISTAN_SOURCES.hcchPakistan.url} target="_blank" rel="noreferrer">HCCH status table <ArrowUpRight size={16} /></a>
              </div>
              <div className="pathway-card">
                <span className="pathway-number">03 / FLOORS</span>
                <div className="pathway-icon"><BookOpen size={24} strokeWidth={1.6} /></div>
                <h3>Published grade floors</h3>
                <p>LSU: HSSC at least 50%. VU: Bachelor 75%, Master CGPA 3.00 (or 75%). VILNIUS TECH and VMU: 60% CGPA. Where a university publishes no floor, the engine returns Pending University Confirmation — never an invented number.</p>
                <Link href="/pakistan/universities">Compare the floors <ArrowRight size={16} /></Link>
              </div>
            </div>
          </div>
        </section>

        <section className="container pk-sources-section" id="sources">
          <div className="section-heading-row">
            <div>
              <div className="section-kicker"><span>04</span> SOURCE REGISTER</div>
              <h2>Every source, <em>recorded.</em></h2>
              <p>URL, title, publisher, date verified, nationality, level and status — in the research protocol&apos;s priority order.</p>
            </div>
            <span className="colleges-count">{sources.length} SOURCES <span>↗</span></span>
          </div>
          <details className="page-accordion"><summary>Show all {sources.length} sources</summary><div className="pk-source-list">
            {sources
              .slice()
              .sort((a, b) => a.sourcePriority - b.sourcePriority)
              .map((s) => (
                <a key={s.key} href={s.url} target="_blank" rel="noreferrer" className="pk-source-row">
                  <span className="pk-source-priority">P{s.sourcePriority}</span>
                  <span className="pk-source-main">
                    <strong>{s.title}</strong>
                    <small>{s.publisher} · {s.level} · verified {s.verifiedOn}</small>
                  </span>
                  <PkStatusBadge status={s.status} />
                </a>
              ))}
          </div></details>
        </section>
      </main>
    </>
  );
}
