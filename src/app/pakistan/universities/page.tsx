import { PkStatusBadge } from "@/components/pk-status-badge";
import { SiteHeader } from "@/components/site-shell";
import { ArrowUpRight, Download, Sparkles } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { institutionPhotos } from "@/lib/research";
import { PK_VERIFIED_ON } from "@/lib/pakistan/sources";
import { PAKISTAN_UNIVERSITIES } from "@/lib/pakistan/universities";

export const metadata = {
  title: "Pakistan — University Requirements",
  description:
    "All 27 Lithuanian institutions with their Pakistan-specific requirements: grade floors, document chains, English lists, maths tests, windows and fees — each field labelled with its verification status.",
  openGraph: { title: "Pakistan — University Requirements", description: "All 27 Lithuanian institutions with their Pakistan-specific requirements: grade floors, document chains, English lists, maths tests, windows and fees — each field labelled with its verification status.", images: [{ url: "/brand/og-image.png", width: 1200, height: 630, alt: "GO ABROAD BD" }] },
};

function csvCell(value: string): string {
  let text = value.replace(/"/g, '""');
  if (/^[=\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text}"`;
}

const CSV_HEADERS = [
  "institution",
  "type",
  "priority",
  "overall_status",
  "academic_requirements",
  "academic_status",
  "secondary_documents",
  "attestation_chain",
  "english_requirements",
  "mathematics_test",
  "application_window",
  "application_fee",
  "sources",
];

function buildCsv(): string {
  const rows = PAKISTAN_UNIVERSITIES.map((u) =>
    [
      u.name,
      u.institutionType,
      u.priority ? "priority" : "",
      u.status,
      u.academicRequirements.value,
      u.academicRequirements.status,
      u.secondaryDocuments.value,
      u.attestationChain.value,
      u.englishRequirements.value,
      u.mathematicsTest.value,
      u.applicationWindow.value,
      u.applicationFee.value,
      u.sources.join(" | "),
    ]
      .map(csvCell)
      .join(","),
  );
  return [CSV_HEADERS.map(csvCell).join(","), ...rows].join("\r\n");
}

export default async function PakistanUniversitiesPage() {
  const csv = buildCsv();
  const priority = PAKISTAN_UNIVERSITIES.filter((u) => u.priority);
  const rest = PAKISTAN_UNIVERSITIES.filter((u) => !u.priority);

  return (
    <>
      <SiteHeader savedCount={0} />
      <main className="pk-page">
        <section className="simple-hero pk-hero pk-hero-compact">
          <div className="container">
            <div className="eyebrow"><span className="eyebrow-rule" /><span className="flag flag-pk" aria-hidden="true" /> PAKISTAN · INSTITUTION DIRECTORY</div>
            <h1>Requirements, <em>institution by institution.</em></h1>
            <p>
              Sixteen research fields per institution, each with its own label: Officially Confirmed, University Confirmation Required,
              Not Published or Under Research. The Pakistan database only — Bangladesh requirements are never copied in.
            </p>
            <div className="hero-buttons">
              <a className="button button-gold" href={`data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`} download="pakistan-requirements.csv">
                <Download size={16} /> Export combined CSV
              </a>
              <Link href="/pakistan" className="button button-outline">Back to the guide</Link>
            </div>
          </div>
        </section>

        <section className="container pk-directory">
          <div className="section-heading-row">
            <div>
              <div className="section-kicker"><span>01</span> PRIORITY DEEP DIVES</div>
              <h2>The ten researched <em>in detail.</em></h2>
              <p>LSU, LIK, LTVK, VBC, KSU, Kauno kolegija, VU, VMU, KTU and MRU — full Pakistan rows where the university publishes one.</p>
            </div>
            <span className="colleges-count">{priority.length} PRIORITY <span>↗</span></span>
          </div>
          <div className="pk-card-grid">
            {priority.map((u) => (
              <Link key={u.slug} href={`/pakistan/universities/${u.slug}`} className="pk-card">
                {institutionPhotos[u.slug] && (
                  <span className="pk-card-media">
                    <Image
                      src={institutionPhotos[u.slug].src}
                      alt={institutionPhotos[u.slug].alt}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 340px"
                    />
                  </span>
                )}
                <span className="pk-card-flag"><Sparkles size={12} /> PRIORITY</span>
                <span className="pk-card-type">{u.institutionType}</span>
                <h3>{u.shortName}</h3>
                <p className="pk-card-name">{u.name}</p>
                <p className="pk-card-summary">{u.publishedSummary.value}</p>
                <div className="pk-card-foot">
                  <PkStatusBadge status={u.status} />
                  <span className="pk-card-more">16 fields <ArrowUpRight size={13} /></span>
                </div>
              </Link>
            ))}
          </div>

          <div className="section-heading-row pk-directory-gap">
            <div>
              <div className="section-kicker"><span>02</span> ALL OTHER INSTITUTIONS</div>
              <h2>The remaining <em>{rest.length}.</em></h2>
              <p>General international facts (window, fee, English list) are confirmed; Pakistan-specific fields carry their honest label.</p>
            </div>
            <span className="colleges-count">{PAKISTAN_UNIVERSITIES.length} TOTAL <span>↗</span></span>
          </div>
          <div className="pk-table-wrap">
            <table className="pk-table">
              <thead>
                <tr>
                  <th>Institution</th>
                  <th>Type</th>
                  <th>Academic floor (Pakistan)</th>
                  <th>Window</th>
                  <th>Fee</th>
                  <th>Row status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {rest.map((u) => (
                  <tr key={u.slug}>
                    <td>
                      <span className="pk-inst-cell">
                        <span className="pk-row-thumb" aria-hidden="true">
                          {institutionPhotos[u.slug] && (
                            <Image src={institutionPhotos[u.slug].src} alt="" fill sizes="72px" />
                          )}
                        </span>
                        <span className="pk-inst-names">
                          <strong>{u.shortName}</strong>
                          <small>{u.name}</small>
                        </span>
                      </span>
                    </td>
                    <td>{u.institutionType}</td>
                    <td><PkStatusBadge status={u.academicRequirements.status} /></td>
                    <td>{u.applicationWindow.value.replace("Published international admissions window: ", "").replace(" No separate Pakistan window exists — Pakistani applicants follow the university's general non-EU cycle.", "")}</td>
                    <td>{u.applicationFee.value.replace("Application fee: ", "").replace(" (published for all international applicants).", "")}</td>
                    <td><PkStatusBadge status={u.status} /></td>
                    <td><Link href={`/pakistan/universities/${u.slug}`} aria-label={`Open ${u.shortName} Pakistan requirements`}><ArrowUpRight size={16} /></Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="pk-footnote">Verified {PK_VERIFIED_ON}. Export includes all 26 institutions and every source key. The canonical line applies wherever a field is unpublished: <em>&ldquo;Pakistan-specific requirement not officially confirmed. Contact the university.&rdquo;</em></p>
        </section>
      </main>
    </>
  );
}
