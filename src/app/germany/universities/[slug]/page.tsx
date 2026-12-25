import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-shell";
import { BdStatusChip, GValue, SourceLink, UrgencyBadge } from "@/components/de-badges";
import { ArrowRight, ArrowUpRight, Camera, CalendarClock, Landmark, Languages, ShieldCheck, Wallet } from "lucide-react";
import { germanyPhoto } from "@/lib/germany/photos";
import {
  germanyRules,
  germanyUniversities,
  getGermanUniversity,
  nextOccurrence,
  parseDeadline,
  programmesForUniversity,
  sourcesForUniversity,
  urgencyOf,
} from "@/lib/germany/data";
import type { GermanyProgramme } from "@/lib/germany/types";

export const dynamicParams = false;

export function generateStaticParams() {
  return germanyUniversities.map((u) => ({ slug: u.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const uni = getGermanUniversity(slug);
  const title = uni ? `${uni.shortName} — Germany 2027/28` : "Germany 2027/28";
  const description = uni ? `Source-verified German admission requirements for ${uni.shortName}: HZB pathway, English rules, deadlines and fees for 2027/28.` : undefined;
  return { title, description, openGraph: { title, description, images: [{ url: "/brand/og-image.png", width: 1200, height: 630, alt: "GO ABROAD BD" }] } };
}

function deadlineCell(p: GermanyProgramme, today: Date) {
  const parsed = parseDeadline(p.deadlineWinter ?? p.intlDeadline ?? p.deadlineSummer);
  const date = parsed ? nextOccurrence(parsed, today) : null;
  return (
    <>
      <strong>{date ? date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "Not Published"}</strong>{" "}
      <UrgencyBadge urgency={urgencyOf(date, today)} />
      <br />
      <small>{p.deadlineWinter ?? p.intlDeadline ?? p.deadlineSummer ?? "—"}</small>
    </>
  );
}

export default async function GermanUniversityPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const uni = getGermanUniversity(slug);
  if (!uni) notFound();
  const today = new Date();
  const programmes = programmesForUniversity(uni.id);
  const bachelors = programmes.filter((p) => p.level === "Bachelor");
  const masters = programmes.filter((p) => p.level === "Master");
  const sources = sourcesForUniversity(uni.name.split(" (")[0]);
  const bdStatuses = Array.from(new Set(programmes.map((p) => p.bdStatus).filter(Boolean))) as string[];
  const earlyNote = /fulda|giessen|paderborn/i.test(uni.name);

  return (
    <>
      <SiteHeader savedCount={0} />
      <main className="de-page">
        <section className="simple-hero de-hero de-profile-hero">
          <div className="container">
            <div className="eyebrow"><span className="eyebrow-rule" /><span className="flag flag-de" aria-hidden="true" /> GERMANY 2027/28 · INSTITUTION PROFILE · VERIFIED 2026-11-17</div>
            <h1>{uni.shortName}<em>.</em></h1>
            <p>
              {uni.name}{uni.state ? ` · ${uni.state}` : ""} · {uni.type || "Public institution"} — {programmes.length} English-taught
              programmes in this register ({bachelors.length} Bachelor&apos;s · {masters.length} Master&apos;s). Status: <strong>{uni.status}</strong>.
            </p>
            <div className="hero-buttons">
              <a href={uni.website} target="_blank" rel="noreferrer" className="button button-gold">Official website <ArrowUpRight size={16} /></a>
              <Link href="/germany/eligibility" className="button button-outline">Check my eligibility <ArrowRight size={16} /></Link>
            </div>
          </div>
        </section>

        <div className="stats-strip"><div className="container stats-inner">
          <div><strong>{programmes.length}</strong><span>Programmes in register</span></div>
          <span className="stats-divider" />
          <div><strong>{bachelors.length}/{masters.length}</strong><span>Bachelor / Master</span></div>
          <span className="stats-divider" />
          <div><strong>{uni.city}</strong><span>City · {uni.state ?? "state per profile"}</span></div>
          <span className="stats-divider" />
          <div><strong>{uni.status.startsWith("Partially") ? "Partial" : "Confirmed"}</strong><span>Research status</span></div>
        </div></div>

        {(() => {
          const photo = germanyPhoto(uni.slug);
          if (!photo) return null;
          return (
            <div className="de-profile-banner">
              <Image src={photo.src} alt={`${uni.shortName} campus`} fill sizes="100vw" priority />
              <span className="de-profile-banner-veil" aria-hidden="true" />
              <a className="de-profile-banner-credit" href={photo.sourceUrl} target="_blank" rel="noreferrer">
                <Camera size={12} /> <span>{photo.credit} · {photo.provider}</span>
              </a>
            </div>
          );
        })()}

        <section className="container de-section" id="overview">
          <div className="section-kicker"><span>01</span> OVERVIEW</div>
          <h2 className="de-h2">Facts, <em>as published.</em></h2>
          <div className="de-fact-grid">
            <div className="de-fact"><span>Application portal</span><GValue value={uni.portal} /></div>
            <div className="de-fact"><span>Application route</span><GValue value={uni.appRoute} /></div>
            <div className="de-fact"><span>Application fee</span><GValue value={uni.appFee} /></div>
            <div className="de-fact"><span>Tuition</span><GValue value={uni.tuition} /></div>
            <div className="de-fact"><span>Semester contribution</span><GValue value={uni.semContrib} /></div>
            <div className="de-fact"><span>Intakes</span><GValue value={uni.intakes ?? [uni.winterIntake && `Winter: ${uni.winterIntake}`, uni.summerIntake && `Summer: ${uni.summerIntake}`].filter(Boolean).join(" · ")} /></div>
            <div className="de-fact"><span>Bachelor&apos;s offered</span><GValue value={uni.bachAvailable} /></div>
            <div className="de-fact"><span>Master&apos;s offered</span><GValue value={uni.mastAvailable} /></div>
            <div className="de-fact"><span>Research status</span><GValue value={uni.status} /></div>
            <div className="de-fact"><span>International office</span>
              {uni.intlOffice ? <a className="de-source-link" href={uni.intlOffice} target="_blank" rel="noreferrer">Open <ArrowUpRight size={12} /></a> : <GValue value={undefined} />}
            </div>
          </div>
          {earlyNote && (
            <p className="de-official-note"><CalendarClock size={15} /> <strong>Early-deadline institution:</strong> foreign-degree applicants close earlier than the standard 15 Jul / 15 Jan pattern — see the deadlines table below and the <Link href="/germany/deadlines">deadline calendar</Link>.</p>
          )}
        </section>

        <section className="container de-section" id="programmes">
          <div className="section-kicker"><span>02</span> PROGRAMMES</div>
          <h2 className="de-h2">Every row, <em>source-linked.</em></h2>
          <div className="de-table-wrap">
            <table className="de-table">
              <thead>
                <tr><th>Programme</th><th>Level</th><th>English</th><th>Next deadline</th><th>Tuition</th><th>BD status</th></tr>
              </thead>
              <tbody>
                {programmes.map((p) => (
                  <tr key={p.id} id={p.id}>
                    <td>
                      <strong className="de-cell-title">{p.name}</strong>
                      <small>{p.subject || p.category || p.language}</small>
                    </td>
                    <td>{p.level} · {p.degree}</td>
                    <td>
                      <GValue value={p.ielts ? `IELTS ${p.ielts}` : p.langClass} />
                      <small>{p.moi ?? ""}</small>
                    </td>
                    <td>{deadlineCell(p, today)}</td>
                    <td>
                      <strong>{p.tuition.split(/[(;]/)[0]}</strong>
                      <small>{(p.semContrib ?? "Not Published").split(/[(;]/)[0]}</small>
                    </td>
                    <td>{p.bdStatus ? <BdStatusChip status={p.bdStatus} /> : <span className="de-chip de-chip-pending">Needs University Confirmation</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="container de-section" id="requirements">
          <div className="section-kicker"><span>03</span> REQUIREMENTS &amp; ENGLISH RULES</div>
          <h2 className="de-h2">What the university <em>publishes.</em></h2>
          <div className="de-two-col">
            <div className="de-panel">
              <h3><Landmark size={16} /> Academic &amp; documents</h3>
              <ul className="de-list">
                {programmes.slice(0, 6).map((p) => (
                  <li key={p.id}>
                    <strong>{p.name}</strong>
                    <span><GValue value={p.minGpa ?? p.bgRequired} /></span>
                    <span className="de-list-sub"><GValue value={p.documents ?? p.otherDocs} /></span>
                  </li>
                ))}
              </ul>
              <p className="de-panel-foot">Full per-programme fields live in the <Link href="/germany/programmes">118-row register</Link>.</p>
            </div>
            <div className="de-panel">
              <h3><Languages size={16} /> English, per programme</h3>
              <div className="de-chip-wall">
                {(Array.from(new Set(programmes.map((p) => p.langClass).filter(Boolean))) as string[]).map((lc) => (
                  <span key={lc} className="de-chip de-chip-info">{lc}</span>
                ))}
                {masters.some((p) => /IELTS 7|C1/i.test(`${p.ielts ?? ""} ${p.cefr ?? ""}`)) && (
                  <span className="de-chip de-chip-warn">C1 programmes present — IELTS 7.0 / TOEFL 95+</span>
                )}
              </div>
              <div className="de-list de-moi-list">
                {programmes.map((p) => (
                  <div key={p.id} className="de-moi-row">
                    <strong>{p.name}</strong>
                    <span><GValue value={p.moi} /></span>
                  </div>
                ))}
              </div>
              <p className="de-panel-foot">{germanyRules.moi_warning}</p>
            </div>
          </div>
        </section>

        <section className="container de-section" id="deadlines">
          <div className="section-kicker"><span>04</span> DEADLINES</div>
          <h2 className="de-h2">Published windows, <em>with urgency.</em></h2>
          <div className="de-table-wrap">
            <table className="de-table">
              <thead>
                <tr><th>Programme</th><th>Winter closing</th><th>Summer closing</th><th>Opens</th><th>Cycle note</th></tr>
              </thead>
              <tbody>
                {programmes.map((p) => (
                  <tr key={p.id}>
                    <td><strong className="de-cell-title">{p.name}</strong></td>
                    <td><GValue value={p.deadlineWinter} /></td>
                    <td><GValue value={p.deadlineSummer ?? p.bdDeadline} /></td>
                    <td><GValue value={p.opening} /></td>
                    <td><small>{p.deadlineStatus ?? "Pattern verified 2026/27 — confirm 2027/28 when published"}</small></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="de-footnote"><ShieldCheck size={14} /> Old dates are never shown as current. Winter 2027/28 dates publish March–June 2027.</p>
        </section>

        <section className="container de-section" id="fees">
          <div className="section-kicker"><span>05</span> FEES — THREE CATEGORIES, KEPT SEPARATE</div>
          <h2 className="de-h2">Tuition, contribution, <em>processing.</em></h2>
          <div className="de-fee-grid">
            <div className="de-fee-card">
              <span><Wallet size={16} /> Tuition</span>
              <GValue value={uni.tuition} />
              <small>Never rendered as €0 — &ldquo;no regular tuition fee&rdquo; means exactly that.</small>
            </div>
            <div className="de-fee-card">
              <span><Wallet size={16} /> Semester contribution</span>
              <GValue value={uni.semContrib} />
              <small>Payable every semester regardless of tuition status (Deutschlandticket usually included).</small>
            </div>
            <div className="de-fee-card">
              <span><Landmark size={16} /> Application / processing</span>
              <GValue value={uni.appFee} />
              <small>{germanyRules.uni_assist}</small>
            </div>
          </div>
          <div className="de-table-wrap">
            <table className="de-table">
              <thead><tr><th>Programme</th><th>Tuition</th><th>Contribution</th><th>Application fee</th></tr></thead>
              <tbody>
                {programmes.map((p) => (
                  <tr key={p.id}>
                    <td><strong className="de-cell-title">{p.name}</strong></td>
                    <td><GValue value={p.tuition} /></td>
                    <td><GValue value={p.semContrib} /></td>
                    <td><GValue value={p.appFee} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="container de-section" id="bd-eligibility">
          <div className="section-kicker"><span>06</span> BANGLADESH APPLICANTS</div>
          <h2 className="de-h2">BD eligibility <em>card.</em></h2>
          <div className="de-bd-card">
            <div className="de-bd-head">
              <h3>How Bangladeshi applicants are treated here</h3>
              <div className="de-chip-wall">
                {bdStatuses.length > 0
                  ? bdStatuses.map((s) => <BdStatusChip key={s} status={s} />)
                  : <span className="de-chip de-chip-pending">Needs University Confirmation</span>}
              </div>
            </div>
            <p>{uni.bdNote ?? `${germanyRules.hzb} ${germanyRules.aps}`}</p>
            <ul className="de-list">
              {programmes.slice(0, 8).map((p) => (
                <li key={p.id}>
                  <strong>{p.name}</strong>
                  <span>{p.bdNotes ?? p.bdEligibility ?? "Needs University Confirmation — ask the institution."}</span>
                </li>
              ))}
            </ul>
            <p className="de-panel-foot">Run your own profile through the <Link href="/germany/eligibility">eligibility engine</Link> — HSC-only always returns Conditional with the Studienkolleg pathway, never &ldquo;blocked&rdquo;.</p>
          </div>
        </section>

        <section className="container de-section" id="selection">
          <div className="section-kicker"><span>07</span> ENTRANCE &amp; SELECTION (A–F)</div>
          <h2 className="de-h2">How places are <em>decided.</em></h2>
          <div className="de-table-wrap">
            <table className="de-table">
              <thead><tr><th>Programme</th><th>Selection class</th><th>Exam / aptitude</th><th>Decision method</th></tr></thead>
              <tbody>
                {programmes.map((p) => (
                  <tr key={p.id}>
                    <td><strong className="de-cell-title">{p.name}</strong></td>
                    <td><GValue value={p.selClass} /></td>
                    <td>
                      <small>
                        Written: <GValue value={p.writtenExam ?? p.entranceExam} /><br />
                        Aptitude: <GValue value={p.aptitude ?? p.selfTest} /><br />
                        Interview: <GValue value={p.interview} />
                      </small>
                    </td>
                    <td><small><GValue value={p.decMethod} /></small></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="container de-section" id="sources">
          <div className="section-kicker"><span>08</span> OFFICIAL SOURCES</div>
          <h2 className="de-h2">Where each claim <em>comes from.</em></h2>
          <div className="pk-source-list">
            {sources.map((s) => (
              <a key={s[0]} href={s[4]} target="_blank" rel="noreferrer" className="pk-source-row">
                <span className="pk-source-priority">{s[0]}</span>
                <span className="pk-source-main">
                  <strong>{s[3]}</strong>
                  <small>{s[1]} · {s[2]} · verified {s[5]} · {s[7]}</small>
                </span>
                <span className={`de-chip ${/confirmed/i.test(s[6]) ? "de-chip-ok" : "de-chip-pending"}`}>{s[6]}</span>
              </a>
            ))}
            {programmes.slice(0, 6).map((p) => (
              <SourceLink key={p.id} href={p.url1}>{p.name} — programme source</SourceLink>
            ))}
          </div>
          <p className="de-global-disclaimer">Analyst assessment only — no admission or visa guarantee. Verified 2026-11-17 · re-verify Winter 2027/28 dates when universities publish them (March–June 2027).</p>
        </section>
      </main>
    </>
  );
}
