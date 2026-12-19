import { getEnglishAlternatives, getStandardScores } from "../english-alternatives";
import { sources as researchSources } from "../research";
import { PAKISTAN_SOURCES } from "./sources";
import type { PkVerificationStatus } from "./types";

/**
 * Pakistan document checklist, per-university English comparison and the
 * document-legalisation flow. Every item carries one of the four protocol
 * labels and, where it exists, the source that published it.
 */

export type PkDocumentTier = "Mandatory" | "Conditional" | "Institution-specific";

export interface PkDocumentItem {
  id: string;
  title: string;
  detail: string;
  tier: PkDocumentTier;
  status: PkVerificationStatus;
  source?: string;
}

export const PK_DOCUMENT_CHECKLIST: PkDocumentItem[] = [
  /* ── Mandatory ── */
  {
    id: "passport",
    title: "Passport",
    detail:
      "Valid travel document for the application and the residence permit. LSU publishes that the passport must be valid for at least two years; other universities publish their own validity rules — check each one.",
    tier: "Mandatory",
    status: "University Confirmation Required",
    source: "lsuGeneral",
  },
  {
    id: "ssc",
    title: "SSC / Matric certificate + Statement of Marks",
    detail:
      "Secondary School Examination Certificate and its statement of marks, attested by the Inter Board Committee of Chairmen (IBCC). SKVC requires the original; Kauno kolegija and VILNIUS TECH repeat the IBCC attestation on their Pakistan rows.",
    tier: "Mandatory",
    status: "Officially Confirmed",
    source: "skvcPk",
  },
  {
    id: "hssc",
    title: "HSSC / Intermediate certificate + Statement of Marks",
    detail:
      "Higher Secondary School Examination Certificate and statement of marks, attested by IBCC and the Ministry of Foreign Affairs (original), as published by SKVC, LSU, VU, VILNIUS TECH, MRU, VMU and Kauno kolegija.",
    tier: "Mandatory",
    status: "Officially Confirmed",
    source: "skvcPk",
  },
  {
    id: "degree",
    title: "Degree certificate + full academic transcript (Master's applicants)",
    detail:
      "Bachelor diploma and full transcript attested by the Higher Education Commission (HEC) and the Ministry of Foreign Affairs — SKVC's Pakistan requirement for higher education, repeated on the LSU, VU, VILNIUS TECH, MRU and VMU rows.",
    tier: "Mandatory",
    status: "Officially Confirmed",
    source: "skvcPk",
  },
  {
    id: "english",
    title: "English proficiency certificate",
    detail:
      "A test score from the list the university itself publishes — never assume a certificate accepted at one university is accepted at another. See the English requirements comparison for each institution's own list.",
    tier: "Mandatory",
    status: "Officially Confirmed",
  },
  {
    id: "translation",
    title: "Official translation (where documents are not in English or Lithuanian)",
    detail:
      "An official translation bound together with the certified true copy and confirmed by the translator's signature — the standard rule published by VU, VMU and VILNIUS TECH.",
    tier: "Mandatory",
    status: "Officially Confirmed",
    source: "vilniusTechAdmission",
  },
  {
    id: "apostille",
    title: "Apostille from MOFA Pakistan",
    detail:
      "Pakistan has been a party to the Apostille Convention since 9 March 2023; MOFA Islamabad and its liaison offices issue the Apostille. School documents carry the IBCC attestation first, degrees the HEC attestation first — the Apostille is the step that follows.",
    tier: "Mandatory",
    status: "Officially Confirmed",
    source: "mofaPk",
  },
  /* ── Conditional ── */
  {
    id: "dae",
    title: "DAE diploma + examination results (Diploma of Associate Engineer holders)",
    detail:
      "Required only for DAE holders. LSU assesses relatedness from the diploma and results; MRU publishes that a DAE diploma does not grant access to its Bachelor's programmes.",
    tier: "Conditional",
    status: "Officially Confirmed",
    source: "lsuPk",
  },
  {
    id: "sealed-transcript",
    title: "Sealed transcript sent directly by the institution (VMU, MRU Master's)",
    detail:
      "VMU and MRU require the official transcript to arrive in a sealed, stamped envelope or directly from the registrar's official e-mail address — the applicant cannot send it themselves.",
    tier: "Conditional",
    status: "Officially Confirmed",
    source: "vmuCountry",
  },
  {
    id: "gap-docs",
    title: "Work-experience certificates (study gap)",
    detail:
      "VILNIUS TECH accepts credible work-experience certificates when the Master's gap exceeds three years; VMU runs a skills and knowledge test after a five-year gap. No other gap rule has been published for Pakistan.",
    tier: "Conditional",
    status: "Officially Confirmed",
    source: "vilniusTechAdmission",
  },
  {
    id: "current-grades",
    title: "Final graduation documents (Pakistani citizens cannot apply with current grades at VU)",
    detail:
      "VU's early-results exemption list covers other countries and IB/A-level routes but explicitly excludes citizens of Bangladesh, Nepal and Pakistan — final documents are required (general deadline: before 20 August).",
    tier: "Conditional",
    status: "Officially Confirmed",
    source: "vuCountry",
  },
  /* ── Institution-specific ── */
  {
    id: "lik-fee",
    title: "LIK: €100 application fee by bank transfer + notarised passport copy + 3×4 photo",
    detail:
      "Transferred to SEB IBAN LT54 7044 0600 0301 1752 with the reference ID_number_Name_Surname_Application-fee 2026; bank charges borne by the payer.",
    tier: "Institution-specific",
    status: "Officially Confirmed",
    source: "likApply",
  },
  {
    id: "lik-maths",
    title: "LIK: university mathematics examination (pass ≥70%) + English interview",
    detail:
      "All candidates take LIK's own mathematics exam and an English interview — this is not an OMPT certificate.",
    tier: "Institution-specific",
    status: "Officially Confirmed",
    source: "likApply",
  },
  {
    id: "vu-motivation",
    title: "VU: motivation letter (1,200–4,000 characters) + passport/ID copy",
    detail:
      "Required with every VU application; VU accepts only language-proof methods from its approved list.",
    tier: "Institution-specific",
    status: "Officially Confirmed",
    source: "vuCountry",
  },
  {
    id: "vmu-pack",
    title: "VMU: motivational letter (1,200–3,000 characters) + CV + 3×4 photo + notarised passport copy",
    detail:
      "VMU offers no preparatory programme or English-language testing — a valid B2 certificate must be in the application, and documents need notary certification plus Apostille.",
    tier: "Institution-specific",
    status: "Officially Confirmed",
    source: "vmuFaq",
  },
  {
    id: "ompt-upload",
    title: "OMPT certificate uploaded to the application (VU, VILNIUS TECH, MRU, KU)",
    detail:
      "Where OMPT applies, the certificate must be uploaded with the application: VILNIUS TECH (60% university / 50% professional Bachelor's for Pakistan graduates), KU (OMPT-A ≥55%, named for Pakistan), VU (listed programmes, 55–70%), MRU (result required, version and pass mark to confirm).",
    tier: "Institution-specific",
    status: "Officially Confirmed",
    source: "vilniusTechCountry",
  },
];

/* ── Per-university English comparison ──────────────────────────────── */

export interface PkEnglishRow {
  slug: string;
  name: string;
  shortName: string;
  priority: boolean;
  ielts: string;
  pte: string;
  toefl: string;
  others: string[];
  moi: string;
  internal: string;
  sourceLabel: string;
  sourceUrl: string;
  verifiedAt: string;
  status: PkVerificationStatus;
}

const PRIORITY_ENGLISH = new Set([
  "lithuanian-sports-university",
  "lithuanian-engineering-college",
  "lithuania-business-college",
  "vilnius-business-college",
  "kazimieras-simonavicius-university",
  "kauno-kolegija",
  "vilnius-university",
  "vytautas-magnus-university",
  "kaunas-university-of-technology",
  "mykolas-romeris-university",
]);

/** One row per institution — each list is that university's own publication. */
export function pkEnglishRows(
  institutions: { slug: string; name: string; shortName: string }[],
): PkEnglishRow[] {
  return institutions.map((inst) => {
    const s = getStandardScores(inst.slug);
    const a = getEnglishAlternatives(inst.slug);
    const others = [...a.alternativeEnglishCertificates];
    const named = ![s.ielts, s.pte, s.toefl].every((v) => v.startsWith("Not published"));
    const moiLabels: Record<string, string> = {
      accepted: "MOI accepted (conditions apply — read the institution's note)",
      conditional: "MOI conditional",
      not_accepted: "MOI not accepted",
      unconfirmed: "Not confirmed",
    };
    const internal = a.internalEnglishTest.available
      ? a.internalEnglishTest.name ?? "Published internal test"
      : "None published";
    return {
      slug: inst.slug,
      name: inst.name,
      shortName: inst.shortName,
      priority: PRIORITY_ENGLISH.has(inst.slug),
      ielts: s.ielts,
      pte: s.pte,
      toefl: s.toefl,
      others,
      moi: moiLabels[a.moiAccepted] ?? a.moiAccepted,
      internal,
      sourceLabel: a.englishRequirementSource,
      sourceUrl: sourceUrlOf(a.englishRequirementSource),
      verifiedAt: a.englishRequirementVerifiedAt,
      status: named || others.length > 0 || a.moiAccepted !== "unconfirmed" ? "Officially Confirmed" : "Not Published",
    };
  });
}

/* The shared research holds the official page each English list was read on. */
function sourceUrlOf(key: string): string {
  const entry = (researchSources as Record<string, { url?: string } | undefined>)[key];
  return entry?.url ?? "";
}

/* ── Document legalisation flow ─────────────────────────────────────── */

export interface LegalisationStep {
  id: string;
  step: string;
  appliesTo: string;
  detail: string;
  status: PkVerificationStatus;
  source: string;
}

export const PK_LEGALISATION_STEPS: LegalisationStep[] = [
  {
    id: "ibcc",
    step: "1 · IBCC attestation — school documents",
    appliesTo: "SSC / Matric and HSSC / Intermediate certificates and statements of marks",
    detail:
      "The Inter Board Committee of Chairmen attests the school documents. This is the first link in every published Pakistan row (SKVC, LSU, VU, VILNIUS TECH, MRU, VMU, Kauno kolegija).",
    status: "Officially Confirmed",
    source: "skvcPk",
  },
  {
    id: "hec",
    step: "2 · HEC attestation — degrees and transcripts",
    appliesTo: "Bachelor/Master diploma and full academic transcript",
    detail:
      "The Higher Education Commission attests higher-education documents before the Apostille — required by SKVC's Pakistan row and by LSU, VU, VILNIUS TECH, MRU and VMU for Master's applicants.",
    status: "Officially Confirmed",
    source: "skvcPk",
  },
  {
    id: "mofa-apostille",
    step: "3 · MoFA Apostille — the step that completes legalisation",
    appliesTo: "All Pakistan-issued public documents",
    detail:
      "Pakistan acceded on 8 July 2022 and the Convention entered into force on 9 March 2023. MOFA Islamabad and its liaison offices issue Apostilles (apostille.mofa.gov.pk). Objections were raised by eight states (Germany, Poland, Czechia, Austria, Finland, Netherlands, Greece, Denmark) and Pakistan does not apply the Convention with India — Lithuania is not among them, so the Apostille route applies between Pakistan and Lithuania.",
    status: "Officially Confirmed",
    source: "hcchPakistan",
  },
  {
    id: "lithuanian-side",
    step: "4 · Lithuanian side — Apostille accepted, no consular legalisation",
    appliesTo: "Documents presented to Lithuanian universities and SKVC",
    detail:
      "Universities publishing their own rules (LSU, VU, VMU, VILNIUS TECH) accept an Apostille in place of consular legalisation for documents from Convention states, and certified copies may be certified by the issuing institution, a notary or an Apostille.",
    status: "Officially Confirmed",
    source: "vilniusTechAdmission",
  },
  {
    id: "skvc",
    step: "5 · SKVC recognition — the qualification decision",
    appliesTo: "Anyone whose previous qualification was issued abroad",
    detail:
      "Apply through epe.skvc.lt with the documents SKVC's Pakistan row lists: originals where stated, full-colour scans of everything, IBCC+MoFA for school documents, HEC+MoFA for degrees. A Lithuanian institution cannot finalise admission without the recognition outcome.",
    status: "Officially Confirmed",
    source: "skvcPk",
  },
  {
    id: "originals-on-arrival",
    step: "6 · Originals on arrival — needs confirmation per university",
    appliesTo: "Documents uploaded with the application",
    detail:
      "VU and VILNIUS TECH publish that originals and certified copies must be presented in Lithuania. Whether every university asks for originals on arrival has not been published for Pakistan — confirm with each admissions office.",
    status: "University Confirmation Required",
    source: "vuCountry",
  },
  {
    id: "hec-process",
    step: "HEC's own attestation process — under research",
    appliesTo: "Degree holders starting the chain in Pakistan",
    detail:
      "What HEC's published attestation process requires (fees, appointments, documents) has not been recorded from HEC's own site in this section — the requirement itself is confirmed through the Lithuanian sources above. Verify the process on hec.gov.pk before starting.",
    status: "Under Research",
    source: "skvcPk",
  },
];

export function pkSourceCount(): number {
  return Object.keys(PAKISTAN_SOURCES).length;
}
