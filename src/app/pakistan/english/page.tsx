import { PkStatusBadge } from "@/components/pk-status-badge";
import { SiteHeader } from "@/components/site-shell";
import { ArrowUpRight, Globe2, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { pkEnglishRows } from "@/lib/pakistan/content";
import { PK_VERIFIED_ON } from "@/lib/pakistan/sources";
import { PAKISTAN_UNIVERSITIES } from "@/lib/pakistan/universities";

export const metadata = {
  title: "Pakistan — English Requirements by University",
  description:
    "IELTS, PTE, TOEFL, Duolingo, EnglishScore, MOI and internal-test rules for each Lithuanian institution — one list per university, never a shared assumption.",
  openGraph: { title: "Pakistan — English Requirements by University", description: "IELTS, PTE, TOEFL, Duolingo, EnglishScore, MOI and internal-test rules for each Lithuanian institution — one list per university, never a shared assumption.", images: [{ url: "/brand/og-image.png", width: 1200, height: 630, alt: "GO ABROAD BD" }] },
};

export default async function PakistanEnglishPage() {
  const rows = pkEnglishRows(PAKISTAN_UNIVERSITIES);

  return (
    <>
      <SiteHeader savedCount={0} />
      <main className="pk-page">
        <section className="simple-hero pk-hero pk-hero-compact">
          <div className="container">
            <div className="eyebrow"><span className="eyebrow-rule" /><span className="flag flag-pk" aria-hidden="true" /> PAKISTAN · ENGLISH REQUIREMENTS</div>
            <h1>One list per university.<br /><em>Never a shared assumption.</em></h1>
            <p>
              Each row below is that institution&apos;s own published list for international applicants. A test accepted at one university
              says nothing about the next — check the row for the university you are applying to, and the source link on the row.
            </p>
            <div className="hero-buttons">
              <Link href="/pakistan/eligibility" className="button button-gold">Test your profile <ArrowUpRight size={16} /></Link>
              <Link href="/pakistan/universities" className="button button-outline">All 16 fields per institution</Link>
            </div>
          </div>
        </section>

        <section className="container pk-english">
          <div className="pk-canonical-note">
            <Globe2 size={18} />
            <span>
              <strong>How to read this table.</strong> &ldquo;Not published&rdquo; means the university publishes no band for that test —
              not that any score is accepted. Medium-of-instruction waivers are conditional by nature and are never counted as a blanket
              yes. Where a list has not been verified, the label says <b>Under Research</b>.
            </span>
          </div>

          <div className="pk-table-wrap">
            <table className="pk-table pk-english-table">
              <thead>
                <tr>
                  <th>Institution</th>
                  <th>IELTS</th>
                  <th>PTE</th>
                  <th>TOEFL</th>
                  <th>Other accepted tests</th>
                  <th>MOI / internal</th>
                  <th>Status</th>
                  <th>Source</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.slug} className={r.priority ? "pk-row-priority" : undefined}>
                    <td>
                      <Link href={`/pakistan/universities/${r.slug}`}>
                        <strong>{r.shortName}</strong>
                        <small>{r.priority ? "Priority" : r.slug.includes("college") || r.slug.includes("kolegij") ? "College" : "University"}</small>
                      </Link>
                    </td>
                    <td>{r.ielts}</td>
                    <td>{r.pte}</td>
                    <td>{r.toefl}</td>
                    <td>{r.others.length > 0 ? r.others.join(", ") : "Not published"}</td>
                    <td>
                      <span>{r.moi}</span>
                      <small>{r.internal}</small>
                    </td>
                    <td><PkStatusBadge status={r.status} /></td>
                    <td>
                      {r.sourceUrl ? (
                        <a href={r.sourceUrl} target="_blank" rel="noreferrer" className="pk-doc-source">
                          Open <ArrowUpRight size={12} />
                        </a>
                      ) : (
                        <span className="pk-muted">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="pk-notes">
            <h2>Rules this page keeps</h2>
            <p><TriangleAlert size={14} /> No score from one institution is ever applied to another — the engine behind the eligibility checker reads the same per-institution lists.</p>
            <p><TriangleAlert size={14} /> LSU&apos;s country page (verified {PK_VERIFIED_ON}) publishes IELTS 6.0 / Duolingo 100 while its FAQ quotes IELTS 5.5 / Duolingo 90 — the conflict is flagged on LSU&apos;s row, not silently resolved.</p>
            <p><TriangleAlert size={14} /> Where a university names a test without a band (for example &ldquo;Named, no band published&rdquo;), that is recorded exactly — a named test is not a scored one.</p>
          </div>
        </section>
      </main>
    </>
  );
}
