import Link from "next/link";
import { SiteHeader } from "@/components/site-shell";
import { UrgencyBadge } from "@/components/de-badges";
import { ArrowUpRight, CalendarClock, ShieldCheck, TriangleAlert } from "lucide-react";
import {
  germanyBachelor,
  germanyMaster,
  germanyMeta,
  nextOccurrence,
  parseDeadline,
  urgencyOf,
} from "@/lib/germany/data";

export const metadata = {
  title: "Germany Deadline Calendar 2027/28",
  description:
    "Winter and Summer 2027/28 application deadlines for 118 German programmes with urgency badges — early foreign-degree deadlines for Fulda, JLU and Paderborn flagged against the standard 15 Jul / 15 Jan pattern.",
  openGraph: { title: "Germany Deadline Calendar 2027/28", description: "Winter and Summer 2027/28 application deadlines for 118 German programmes with urgency badges — early foreign-degree deadlines for Fulda, JLU and Paderborn flagged against the standard 15 Jul / 15 Jan pattern.", images: [{ url: "/brand/og-image.png", width: 1200, height: 630, alt: "GO ABROAD BD" }] },
};

const EARLY_FLAGS = [
  {
    name: "Hochschule Fulda",
    slug: "hochschule-fulda",
    winter: "15 June (foreign degrees)",
    summer: "1 December (foreign degrees)",
    note: "International applicants close a month ahead of the 15 Jul / 15 Jan standard; some programmes also require fee arrival 14 days before closing.",
  },
  {
    name: "Justus Liebig University Giessen",
    slug: "justus-liebig-university-giessen",
    winter: "15 June (Faculty 09 international)",
    summer: "15 December (foreign certificates)",
    note: "uni-assist fee must ARRIVE 14 days before the deadline — plan the payment a fortnight early.",
  },
  {
    name: "Paderborn University",
    slug: "paderborn-university",
    winter: "31 May (English Master's, non-EU)",
    summer: "30 November (non-EU)",
    note: "Strict ECTS matching plus GRE rules on some programmes — the earliest closing pattern in this register.",
  },
];

interface DeadlineRow {
  id: string;
  name: string;
  uni: string;
  uniSlug: string;
  level: string;
  winterText: string;
  winterLabel?: string;
  winterUrgency: ReturnType<typeof urgencyOf>;
  summerText?: string;
  early: boolean;
  sortKey: number;
}

function buildRows(): DeadlineRow[] {
  const today = new Date();
  const all = [...germanyBachelor, ...germanyMaster];
  return all
    .map((p) => {
      const winterText = p.deadlineWinter ?? p.intlDeadline ?? "Not Published";
      const parsedW = parseDeadline(winterText);
      const dateW = parsedW ? nextOccurrence(parsedW, today) : null;
      const early = parsedW !== null && (parsedW.month < 6 || (parsedW.month === 6 && parsedW.day < 15));
      return {
        id: p.id,
        name: p.name,
        uni: p.uniShort,
        uniSlug: p.id.split("--")[0],
        level: p.level,
        winterText,
        winterLabel: dateW
          ? dateW.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
          : undefined,
        winterUrgency: urgencyOf(dateW, today),
        summerText: p.deadlineSummer,
        early,
        sortKey: dateW ? dateW.getTime() : Number.MAX_SAFE_INTEGER,
      };
    })
    .sort((a, b) => a.sortKey - b.sortKey);
}

export default function GermanDeadlinesPage() {
  const rows = buildRows();
  const within60 = rows.filter((r) => r.winterUrgency === "within-60").length;
  const unpublished = rows.filter((r) => r.winterUrgency === "not-published").length;
  const earlyCount = rows.filter((r) => r.early).length;

  return (
    <>
      <SiteHeader savedCount={0} />
      <main className="de-page">
        <section className="simple-hero de-hero">
          <div className="container">
            <div className="eyebrow"><span className="eyebrow-rule" /><span className="flag flag-de" aria-hidden="true" /> GERMANY 2027/28 · DEADLINE CALENDAR · VERIFIED {germanyMeta.research_date.toUpperCase()}</div>
            <h1>Deadlines, with <em>urgency.</em></h1>
            <p>
              Every closing date in the register with a within-60-days badge, the raw published text beside it, and the
              early foreign-degree deadlines flagged against the standard <strong>15 July (winter) / 15 January (summer)</strong>{" "}
              pattern. Winter 2027/28 dates publish March–June 2027 — old dates are never shown as current.
            </p>
            <div className="hero-buttons">
              <Link href="/germany/programmes" className="button button-gold">All 118 programmes <ArrowUpRight size={16} /></Link>
              <Link href="/germany/eligibility" className="button button-outline">Check my deadlines</Link>
            </div>
          </div>
        </section>

        <div className="stats-strip"><div className="container stats-inner">
          <div><strong>{within60}</strong><span>Within 60 days</span></div>
          <span className="stats-divider" />
          <div><strong>{earlyCount}</strong><span>Early-deadline rows</span></div>
          <span className="stats-divider" />
          <div><strong>{unpublished}</strong><span>Not Published</span></div>
          <span className="stats-divider" />
          <div><strong>15 Jul / 15 Jan</strong><span>Standard pattern</span></div>
        </div></div>

        <section className="container de-section" id="early">
          <div className="section-kicker"><span>01</span> EARLY DEADLINES — FLAGGED</div>
          <h2 className="de-h2">Three institutions close <em>ahead of the pack.</em></h2>
          <div className="de-early-grid">
            {EARLY_FLAGS.map((e) => (
              <article className="de-early-card" key={e.slug}>
                <span className="de-early-badge"><TriangleAlert size={13} /> EARLY — foreign degrees</span>
                <h3><Link href={`/germany/universities/${e.slug}`}>{e.name}</Link></h3>
                <div className="de-early-dates">
                  <span><small>Winter</small><strong>{e.winter}</strong></span>
                  <span><small>Summer</small><strong>{e.summer}</strong></span>
                </div>
                <p>{e.note}</p>
                <p className="de-early-vs">Standard pattern: 15 July (winter) / 15 January (summer).</p>
              </article>
            ))}
          </div>
        </section>

        <section className="container de-section" id="all">
          <div className="section-kicker"><span>02</span> EVERY CLOSING DATE, SOONEST FIRST</div>
          <h2 className="de-h2">The full <em>calendar.</em></h2>
          <div className="de-legend">
            <span><UrgencyBadge urgency="within-60" /> closing within two months</span>
            <span><UrgencyBadge urgency="this-cycle" /> this cycle</span>
            <span><UrgencyBadge urgency="not-published" /> no date published — ask the university</span>
          </div>
          <div className="de-table-wrap">
            <table className="de-table">
              <thead>
                <tr>
                  <th>Programme</th>
                  <th>University</th>
                  <th>Level</th>
                  <th>Next winter closing</th>
                  <th>Summer closing (raw)</th>
                  <th>Flag</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td><strong className="de-cell-title">{r.name}</strong></td>
                    <td><Link className="de-cell-uni" href={`/germany/universities/${r.uniSlug}`}>{r.uni}</Link></td>
                    <td>{r.level}</td>
                    <td>
                      <strong>{r.winterLabel ?? "Not Published"}</strong>{" "}
                      <UrgencyBadge urgency={r.winterUrgency} />
                      <br />
                      <small>{r.winterText}</small>
                    </td>
                    <td><small>{r.summerText ?? "Not Published"}</small></td>
                    <td>
                      {r.early ? (
                        <span className="de-chip de-chip-warn">EARLY — foreign degree</span>
                      ) : (
                        <span className="de-chip de-chip-pending">Standard pattern</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="de-footnote">
            <CalendarClock size={14} /> Dates are the published 2026/27-cycle patterns verified on {germanyMeta.research_date}.
            Re-verify Winter 2027/28 when universities publish (March–June 2027). uni-assist processing takes up to 6 weeks —
            submit earlier than the closing date, and remember fees must ARRIVE before the deadline.
          </p>
          <p className="de-global-disclaimer">
            <ShieldCheck size={15} /> Analyst assessment only — no admission or visa guarantee. Confirm every date on the
            official page before paying or applying.
          </p>
        </section>
      </main>
    </>
  );
}
