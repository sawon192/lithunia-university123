import Link from "next/link";
import { SiteHeader } from "@/components/site-shell";
import { ArrowUpRight, ShieldCheck, TriangleAlert } from "lucide-react";
import { germanyMeta, germanyRules, germanySources, germanyUniversities } from "@/lib/germany/data";

export const metadata = {
  title: "Germany Research Methodology — Germany 2027/28",
  description:
    "How the Germany 2027/28 section is verified: the source register, the four honesty labels, what Needs University Confirmation means, and the research date.",
  openGraph: { title: "Germany Research Methodology — Germany 2027/28", description: "How the Germany 2027/28 section is verified: the source register, the four honesty labels, what Needs University Confirmation means, and the research date.", images: [{ url: "/brand/og-image.png", width: 1200, height: 630, alt: "GO ABROAD BD" }] },
};

export default function GermanMethodologyPage() {
  const byUniversity = new Map<string, typeof germanySources>();
  for (const s of germanySources) {
    const key = s[1];
    byUniversity.set(key, [...(byUniversity.get(key) ?? []), s]);
  }

  return (
    <>
      <SiteHeader savedCount={0} />
      <main className="de-page">
        <section className="simple-hero de-hero">
          <div className="container">
            <div className="eyebrow"><span className="eyebrow-rule" /><span className="flag flag-de" aria-hidden="true" /> GERMANY 2027/28 · RESEARCH PROTOCOL</div>
            <h1>How Germany is <em>verified.</em></h1>
            <p>
              Same research-desk standard as Lithuania: only primary sources (university pages, anabin, uni-assist,
              embassy pages) count as Verified — and everything else keeps its label. The dataset
              (<code>germany_data.json</code>) is the single source of truth, researched on{" "}
              <strong>{germanyMeta.research_date}</strong>.
            </p>
            <div className="hero-buttons">
              <Link href="/germany" className="button button-gold">Back to the Germany hub</Link>
              <a href="https://www.uni-assist.de/en/how-to-apply" target="_blank" rel="noreferrer" className="button button-outline">uni-assist <ArrowUpRight size={16} /></a>
            </div>
          </div>
        </section>

        <section className="container de-section">
          <div className="section-kicker"><span>01</span> THE FOUR LABELS</div>
          <h2 className="de-h2">Honesty, <em>on every field.</em></h2>
          <div className="de-rule-grid">
            <article>
              <h3>Confirmed</h3>
              <p>Published by the university or public authority and captured in the dataset with its URL and the research date 2026-11-17.</p>
            </article>
            <article>
              <h3>Partially Confirmed</h3>
              <p>The core rule is published; some detail (exact band, exact cycle date) still needs the institution&apos;s confirmation.</p>
            </article>
            <article>
              <h3>Needs University Confirmation</h3>
              <p>Checked, but no publication carries the value — the UI renders this label instead of an invented number.</p>
            </article>
            <article>
              <h3>Not Published / Not Yet Published</h3>
              <p>Checked: nothing is published (or Winter 2027/28 dates have not appeared yet — they arrive March–June 2027). Rolling admission is kept as its own label.</p>
            </article>
          </div>
          <div className="de-official-note">
            <TriangleAlert size={15} /> <strong>Never on these pages:</strong> fabricated percentages or GPA conversions
            (conversions always show the Modified Bavarian Formula and the pass-grade assumption), assumed MOI acceptance,
            &ldquo;€0&rdquo; for tuition, old deadlines as current, or an eligibility verdict the sources do not support.
          </div>
        </section>

        <section className="container de-section">
          <div className="section-kicker"><span>02</span> FIXED RULES FOR BANGLADESH</div>
          <h2 className="de-h2">Ten desk rules, <em>verbatim.</em></h2>
          <div className="de-rules-list">
            {Object.entries(germanyRules).map(([key, text]) => (
              <div className="de-rule-row" key={key}>
                <span>{key.replace(/_/g, " ")}</span>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="container de-section" id="sources">
          <div className="section-kicker"><span>03</span> SOURCE REGISTER</div>
          <h2 className="de-h2">Every source, <em>recorded.</em></h2>
          <p className="de-section-intro">
            {germanySources.length} register rows (top-5 institutions, anabin and uni-assist) plus per-programme official
            URLs on all {germanyUniversities.length} institution profiles and all 118 programme rows. No agent blogs, no
            aggregator content.
          </p>
          {Array.from(byUniversity.entries()).map(([uni, rows]) => (
            <div className="de-source-group" key={uni}>
              <h3>{uni}</h3>
              <div className="pk-source-list">
                {rows.map((s) => (
                  <a key={s[0]} href={s[4]} target="_blank" rel="noreferrer" className="pk-source-row">
                    <span className="pk-source-priority">{s[0]}</span>
                    <span className="pk-source-main">
                      <strong>{s[3]}</strong>
                      <small>{s[2]} · verified {s[5]} · {s[7]}</small>
                    </span>
                    <span className={`de-chip ${/confirmed/i.test(s[6]) ? "de-chip-ok" : "de-chip-pending"}`}>{s[6]}</span>
                  </a>
                ))}
              </div>
            </div>
          ))}
          <div className="de-source-group">
            <h3>External official anchors (key facts)</h3>
            <div className="pk-source-list">
              <a href="https://aps-online.de/en/" target="_blank" rel="noreferrer" className="pk-source-row">
                <span className="pk-source-priority">EXT-1</span>
                <span className="pk-source-main"><strong>APS official portal</strong><small>APS exists for China, Vietnam and India — not Bangladesh</small></span>
                <span className="de-chip de-chip-ok">Official</span>
              </a>
              <a href="https://dhaka.diplo.de/bd-en/service/2685884-2685884" target="_blank" rel="noreferrer" className="pk-source-row">
                <span className="pk-source-priority">EXT-2</span>
                <span className="pk-source-main"><strong>German Embassy Dhaka — Study Visa</strong><small>Blocked account €11,904 · Consular Services Portal processing</small></span>
                <span className="de-chip de-chip-ok">Official</span>
              </a>
              <a href="https://dhaka.diplo.de/bd-en/service/2713644-2713644" target="_blank" rel="noreferrer" className="pk-source-row">
                <span className="pk-source-priority">EXT-3</span>
                <span className="pk-source-main"><strong>German Embassy Dhaka — Legalisation</strong><small>Legalisation of Bangladeshi documents currently suspended; verification on German-authority request only</small></span>
                <span className="de-chip de-chip-warn">Status update</span>
              </a>
            </div>
          </div>
          <p className="de-global-disclaimer">
            <ShieldCheck size={15} /> Analyst assessment only — no admission or visa guarantee. Verified {germanyMeta.research_date} ·
            re-verify Winter 2027/28 dates when universities publish them (March–June 2027).
          </p>
        </section>
      </main>
    </>
  );
}
