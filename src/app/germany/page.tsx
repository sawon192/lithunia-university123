import Link from "next/link";
import { SiteHeader } from "@/components/site-shell";
import { GermanyDirectory, type GermanyCardData } from "@/components/germany-directory";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CalendarClock,
  Calculator,
  Languages,
  GraduationCap,
  Landmark,
  ScrollText,
  ShieldCheck,
} from "lucide-react";
import {
  GERMANY_FEATURES,
  GERMANY_KEY_FACTS,
  germanyMeta,
  germanyProgrammes,
  germanySources,
  germanyUniversities,
  universityFacets,
} from "@/lib/germany/data";
import { germanyPhoto } from "@/lib/germany/photos";

export const metadata = {
  title: "Germany 2027/28 Admission Guide",
  description:
    "Source-verified German admission requirements for Bangladeshi students: HZB/Studienkolleg pathways, uni-assist, English rules per programme, deadlines, fees and an independent eligibility engine.",
  openGraph: { title: "Germany 2027/28 Admission Guide", description: "Source-verified German admission requirements for Bangladeshi students: HZB/Studienkolleg pathways, uni-assist, English rules per programme, deadlines, fees and an independent eligibility engine.", images: [{ url: "/brand/og-image.png", width: 1200, height: 630, alt: "GO ABROAD BD" }] },
};

const LINKS = [
  {
    href: "/germany/programmes",
    icon: GraduationCap,
    kicker: "118 ROWS",
    title: "All programmes, Bachelor & Master",
    body: "Every one of the 39 Bachelor's and 79 Master's rows with the university's own English rule, selection class, deadline and fees — filterable by level, language and urgency.",
  },
  {
    href: "/germany/eligibility",
    icon: BadgeCheck,
    kicker: "INDEPENDENT ENGINE",
    title: "Germany eligibility assessment",
    body: "HZB pathway gate, Modified Bavarian Formula with visible pass-grade assumptions, English gates with MOI country-list traps — an ordered action plan first, verdicts after.",
  },
  {
    href: "/germany/deadlines",
    icon: CalendarClock,
    kicker: "URGENCY BADGES",
    title: "Deadline calendar 2027/28",
    body: "Winter and Summer closings with within-60-days badges — early foreign-degree deadlines flagged for Fulda, JLU and Paderborn against the standard 15 Jul / 15 Jan pattern.",
  },
  {
    href: "/germany/fees",
    icon: Landmark,
    kicker: "THREE CATEGORIES",
    title: "Fees: tuition vs contribution vs processing",
    body: "No regular tuition, the €280–405 semester contribution, and uni-assist €75 + €30 kept strictly apart — plus the REMENA €2,500 exception.",
  },
  {
    href: "/germany/methodology",
    icon: ScrollText,
    kicker: "RESEARCH PROTOCOL",
    title: "How Germany is verified",
    body: "The source register, the honesty labels, and what 'Needs University Confirmation' means — every claim on these pages traces to an official source.",
  },
];

export default function GermanyHubPage() {
  const today = new Date();
  const cards: GermanyCardData[] = germanyUniversities.map((uni, i) => {
    const facets = universityFacets(uni, today);
    const tuition = uni.tuition.split(/[(;]/)[0].trim();
    const contrib = uni.semContrib.split(/[(;]/)[0].trim();
    return {
      uni,
      facets,
      tuitionShort: tuition.length > 46 ? `${tuition.slice(0, 44)}…` : tuition,
      contributionShort: contrib.length > 46 ? `${contrib.slice(0, 44)}…` : contrib,
      accent: ["#123c5f", "#27506b", "#1d4a44", "#3c4a68", "#59422f", "#31556b", "#423b5f"][i % 7],
      photoSrc: germanyPhoto(uni.slug)?.src,
    };
  });
  const sourceCount = germanySources.length;

  return (
    <>
      <SiteHeader savedCount={0} />
      <main className="de-page">
        <section className="simple-hero de-hero">
          <div className="container">
            <div className="eyebrow"><span className="eyebrow-rule" /><span className="flag flag-de" aria-hidden="true" /> GERMANY 2027/28 · VERIFIED {germanyMeta.research_date.toUpperCase()}</div>
            <h1>A clearer path to <em>Germany.</em></h1>
            <p>
              Source-verified German admission requirements for Bangladeshi students — the HZB and Studienkolleg reality,
              uni-assist mechanics, English rules programme by programme, deadline urgency, and honest fee breakdowns.
              Four labels only: <strong>Confirmed, Partially Confirmed, Needs University Confirmation, Not Published.</strong>
            </p>
            <div className="hero-buttons">
              <Link href="/germany/eligibility" className="button button-gold">Check eligibility <ArrowRight size={17} /></Link>
              <Link href="/germany/programmes" className="button button-outline">Browse 118 programmes <ArrowUpRight size={16} /></Link>
            </div>
          </div>
        </section>

        <div className="stats-strip"><div className="container stats-inner">
          <div><strong>14</strong><span>Institutions profiled</span></div>
          <span className="stats-divider" />
          <div><strong>118</strong><span>Programmes (39 B · 79 M)</span></div>
          <span className="stats-divider" />
          <div><strong>{germanyMeta.research_date}</strong><span>Every claim links to source</span></div>
          <span className="stats-divider" />
          <div><strong>{sourceCount}</strong><span>Official sources recorded</span></div>
        </div></div>

        <nav className="on-this-page" aria-label="On this page"><div className="container">
          <span>On this page</span>
          <a href="#key-facts">Six key facts</a>
          <a href="#explore">Five ways to research</a>
          <a href="#universities">The fourteen institutions</a>
          <Link href="/germany/programmes">All programmes</Link>
          <Link href="/germany/deadlines">Deadlines</Link>
          <Link href="/germany/fees">Fees</Link>
          <Link href="/germany/eligibility">Eligibility</Link>
        </div></nav>

        <section className="welcome-section container" id="key-facts">
          <div className="welcome-left">
            <div className="section-kicker"><span>01</span> SIX KEY FACTS FOR BANGLADESHI APPLICANTS</div>
            <h2>The rules that change<br /><em>everything.</em></h2>
            <p>
              These six facts decide most Bangladeshi outcomes in Germany. Each one carries its official source link —
              read them before anything else.
            </p>
          </div>
          <div className="welcome-note de-honesty-note">
            <span className="note-icon"><ShieldCheck size={22} strokeWidth={1.6} /></span>
            <div>
              <strong>The status labels</strong>
              <p>
                <b>Officially confirmed</b> — published by the university or authority. <b>Programme specific</b> — published for a particular programme. <b>Previous intake / date not fixed</b> — published for an earlier cycle. <b>Awaiting confirmation</b> — ask the institution. <b>Not published</b> — checked: nothing is published. <b>Rolling Admission</b> stays as written — it describes the deadline type, not verification. Values are never invented, and &ldquo;no regular tuition fee&rdquo; never renders as &ldquo;€0&rdquo;.
              </p>
            </div>
          </div>
        </section>

        <section className="container de-keyfacts">
          <details className="page-accordion"><summary>Show the six key facts</summary><div className="de-keyfact-grid">
            {GERMANY_KEY_FACTS.map((fact, i) => (
              <article className="de-keyfact" key={fact.title}>
                <span className="de-keyfact-num">{String(i + 1).padStart(2, "0")}</span>
                <h3>{fact.title}</h3>
                <p>{fact.body}</p>
                {fact.note && <p className="de-keyfact-note"><ShieldCheck size={13} /> {fact.note}</p>}
                <a href={fact.url} target="_blank" rel="noreferrer">
                  {fact.sourceLabel} <ArrowUpRight size={13} />
                </a>
              </article>
            ))}
          </div></details>
        </section>

        <section className="colleges-section container" id="explore">
          <div className="section-heading-row">
            <div>
              <div className="section-kicker"><span>02</span> EXPLORE THE GERMANY SECTION</div>
              <h2>Five ways to <em>research.</em></h2>
              <p>Every page below is built from germany_data.json alone, with sources and the 2026-11-17 verification date on screen.</p>
            </div>
            <span className="colleges-count">14 INSTITUTIONS · 118 PROGRAMMES <span>↗</span></span>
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

        <section className="pathway-section de-features">
          <div className="container">
            <div className="section-heading-row pathway-heading">
              <div>
                <div className="section-kicker"><span>03</span> WHAT THE ENGINE DOES</div>
                <h2>Five tools, one<br /><em>research desk.</em></h2>
              </div>
              <p>Interaction patterns borrowed from the Lithuania app — research-desk honesty standards included.</p>
            </div>
            <details className="page-accordion"><summary>Show the five tools</summary><div className="pathway-grid">
              {GERMANY_FEATURES.map((f, i) => (
                <div className="pathway-card" key={f.title}>
                  <span className="pathway-number">{String(i + 1).padStart(2, "0")} / TOOL</span>
                  <div className="pathway-icon">
                    {i === 0 ? <BadgeCheck size={24} strokeWidth={1.6} /> : i === 1 ? <Languages size={24} strokeWidth={1.6} /> : i === 2 ? <CalendarClock size={24} strokeWidth={1.6} /> : i === 3 ? <GraduationCap size={24} strokeWidth={1.6} /> : <Calculator size={24} strokeWidth={1.6} />}
                  </div>
                  <h3>{f.title}</h3>
                  <p>{f.body}</p>
                  <Link href={f.href}>Open <ArrowUpRight size={16} /></Link>
                </div>
              ))}
            </div></details>
          </div>
        </section>

        <section className="universities-section container" id="universities">
          <div className="section-heading-row">
            <div>
              <div className="section-kicker"><span>04</span> THE FOURTEEN</div>
              <h2>Institutions, <em>card by card.</em></h2>
              <p>
                City, type, programme counts, next published deadline, tuition and contribution kept separate, English
                routes and exam badges — filters on city, level, English alternatives, entrance, tuition-free and urgency.
              </p>
            </div>
            <span className="colleges-count">14 INSTITUTIONS <span>↗</span></span>
          </div>
          <GermanyDirectory cards={cards} />
        </section>

        <section className="container de-closing">
          <div className="de-closing-inner">
            <div className="section-kicker"><span>05</span> BEFORE YOU PAY OR APPLY</div>
            <h2>Verified {germanyMeta.research_date} ·<br /><em>re-verify Winter 2027/28 dates.</em></h2>
            <p>
              Universities publish Winter 2027/28 dates between March and June 2027 — this desk re-checks them then.
              Old cycle dates are never shown as current. APS is not required for Bangladesh; the blocked account is
              €11,904; legalisation rules change — the official embassy pages are linked above.
            </p>
            <div className="hero-buttons">
              <Link href="/germany/eligibility" className="button button-gold">Start my assessment <ArrowRight size={17} /></Link>
              <Link href="/germany/methodology" className="button button-outline">Read the method <ArrowUpRight size={16} /></Link>
            </div>
            <p className="de-global-disclaimer">
              Analyst assessment only — no admission or visa guarantee. Every claim links to an official university or
              public source. Policies change; confirm with the institution before payment.
            </p>
          </div>
        </section>
      </main>
    </>
  );
}
