import Link from "next/link";
import { SiteHeader } from "@/components/site-shell";
import { GValue } from "@/components/de-badges";
import { ArrowUpRight, Banknote, Landmark, ShieldCheck, Wallet } from "lucide-react";
import { germanyRules, germanyUniversities, programmesForUniversity } from "@/lib/germany/data";

export const metadata = {
  title: "Germany Fees — Tuition vs Semester Contribution vs uni-assist",
  description:
    "Three fee categories kept strictly separate for 14 German institutions: no regular tuition, the €280–405 semester contribution, and uni-assist €75 + €30 processing — plus the REMENA €2,500 exception.",
  openGraph: { title: "Germany Fees — Tuition vs Semester Contribution vs uni-assist", description: "Three fee categories kept strictly separate for 14 German institutions: no regular tuition, the €280–405 semester contribution, and uni-assist €75 + €30 processing — plus the REMENA €2,500 exception.", images: [{ url: "/brand/og-image.png", width: 1200, height: 630, alt: "GO ABROAD BD" }] },
};

export default function GermanFeesPage() {
  return (
    <>
      <SiteHeader savedCount={0} />
      <main className="de-page">
        <section className="simple-hero de-hero">
          <div className="container">
            <div className="eyebrow"><span className="eyebrow-rule" /><span className="flag flag-de" aria-hidden="true" /> GERMANY 2027/28 · FEE BREAKDOWN · VERIFIED 2026-11-17</div>
            <h1>Three kinds of <em>fees.</em></h1>
            <p>
              Tuition, semester contribution and processing fees are different things — this page keeps them apart.
              &ldquo;No regular tuition fee&rdquo; never renders as &ldquo;€0&rdquo;: every semester still carries a
              €280–405 contribution (Deutschlandticket included), and uni-assist charges €75 + €30 per application.
            </p>
            <div className="hero-buttons">
              <Link href="/germany/programmes" className="button button-gold">Programme-level fees <ArrowUpRight size={16} /></Link>
              <Link href="/germany/eligibility" className="button button-outline">Check eligibility</Link>
            </div>
          </div>
        </section>

        <section className="container de-section" id="rules">
          <div className="section-kicker"><span>01</span> THE THREE CATEGORIES</div>
          <h2 className="de-h2">What you actually <em>pay.</em></h2>
          <div className="de-fee-grid de-fee-lead">
            <div className="de-fee-card">
              <span><Wallet size={17} /> 1 · Tuition</span>
              <strong className="de-fee-hero">No regular tuition</strong>
              <p>
                Public universities in this register charge no regular tuition for consecutive programmes — including
                non-EU students. The one published exception: <strong>REMENA €2,500 per semester</strong> (University of
                Kassel / Hochschule Fulda joint Master&apos;s).
              </p>
              <small>{germanyRules.tuition_vs_contribution}</small>
            </div>
            <div className="de-fee-card">
              <span><Banknote size={17} /> 2 · Semester contribution</span>
              <strong className="de-fee-hero">€280–405 / semester</strong>
              <p>
                Payable every semester at every institution here — student union, sports, ticket (Deutschlandticket
                usually included). This is what makes &ldquo;tuition-free&rdquo; not free.
              </p>
              <small>Exact amounts per institution are in the table below, with their published cycle.</small>
            </div>
            <div className="de-fee-card">
              <span><Landmark size={17} /> 3 · Application / processing</span>
              <strong className="de-fee-hero">€75 + €30 (uni-assist)</strong>
              <p>
                €75 for the first programme, €30 for each additional one. Some routes charge separately: EduApplication
                €49.95 at TU Chemnitz pilot programmes. The fee must be PAID and ARRIVE before the deadline (JLU: 14 days early).
              </p>
              <small>{germanyRules.uni_assist}</small>
            </div>
          </div>
        </section>

        <section className="container de-section" id="per-institution">
          <div className="section-kicker"><span>02</span> PER INSTITUTION</div>
          <h2 className="de-h2">Published amounts, <em>institution by institution.</em></h2>
          <div className="de-table-wrap">
            <table className="de-table">
              <thead>
                <tr>
                  <th>Institution</th>
                  <th>Tuition</th>
                  <th>Semester contribution</th>
                  <th>Application / processing fee</th>
                  <th>Programme-level exceptions</th>
                </tr>
              </thead>
              <tbody>
                {germanyUniversities.map((u) => {
                  const programmes = programmesForUniversity(u.id);
                  const paid = programmes.filter((p) => !/no (regular )?tuition/i.test(p.tuition));
                  return (
                    <tr key={u.id}>
                      <td>
                        <strong className="de-cell-title">
                          <Link href={`/germany/universities/${u.slug}`}>{u.shortName}</Link>
                        </strong>
                        <small>{u.city}</small>
                      </td>
                      <td><GValue value={u.tuition} /></td>
                      <td><GValue value={u.semContrib} /></td>
                      <td><GValue value={u.appFee} /></td>
                      <td>
                        {paid.length === 0 ? (
                          <span className="de-chip de-chip-ok">No tuition exceptions published</span>
                        ) : (
                          <ul className="de-fee-exceptions">
                            {paid.map((p) => (
                              <li key={p.id}>
                                <strong>{p.name}</strong> — <GValue value={p.tuition} />
                              </li>
                            ))}
                          </ul>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="de-footnote">
            Amounts are the published 2026/27-cycle figures verified on 2026-11-17 (e.g. Chemnitz €341.40, Rhein-Waal
            €365.10). Semester contributions are re-set each cycle — re-verify before paying. Blocked account for the visa:
            €11,904 (official embassy page linked in the <Link href="/germany#key-facts">key facts</Link>).
          </p>
          <p className="de-global-disclaimer">
            <ShieldCheck size={15} /> Analyst assessment only — no admission or visa guarantee. Fees change; confirm on the
            institution&apos;s official page before payment.
          </p>
          <a className="de-source-link" href="https://www.hochschule-rhein-waal.de/en/study/all-about-university-life/costs-and-funding/tuition-fees" target="_blank" rel="noreferrer">
            <ArrowUpRight size={13} /> Example official contribution page (HSRW)
          </a>
        </section>
      </main>
    </>
  );
}
