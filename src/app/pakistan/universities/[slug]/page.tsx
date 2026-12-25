import { PkStatusBadge } from "@/components/pk-status-badge";
import { SiteHeader } from "@/components/site-shell";
import { ArrowLeft, ArrowUpRight, Camera, ExternalLink, TriangleAlert } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { institutionPhotos } from "@/lib/research";
import { getPkSource, PK_VERIFIED_ON } from "@/lib/pakistan/sources";
import type { PkField } from "@/lib/pakistan/types";
import { PAKISTAN_UNIVERSITIES, getPkUniversity } from "@/lib/pakistan/universities";

export function generateStaticParams() {
  return PAKISTAN_UNIVERSITIES.map((u) => ({ slug: u.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const uni = getPkUniversity(slug);
  const title = uni ? `${uni.shortName} — Pakistan requirements` : "Pakistan requirements";
  const description = uni ? `Source-verified Pakistan admission requirements for ${uni.shortName}: documents, English, maths test, window and fee — each field labelled.` : undefined;
  return { title, description, openGraph: { title, description, images: [{ url: "/brand/og-image.png", width: 1200, height: 630, alt: "GO ABROAD BD" }] } };
}

const FIELD_ROWS: { key: keyof import("@/lib/pakistan/types").PkUniversityRequirements; label: string }[] = [
  { key: "academicRequirements", label: "Academic requirements" },
  { key: "subjectRequirements", label: "Subjects & streams" },
  { key: "secondaryDocuments", label: "Secondary documents" },
  { key: "higherEducationDocuments", label: "Higher-education documents" },
  { key: "attestationChain", label: "Attestation chain" },
  { key: "legalisation", label: "Legalisation" },
  { key: "englishRequirements", label: "English requirements" },
  { key: "mathematicsTest", label: "Mathematics test" },
  { key: "interviewOrAssessment", label: "Interview / assessment" },
  { key: "applicationWindow", label: "Application window" },
  { key: "applicationFee", label: "Application fee" },
  { key: "tuition", label: "Tuition" },
  { key: "recognitionPath", label: "Recognition path" },
  { key: "translation", label: "Translation" },
  { key: "additionalConditions", label: "Additional conditions" },
  { key: "publishedSummary", label: "Published summary" },
];

function renderField(field: PkField) {
  return (
    <>
      <td className="pk-field-value">{field.value}</td>
      <td className="pk-field-status">
        <PkStatusBadge status={field.status} />
        {field.source && getPkSource(field.source) && (
          <a href={getkSourceUrl(field.source!)} target="_blank" rel="noreferrer" className="pk-field-source" aria-label="Open source">
            <ExternalLink size={12} />
          </a>
        )}
      </td>
    </>
  );
}

function getkSourceUrl(key: string): string {
  return getPkSource(key)?.url ?? "#";
}

export default async function PakistanUniversityPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const uni = getPkUniversity(slug);
  if (!uni) notFound();

  const sources = uni.sources.map(getPkSource).filter(Boolean) as NonNullable<ReturnType<typeof getPkSource>>[];

  return (
    <>
      <SiteHeader savedCount={0} />
      <main className="pk-page">
        <section className="simple-hero pk-hero pk-hero-compact">
          <div className="container">
            <div className="eyebrow">
              <span className="eyebrow-rule" /><span className="flag flag-pk" aria-hidden="true" />
              PAKISTAN · {uni.institutionType.toUpperCase()}{uni.priority ? " · PRIORITY DEEP DIVE" : ""}
            </div>
            <h1>{uni.shortName} <em>for Pakistan.</em></h1>
            <p>{uni.name} — sixteen research fields from the Pakistan database, each labelled. Verified {PK_VERIFIED_ON}.</p>
            <div className="pk-hero-meta">
              <PkStatusBadge status={uni.status} />
              <Link href={`/pakistan/universities`} className="pk-back"><ArrowLeft size={14} /> All institutions</Link>
              <a href={`/universities/${uni.slug}`} className="pk-back">Bangladesh profile <ArrowUpRight size={14} /></a>
            </div>
          </div>
        </section>

        {institutionPhotos[uni.slug] && (
          <div className="de-profile-banner">
            <Image
              src={institutionPhotos[uni.slug].src}
              alt={institutionPhotos[uni.slug].alt}
              fill
              sizes="100vw"
              priority
            />
            <span className="de-profile-banner-veil" aria-hidden="true" />
            <a
              className="de-profile-banner-credit"
              href={institutionPhotos[uni.slug].sourceUrl}
              target="_blank"
              rel="noreferrer"
            >
              <Camera size={12} /> <span>{institutionPhotos[uni.slug].credit}</span>
            </a>
          </div>
        )}

        <section className="container pk-detail">
          {uni.publishedSummary.status !== "Officially Confirmed" && (
            <div className="pk-canonical-note">
              <TriangleAlert size={18} />
              <span><strong>Pakistan-specific requirement not officially confirmed. Contact the university.</strong> Where this row shows Not Published or Under Research, that is exactly what it means — no number has been assumed.</span>
            </div>
          )}

          <div className="pk-table-wrap">
            <table className="pk-table pk-field-table">
              <thead>
                <tr>
                  <th className="pk-field-label-col">Field</th>
                  <th>Requirement as published</th>
                  <th className="pk-field-status-col">Status</th>
                </tr>
              </thead>
              <tbody>
                {FIELD_ROWS.map((row) => {
                  const field = uni[row.key] as PkField;
                  if (field === undefined) return null;
                  return (
                    <tr key={row.key}>
                      <td className="pk-field-label">{row.label}</td>
                      {renderField(field)}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {uni.notes.length > 0 && (
            <div className="pk-notes">
              <h2>Research notes</h2>
              {uni.notes.map((n) => (
                <p key={n}><TriangleAlert size={14} /> {n}</p>
              ))}
            </div>
          )}

          {sources.length > 0 && (
          <div className="pk-sources-block">
            <h2>Sources for this row</h2>
            <div className="pk-source-list">
              {sources.map((s) => (
                <a key={s.key} href={s.url} target="_blank" rel="noreferrer" className="pk-source-row">
                  <span className="pk-source-priority">P{s.sourcePriority}</span>
                  <span className="pk-source-main">
                    <strong>{s.title}</strong>
                    <small>{s.publisher} · verified {s.verifiedOn} · {s.nationality} · {s.level}</small>
                  </span>
                  <PkStatusBadge status={s.status} />
                </a>
              ))}
            </div>
            <p className="pk-footnote">Source priority: 1 university sites · 2 regulations · 3 international offices · 4 SKVC · 5 HEC · 6 MOFA. The canonical line for anything unpublished: <em>&ldquo;Pakistan-specific requirement not officially confirmed. Contact the university.&rdquo;</em></p>
          </div>
          )}
        </section>
      </main>
    </>
  );
}
