/**
 * Germany 2027/28 — normalized types.
 *
 * The source file (germany-data.json) carries two record schemas: a compact
 * one (prog/deg/subj/…) and a long one (programme/degree/subject/…). The
 * normalizer in data.ts maps both onto these types. Nothing is invented:
 * where the source has no value the field stays undefined or keeps the
 * literal honesty label ("Not Published", "Needs University Confirmation",
 * "Not Yet Published", "Rolling Admission", "Unconfirmed") so the UI can
 * render it as a visible chip.
 */

export type HonestyLabel =
  | "Not Published"
  | "Not Yet Published"
  | "Needs University Confirmation"
  | "Rolling Admission"
  | "Unconfirmed";

export const HONESTY_LABELS: HonestyLabel[] = [
  "Not Published",
  "Not Yet Published",
  "Needs University Confirmation",
  "Rolling Admission",
  "Unconfirmed",
];

/** True when a value is one of the protocol's honesty labels (or "-"). */
export function isHonestyLabel(value: string | undefined): boolean {
  if (!value) return false;
  const v = value.trim();
  if (v === "-" || v === "") return true;
  return HONESTY_LABELS.some((l) => v === l || v.startsWith(`${l} (`) || v.startsWith(`${l}:`));
}

export interface GermanyUniversity {
  id: string;
  slug: string;
  shortName: string;
  name: string;
  nameAlt?: string;
  city: string;
  state?: string;
  type: string;
  category?: string;
  website: string;
  intlOffice?: string;
  portal: string;
  appRoute?: string;
  appFee: string;
  tuition: string;
  semContrib: string;
  intakes?: string;
  winterIntake?: string;
  summerIntake?: string;
  bachAvailable?: string;
  mastAvailable?: string;
  bdNote?: string;
  sourceNote?: string;
  status: string;
  set: "core9" | "top5";
}

export type ProgrammeLevel = "Bachelor" | "Master";

export interface GermanyProgramme {
  /** Stable slug: uni-slug + programme slug. */
  id: string;
  level: ProgrammeLevel;
  uniId: string;
  uniShort: string;
  name: string;
  degree: string;
  subject: string;
  category?: string;
  language: string;
  duration: string;
  ects?: string;
  intake?: string;
  city?: string;

  /* Deadlines (raw published strings — never rephrased) */
  deadlineWinter?: string;
  deadlineSummer?: string;
  deadlineEu?: string;
  opening?: string;
  intlDeadline?: string;
  bdDeadline?: string;
  uaWindow?: string;
  deadlineStatus?: string;
  offersWinter?: string;
  offersSummer?: string;

  /* Fees */
  appFee: string;
  tuition: string;
  semContrib?: string;
  annual?: string;
  otherFeeNote?: string;
  appRoute?: string;
  portal?: string;

  /* Academics */
  ssc?: string;
  hsc?: string;
  combined?: string;
  stream?: string;
  maths?: string;
  pcb?: string;
  subjectsReq?: string;
  hscEq?: string;
  direct?: string;
  skRequired?: string;
  skCourse?: string;
  fsp?: string;
  altRoute?: string;
  prior?: string;
  minGpa?: string;
  bgRequired?: string;
  bgFields?: string;
  minGermanGrade?: string;
  cgpaNote?: string;
  degreeLen?: string;
  mathCredits?: string;
  progCredits?: string;
  otherCredits?: string;
  subCredits?: string;
  cgpaGate?: string;
  pctGate?: string;
  gradeGate?: string;
  workExp?: string;
  experience?: string;
  internship?: string;
  research?: string;
  documents?: string;

  /* English / language */
  ielts?: string;
  bands?: string;
  toefl?: string;
  toeflSec?: string;
  cam?: string;
  pte?: string;
  duol?: string;
  moi?: string;
  waiver?: string;
  engExempt?: string;
  langInterview?: string;
  certDeadline?: string;
  langClass?: string;
  cefr?: string;
  germanReq?: string;
  otherCert?: string;

  /* Entrance & selection */
  writtenExam?: string;
  otherExam?: string;
  technicalExam?: string;
  selfTest?: string;
  aptitude?: string;
  entranceExam?: string;
  interview?: string;
  otherInterview?: string;
  motivation?: string;
  sop?: string;
  cv?: string;
  lor?: string;
  proposal?: string;
  otherDocs?: string;
  portfolio?: string;
  assignment?: string;
  ranking?: string;
  nc?: string;
  extra?: string;
  decMethod?: string;
  selClass?: string;
  greGmat?: string;

  /* Bangladesh */
  bdStatus?: string;
  bdNotes?: string;
  bdEligibility?: string;

  /* Meta */
  acc?: string;
  accWhy?: string;
  score?: string;
  scoreReason?: string;
  difficulty?: string;
  url1: string;
  url2?: string;
  verification: string;
  verified: string;
  remarks?: string;
}

/** One row of the official source register: [id, university, topic, title, url, date, status, note]. */
export type GermanySourceRow = [string, string, string, string, string, string, string, string];

export interface GermanyRules {
  hzb: string;
  aps: string;
  grade_conversion: string;
  uni_assist: string;
  tuition_vs_contribution: string;
  blocked_account: string;
  legalisation: string;
  visa: string;
  second_masters: string;
  moi_warning: string;
}

export interface GermanyMeta {
  country: string;
  research_date: string;
  prepared_by: string;
  target_audience: string;
  honesty_labels: string[];
  bd_eligibility_statuses: string[];
  selection_classes: string[];
}

/** The four English classifications used for filtering and badges. */
export type EnglishClass =
  | "IELTS Mandatory"
  | "IELTS or TOEFL Accepted"
  | "MOI Accepted"
  | "English Waiver Available"
  | "Unconfirmed";

export type BdStatus =
  | "Bangladesh Eligibility Confirmed"
  | "Bangladesh Eligibility Conditional"
  | "Bangladesh Eligibility Unconfirmed"
  | "Bangladesh Applicants Not Eligible"
  | "Needs University Confirmation";

/** Derived facets used by the institution-card and programme filters. */
export interface UniversityFacets {
  hasBachelor: boolean;
  hasMaster: boolean;
  moiAccepted: boolean;
  waiverAvailable: boolean;
  ieltsOrToefl: boolean;
  noExam: boolean;
  aptitude: boolean;
  interview: boolean;
  tuitionFree: boolean;
  programmeCount: number;
  /** Next parsed closing date across the university's programmes. */
  nextDeadline?: { label: string; date: string };
  urgency: "within-60" | "this-cycle" | "not-published";
}
