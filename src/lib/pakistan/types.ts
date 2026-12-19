/**
 * Pakistan admission section — shared types.
 *
 * The Pakistan database is logically separate from the Bangladesh data in
 * `src/lib/research.ts` / `src/lib/colleges.ts`. Nothing here restates a
 * Bangladesh requirement; every field carries its own verification status so
 * the four labels the research protocol requires can be rendered verbatim:
 *
 *   Officially Confirmed · University Confirmation Required · Not Published · Under Research
 *
 * No number may appear in a field whose status is not "Officially Confirmed".
 */

export type PkVerificationStatus =
  | "Officially Confirmed"
  | "University Confirmation Required"
  | "Not Published"
  | "Under Research";

/** Source priority: 1 university sites · 2 regulations · 3 international offices · 4 SKVC · 5 HEC · 6 MOFA. */
export type PkSourcePriority = 1 | 2 | 3 | 4 | 5 | 6;

export interface PkSource {
  key: string;
  title: string;
  url: string;
  publisher: string;
  sourcePriority: PkSourcePriority;
  status: PkVerificationStatus;
  /** Date the source was read and its content recorded here. */
  verifiedOn: string;
  nationality: "Pakistan";
  level: string;
  note?: string;
}

/** One researched fact, with the label that says how far it is verified. */
export interface PkField {
  value: string;
  status: PkVerificationStatus;
  /** Key into PAKISTAN_SOURCES when the field has a source. */
  source?: string;
}

/**
 * Pakistan requirements record — exactly 16 requirement fields per
 * institution, each independently labelled. `slug` matches the shared
 * institution slug so the Pakistan detail page can sit beside the existing
 * Bangladesh page without merging the two databases.
 */
export interface PkUniversityRequirements {
  slug: string;
  name: string;
  shortName: string;
  institutionType: "University" | "College";
  /** Top-ten deep-dive institutions from the research brief. */
  priority: boolean;
  /** Overall label for the institution's Pakistan row. */
  status: PkVerificationStatus;
  /* ── the 16 requirement fields ── */
  academicRequirements: PkField;
  subjectRequirements: PkField;
  secondaryDocuments: PkField;
  higherEducationDocuments: PkField;
  attestationChain: PkField;
  legalisation: PkField;
  englishRequirements: PkField;
  mathematicsTest: PkField;
  interviewOrAssessment: PkField;
  applicationWindow: PkField;
  applicationFee: PkField;
  tuition: PkField;
  recognitionPath: PkField;
  translation: PkField;
  additionalConditions: PkField;
  publishedSummary: PkField;
  /* ── metadata ── */
  sources: string[];
  notes: string[];
}

/* ── Independent Pakistan eligibility engine ─────────────────────────── */

export type PkLevel = "Bachelor" | "Master";

export interface PkStudentProfile {
  name: string;
  nationality: string;
  /** Matric / SSC — percentage of maximum, if known. */
  sscPercent?: number;
  /** HSSC / Intermediate / FA / FSc / ICS / ICom — percentage of maximum. */
  hsscPercent?: number;
  /** e.g. Pre-Engineering, Pre-Medical, Humanities, Commerce, ICS. */
  hsscGroup?: string;
  sscPassYear?: number;
  hsscPassYear?: number;
  bachelorCgpa?: number;
  bachelorPercent?: number;
  degreeSubject?: string;
  englishTest?: string;
  englishScore?: number;
  level: PkLevel;
  subject?: string;
  gapYears?: number;
}

export type PkVerdict =
  | "Eligible"
  | "Conditionally Eligible"
  | "Not Eligible"
  | "Pending University Confirmation";

export interface PkAssessment {
  slug: string;
  name: string;
  priority: boolean;
  verdict: PkVerdict;
  /** Rules that were checked and met, each citing its published source. */
  met: string[];
  /** Verified published rules the profile fails. */
  failed: string[];
  /** Information the profile does not contain, or requirements no university publishes. */
  missing: string[];
}
