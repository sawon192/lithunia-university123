import Link from "next/link";
import { SiteHeader } from "@/components/site-shell";
import { GermanyProgrammeBrowser } from "@/components/germany-programme-browser";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { germanyBachelor, germanyMaster, germanyMeta, programmeRow } from "@/lib/germany/data";

export const metadata = {
  title: "All 118 German Programmes — Germany 2027/28",
  description:
    "Every one of the 39 Bachelor's and 79 Master's English-taught programmes across 14 German institutions — English rule, selection class, deadline urgency and fees, filterable.",
  openGraph: { title: "All 118 German Programmes — Germany 2027/28", description: "Every one of the 39 Bachelor's and 79 Master's English-taught programmes across 14 German institutions — English rule, selection class, deadline urgency and fees, filterable.", images: [{ url: "/brand/og-image.png", width: 1200, height: 630, alt: "GO ABROAD BD" }] },
};

export default function GermanProgrammesPage() {
  const today = new Date();
  const rows = [...germanyBachelor, ...germanyMaster].map((p) => programmeRow(p, today));

  return (
    <>
      <SiteHeader savedCount={0} />
      <main className="de-page">
        <section className="simple-hero de-hero">
          <div className="container">
            <div className="eyebrow"><span className="eyebrow-rule" /><span className="flag flag-de" aria-hidden="true" /> GERMANY 2027/28 · PROGRAMME REGISTER · VERIFIED {germanyMeta.research_date.toUpperCase()}</div>
            <h1>All 118 <em>programmes.</em></h1>
            <p>
              39 Bachelor&apos;s and 79 Master&apos;s rows from 14 institutions — the university&apos;s own English rule,
              selection class A–F, next published deadline with urgency, tuition vs contribution, and Bangladesh status.
              Toggle the level, filter, and open any official source.
            </p>
            <div className="hero-buttons">
              <Link href="/germany/eligibility" className="button button-gold">Assess my profile <ArrowUpRight size={16} /></Link>
              <Link href="/germany/deadlines" className="button button-outline">Deadline calendar</Link>
            </div>
          </div>
        </section>

        <div className="stats-strip"><div className="container stats-inner">
          <div><strong>118</strong><span>Rows in this register</span></div>
          <span className="stats-divider" />
          <div><strong>39</strong><span>Bachelor&apos;s programmes</span></div>
          <span className="stats-divider" />
          <div><strong>79</strong><span>Master&apos;s programmes</span></div>
          <span className="stats-divider" />
          <div><strong>14</strong><span>Institutions</span></div>
        </div></div>

        <section className="container de-section">
          <GermanyProgrammeBrowser rows={rows} />
          <p className="de-global-disclaimer de-mt">
            <ShieldCheck size={15} /> Analyst assessment only — no admission or visa guarantee. Every row links to the
            programme&apos;s official page. Verified {germanyMeta.research_date} · re-verify Winter 2027/28 dates when
            universities publish them (March–June 2027).
          </p>
        </section>
      </main>
    </>
  );
}
