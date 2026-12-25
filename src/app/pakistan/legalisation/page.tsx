import { PkStatusBadge } from "@/components/pk-status-badge";
import { SiteHeader } from "@/components/site-shell";
import { ArrowUpRight, Landmark, ScrollText, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { PK_LEGALISATION_STEPS } from "@/lib/pakistan/content";
import { PAKISTAN_SOURCES, PK_VERIFIED_ON } from "@/lib/pakistan/sources";

export const metadata = {
  title: "Pakistan — Document Legalisation",
  description:
    "IBCC attestation, HEC attestation, the MoFA Apostille (in force for Pakistan since 9 March 2023), what Lithuanian universities accept, and SKVC recognition — confirmed versus needs-confirmation.",
  openGraph: { title: "Pakistan — Document Legalisation", description: "IBCC attestation, HEC attestation, the MoFA Apostille (in force for Pakistan since 9 March 2023), what Lithuanian universities accept, and SKVC recognition — confirmed versus needs-confirmation.", images: [{ url: "/brand/og-image.png", width: 1200, height: 630, alt: "GO ABROAD BD" }] },
};

export default async function PakistanLegalisationPage() {
  const confirmed = PK_LEGALISATION_STEPS.filter((s) => s.status === "Officially Confirmed");
  const needsConfirmation = PK_LEGALISATION_STEPS.filter((s) => s.status !== "Officially Confirmed");
  const hcch = PAKISTAN_SOURCES.hcchPakistan;
  const mofa = PAKISTAN_SOURCES.mofaPk;

  return (
    <>
      <SiteHeader savedCount={0} />
      <main className="pk-page">
        <section className="simple-hero pk-hero pk-hero-compact">
          <div className="container">
            <div className="eyebrow"><span className="eyebrow-rule" /><span className="flag flag-pk" aria-hidden="true" /> PAKISTAN · DOCUMENT LEGALISATION</div>
            <h1>From IBCC to SKVC —<br /><em>the legalisation chain.</em></h1>
            <p>
              What is confirmed by official sources, and what still needs a university or authority to confirm it. Pakistan has been a
              party to the Apostille Convention since 9 March 2023 — the chain below is the one Pakistani documents actually travel.
            </p>
            <div className="hero-buttons">
              <Link href="/pakistan/documents" className="button button-gold">Full document checklist <ArrowUpRight size={16} /></Link>
              <Link href="/pakistan/eligibility" className="button button-outline">Check your profile</Link>
            </div>
          </div>
        </section>

        <section className="container pk-legalisation">
          <div className="section-heading-row">
            <div>
              <div className="section-kicker"><span>01</span> THE CHAIN</div>
              <h2>Six steps, <em>two labels.</em></h2>
              <p>Confirmed steps cite the authority that publishes them. Everything else carries University Confirmation Required or Under Research — never an assumed requirement.</p>
            </div>
            <span className="colleges-count">{confirmed.length} CONFIRMED · {needsConfirmation.length} TO CONFIRM <span>↗</span></span>
          </div>

          <div className="pk-steps">
            {PK_LEGALISATION_STEPS.map((step) => {
              const source = PAKISTAN_SOURCES[step.source];
              return (
                <div className={`pk-step ${step.status === "Officially Confirmed" ? "pk-step-confirmed" : "pk-step-pending"}`} key={step.id}>
                  <div className="pk-step-head">
                    <h3>{step.step}</h3>
                    <PkStatusBadge status={step.status} />
                  </div>
                  <p className="pk-step-applies"><strong>Applies to:</strong> {step.appliesTo}</p>
                  <p>{step.detail}</p>
                  {source && (
                    <a href={source.url} target="_blank" rel="noreferrer" className="pk-doc-source">
                      {source.publisher} · {source.title} · verified {source.verifiedOn} <ArrowUpRight size={13} />
                    </a>
                  )}
                </div>
              );
            })}
          </div>

          <div className="pk-legal-grid">
            <div className="pk-legal-card pk-legal-confirmed">
              <span className="pk-legal-icon"><Landmark size={22} strokeWidth={1.6} /></span>
              <h3>Confirmed by official sources</h3>
              <ul>
                <li>IBCC attestation for SSC/HSSC certificates and statements of marks (SKVC, LSU, VU, VILNIUS TECH, MRU, VMU, KK).</li>
                <li>HEC attestation for degrees and full transcripts (SKVC and every published Master&apos;s row).</li>
                <li>MoFA Apostille completes the chain — Convention in force for Pakistan 9 March 2023; MOFA issues at apostille.mofa.gov.pk.</li>
                <li>Lithuania is not among the objecting states, so the Apostille route applies between Pakistan and Lithuania.</li>
                <li>SKVC recognition (epe.skvc.lt) with originals where stated and full-colour scans.</li>
              </ul>
              <a href={hcch.url} target="_blank" rel="noreferrer">HCCH status table <ArrowUpRight size={14} /></a>
              <a href={mofa.url} target="_blank" rel="noreferrer">MOFA accession notice <ArrowUpRight size={14} /></a>
            </div>
            <div className="pk-legal-card pk-legal-pending">
              <span className="pk-legal-icon"><TriangleAlert size={22} strokeWidth={1.6} /></span>
              <h3>Needs confirmation — never assumed</h3>
              <ul>
                <li>HEC&apos;s own process page (fees, appointments) has not been recorded here — verify on hec.gov.pk before starting the chain.</li>
                <li>Whether a specific university wants originals on arrival — VU and VILNIUS TECH publish it; the rest must be asked.</li>
                <li>Whether a university asks for the IBCC→MoFA chain beyond what SKVC requires (LIK states only &ldquo;legalised copy&quot;).</li>
                <li>Any university without a Pakistan row: <em>&ldquo;Pakistan-specific requirement not officially confirmed. Contact the university.&rdquo;</em></li>
              </ul>
            </div>
          </div>

          <div className="pk-canonical-note pk-canonical-final">
            <ScrollText size={18} />
            <span>
              <strong>Order of operations for a Pakistani applicant:</strong> IBCC (school) or HEC (degrees) → MoFA Apostille → upload per
              the university&apos;s row → SKVC recognition → admission decision. Start attestation early: a pending attestation holds up the
              whole application.
            </span>
          </div>
          <p className="pk-footnote">Sources verified {PK_VERIFIED_ON}: HCCH status table, Pakistan MOFA, SKVC, LSU, VU, VILNIUS TECH, MRU, VMU, Kauno kolegija.</p>
        </section>
      </main>
    </>
  );
}
