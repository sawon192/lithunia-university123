import Link from "next/link";
import { SiteHeader } from "@/components/site-shell";
import { GermanyEligibilityTool } from "@/components/germany-eligibility-tool";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { germanyRules } from "@/lib/germany/data";

export const metadata = {
  title: "Germany Eligibility Assessment — Germany 2027/28",
  description:
    "Independent eligibility engine for German admissions: HZB/Studienkolleg pathway gate, Modified Bavarian Formula with visible pass-grade assumptions, English gates with MOI country-list traps, selection class A–F, ordered action plan first.",
  openGraph: { title: "Germany Eligibility Assessment — Germany 2027/28", description: "Independent eligibility engine for German admissions: HZB/Studienkolleg pathway gate, Modified Bavarian Formula with visible pass-grade assumptions, English gates with MOI country-list traps, selection class A–F, ordered action plan first.", images: [{ url: "/brand/og-image.png", width: 1200, height: 630, alt: "GO ABROAD BD" }] },
};

export default function GermanEligibilityPage() {
  return (
    <>
      <SiteHeader savedCount={0} />
      <main className="de-page">
        <section className="simple-hero de-hero">
          <div className="container">
            <div className="eyebrow"><span className="eyebrow-rule" /><span className="flag flag-de" aria-hidden="true" /> GERMANY 2027/28 · ELIGIBILITY ENGINE</div>
            <h1>Where do you <em>actually stand?</em></h1>
            <p>
              Enter your Bangladeshi profile once — SSC/HSC, degree and CGPA, English test, German level, experience — and
              get an ordered action plan plus matches grouped STRONG / GOOD / CONDITIONAL / NOT SUITABLE. The report opens
              with documents, English and pathway actions before any verdict, and every rule shows its source.
            </p>
            <div className="hero-buttons">
              <Link href="/germany/programmes" className="button button-outline">Browse the 118 rows <ArrowUpRight size={16} /></Link>
              <Link href="/germany/methodology" className="button button-outline">How we verify</Link>
            </div>
          </div>
        </section>

        <section className="pk-eligibility container de-eligibility">
          <GermanyEligibilityTool />

          <div className="de-engine-rules">
            <div className="section-kicker"><span>06</span> THE FOUR GATES — IN WORDS</div>
            <div className="de-rule-grid">
              <article>
                <h3>HZB gate (Bachelor&apos;s)</h3>
                <p>{germanyRules.hzb}</p>
              </article>
              <article>
                <h3>Grade conversion</h3>
                <p>{germanyRules.grade_conversion}</p>
              </article>
              <article>
                <h3>English &amp; MOI</h3>
                <p>{germanyRules.moi_warning}</p>
              </article>
              <article>
                <h3>APS — Bangladesh</h3>
                <p>{germanyRules.aps}</p>
              </article>
            </div>
            <p className="de-global-disclaimer">
              <ShieldCheck size={15} /> Analyst assessment only — no admission or visa guarantee. Where a requirement is
              unknown the report says &ldquo;Needs University Confirmation&rdquo; — it never invents a verdict. Verified
              2026-11-17.
            </p>
          </div>
        </section>
      </main>
    </>
  );
}
