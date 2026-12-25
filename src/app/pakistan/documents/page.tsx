import { PkStatusBadge } from "@/components/pk-status-badge";
import { SiteHeader } from "@/components/site-shell";
import { ArrowRight, ArrowUpRight, ClipboardCheck, ShieldCheck, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { PK_DOCUMENT_CHECKLIST, type PkDocumentTier } from "@/lib/pakistan/content";
import { PAKISTAN_SOURCES, PK_VERIFIED_ON } from "@/lib/pakistan/sources";

export const metadata = {
  title: "Pakistan — Document Checklist",
  description:
    "Mandatory, conditional and institution-specific documents for Pakistani applicants to Lithuanian universities: SSC/HSSC chains, IBCC and HEC attestation, MoFA Apostille, sealed transcripts and university extras.",
  openGraph: { title: "Pakistan — Document Checklist", description: "Mandatory, conditional and institution-specific documents for Pakistani applicants to Lithuanian universities: SSC/HSSC chains, IBCC and HEC attestation, MoFA Apostille, sealed transcripts and university extras.", images: [{ url: "/brand/og-image.png", width: 1200, height: 630, alt: "GO ABROAD BD" }] },
};

const TIERS: { id: PkDocumentTier; title: string; body: string }[] = [
  {
    id: "Mandatory",
    title: "Mandatory for every applicant",
    body: "The baseline every Pakistani applicant needs — school and degree documents through their attestation chains, the Apostille, English proof and translations.",
  },
  {
    id: "Conditional",
    title: "Conditional — depends on your situation",
    body: "Required only if a condition applies to you: DAE holders, sealed-transcript universities, study gaps, or applying before final documents exist.",
  },
  {
    id: "Institution-specific",
    title: "Institution-specific extras",
    body: "What individual universities add on top: fees by bank transfer, motivation letters, maths tests and OMPT uploads.",
  },
];

export default async function PakistanDocumentsPage() {
  const skvc = PAKISTAN_SOURCES.skvcPk;

  return (
    <>
      <SiteHeader savedCount={0} />
      <main className="pk-page">
        <section className="simple-hero pk-hero pk-hero-compact">
          <div className="container">
            <div className="eyebrow"><span className="eyebrow-rule" /><span className="flag flag-pk" aria-hidden="true" /> PAKISTAN · DOCUMENT CHECKLIST</div>
            <h1>Your documents,<br /><em>chain by chain.</em></h1>
            <p>
              Split into mandatory, conditional and institution-specific items — every line with its verification label and source.
              Nothing is assumed: where a university publishes no Pakistan document row, the checklist says so.
            </p>
            <div className="hero-buttons">
              <Link href="/pakistan/legalisation" className="button button-gold">Legalisation steps <ArrowRight size={16} /></Link>
              <Link href="/pakistan/universities" className="button button-outline">Per-institution rows</Link>
            </div>
          </div>
        </section>

        <section className="container pk-checklist">
          <div className="pk-chain-strip">
            <div className="pk-chain-step">
              <span><ClipboardCheck size={18} /></span>
              <strong>IBCC</strong>
              <small>School documents</small>
            </div>
            <i>→</i>
            <div className="pk-chain-step">
              <span><ShieldCheck size={18} /></span>
              <strong>HEC</strong>
              <small>Degrees &amp; transcripts</small>
            </div>
            <i>→</i>
            <div className="pk-chain-step">
              <span><ArrowUpRight size={18} /></span>
              <strong>MoFA Apostille</strong>
              <small>Completes legalisation</small>
            </div>
            <i>→</i>
            <div className="pk-chain-step">
              <span><TriangleAlert size={18} /></span>
              <strong>SKVC</strong>
              <small>Recognition decision</small>
            </div>
          </div>

          {TIERS.map((tier) => {
            const items = PK_DOCUMENT_CHECKLIST.filter((d) => d.tier === tier.id);
            return (
              <div className="pk-tier" key={tier.id}>
                <div className="section-heading-row">
                  <div>
                    <div className="section-kicker"><span>{tier.id === "Mandatory" ? "01" : tier.id === "Conditional" ? "02" : "03"}</span> {tier.title.toUpperCase()}</div>
                    <h2>{tier.title.split(" — ")[0]} <em>{tier.id === "Mandatory" ? "always." : tier.id === "Conditional" ? "if it applies." : "on top."}</em></h2>
                    <p>{tier.body}</p>
                  </div>
                  <span className="colleges-count">{items.length} ITEMS <span>↗</span></span>
                </div>
                <div className="pk-doc-list">
                  {items.map((item) => {
                    const source = item.source ? PAKISTAN_SOURCES[item.source] : undefined;
                    return (
                      <div className="pk-doc-item" key={item.id}>
                        <div className="pk-doc-head">
                          <h3>{item.title}</h3>
                          <PkStatusBadge status={item.status} />
                        </div>
                        <p>{item.detail}</p>
                        {source && (
                          <a href={source.url} target="_blank" rel="noreferrer" className="pk-doc-source">
                            {source.publisher} · {source.title} · verified {source.verifiedOn} <ArrowUpRight size={13} />
                          </a>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}

          <div className="pk-canonical-note pk-canonical-final">
            <TriangleAlert size={18} />
            <span>
              <strong>Pakistan-specific requirement not officially confirmed. Contact the university.</strong> Use this line whenever an
              institution has not published its own Pakistan row — {skvc.publisher}&apos;s chain and the MoFA Apostille route still apply to
              recognition, but the university&apos;s own upload list must be confirmed with its admissions office.
            </span>
          </div>
          <p className="pk-footnote">Checklist verified {PK_VERIFIED_ON} against SKVC, LSU, VU, VILNIUS TECH, MRU, VMU, Kauno kolegija, LIK and MOFA sources.</p>
        </section>
      </main>
    </>
  );
}
