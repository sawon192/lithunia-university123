import { PkEligibilityTool } from "@/components/pk-eligibility-tool";
import { SiteHeader } from "@/components/site-shell";
import { ArrowRight, ShieldCheck, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { PK_VERIFIED_ON } from "@/lib/pakistan/sources";

export const metadata = {
  title: "Pakistan — Eligibility Check",
  description:
    "Independent Pakistan eligibility engine: SSC/HSSC percentages, streams, degree figures, English test and gap checked against 27 institutions' published Pakistan requirements — Eligible, Conditionally Eligible, Not Eligible or Pending University Confirmation.",
  openGraph: { title: "Pakistan — Eligibility Check", description: "Independent Pakistan eligibility engine: SSC/HSSC percentages, streams, degree figures, English test and gap checked against 27 institutions' published Pakistan requirements — Eligible, Conditionally Eligible, Not Eligible or Pending University Confirmation.", images: [{ url: "/brand/og-image.png", width: 1200, height: 630, alt: "GO ABROAD BD" }] },
};

export default async function PakistanEligibilityPage() {
  return (
    <>
      <SiteHeader savedCount={0} />
      <main className="pk-page">
        <section className="simple-hero pk-hero pk-hero-compact">
          <div className="container">
            <div className="eyebrow"><span className="eyebrow-rule" /><span className="flag flag-pk" aria-hidden="true" /> PAKISTAN · ELIGIBILITY ASSESSMENT</div>
            <h1>Your profile,<br /><em>checked against published rules.</em></h1>
            <p>
              An engine built only on the Pakistan database. Verified failures return Not Eligible; unpublished requirements return
              Pending University Confirmation; anything you have not supplied is flagged as missing — never filled in with an assumption.
            </p>
            <div className="hero-buttons">
              <Link href="/pakistan/universities" className="button button-outline">See the underlying rows <ArrowRight size={16} /></Link>
            </div>
          </div>
        </section>

        <section className="container pk-eligibility">
          <div className="pk-canonical-note">
            <ShieldCheck size={18} />
            <span>
              <strong>How verdicts are produced.</strong> Grade floors are read from each university&apos;s published Pakistan figure
              (LSU 50%, VU 75%/3.00, VILNIUS TECH 60%, VMU 60% — no floor where none is published). English is checked against that
              university&apos;s own list only. OMPT, gap and document rules are applied per institution. The four verdicts: Eligible ·
              Conditionally Eligible · Not Eligible · Pending University Confirmation.
            </span>
          </div>

          <PkEligibilityTool />

          <div className="pk-notes">
            <h2>The Aqsa Haq test case</h2>
            <p>
              <TriangleAlert size={14} /> The brief&apos;s profile — Pakistani national, Humanities, HSSC 600/1100 = 54.55%, nothing else
              supplied — is loadable with one click. Against LSU it clears the published 50% floor but stays Conditionally Eligible
              (English, the 6.50 conversion and documents are missing, and LSU&apos;s FAQ quotes a conflicting 65% figure). Against LIK
              and LTVK it returns Pending University Confirmation, because neither publishes a Pakistan grade floor. At VU, VILNIUS TECH
              and VMU the published floors (75% / 60% / 60%) are not met — Not Eligible, straight from the sources.
            </p>
            <p><TriangleAlert size={14} /> Verified {PK_VERIFIED_ON}. Every verdict links back to the institution row that produced it.</p>
          </div>
        </section>
      </main>
    </>
  );
}
