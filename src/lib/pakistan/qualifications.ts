/**
 * Pakistan's education system as it appears in Lithuanian admission
 * requirements — qualifications, streams, scales and known conversion rules.
 *
 * Everything here is descriptive of the Pakistani system or of a published
 * university rule. No grade is converted into a Lithuanian mark unless a
 * university publishes the conversion itself; where a conversion exists the
 * university's own rule is cited and the engine treats it as that
 * university's condition, not a universal formula.
 */

export interface PkQualification {
  id: string;
  name: string;
  aliases: string[];
  stage: "Secondary" | "Higher secondary" | "Post-secondary" | "Degree";
  /** Typical duration in years of schooling completed by the award. */
  yearsOfSchooling?: number;
  scale: string;
  /** What the qualification is called for in Lithuanian admissions. */
  recognisedAs: string;
  notes: string[];
}

export const PK_QUALIFICATIONS: PkQualification[] = [
  {
    id: "ssc-matric",
    name: "Secondary School Certificate (SSC)",
    aliases: ["Matric", "Matriculation", "SSC", "Secondary School Examination Certificate"],
    stage: "Secondary",
    yearsOfSchooling: 10,
    scale: "Marks out of a total (percentage of maximum); grades A+ to F.",
    recognisedAs: "Secondary education — first document of the PK document chain",
    notes: [
      "Awarded after the examinations conducted by the regional boards under IBCC.",
      "Lithuanian requirements ask for the certificate plus the Statement of Marks, attested by IBCC.",
    ],
  },
  {
    id: "hssc-intermediate",
    name: "Higher Secondary School Certificate (HSSC)",
    aliases: ["Intermediate", "Intermediate Examination Certificate", "HSSC", "FA", "FSc", "ICS", "ICom"],
    stage: "Higher secondary",
    yearsOfSchooling: 12,
    scale: "Marks out of a total (percentage of maximum); the total differs by board and stream.",
    recognisedAs: "Higher secondary education — the qualification a Bachelor's application is assessed on",
    notes: [
      "Awarded after the intermediate examination (12 years of schooling) in one of the streams below.",
      "Where a university publishes a Pakistan minimum (e.g. LSU: HSSC at least 50% of maximum), it applies to this certificate.",
      "Attested by IBCC, then the MoFA Apostille, per SKVC and the universities that publish a Pakistan row.",
    ],
  },
  {
    id: "streams",
    name: "HSSC streams (groups)",
    aliases: ["Pre-Engineering", "Pre-Medical", "Humanities / Arts", "Commerce", "Computer Science (ICS)"],
    stage: "Higher secondary",
    scale: "Stream names as printed on the HSSC certificate.",
    recognisedAs: "Subject stream — checked against programme subject requirements",
    notes: [
      "LSU publishes that a Commerce-stream HSSC restricts applicants to field-related programmes only.",
      "LSU assesses Diploma of Associate Engineer (DAE) holders' relatedness from their diploma and examination results.",
      "MRU publishes that a DAE diploma does not grant access to Bachelor's studies there.",
      "Humanities, Pre-Medical and ICS applicants are not restricted by any published Pakistan rule at the universities checked — programme-level subject requirements still apply.",
    ],
  },
  {
    id: "a-level",
    name: "General Certificate of Education — Advanced Level (A-Level)",
    aliases: ["A Levels", "GCE Advanced Level", "Cambridge A-Level", "Edexcel A-Level"],
    stage: "Higher secondary",
    yearsOfSchooling: 12,
    scale: "Grades A*–E (subject marks), with an overall result.",
    recognisedAs: "Equivalent to higher secondary education for admission purposes",
    notes: [
      "VU publishes that applying with current grades is possible for A-Level applicants — but explicitly not for citizens of Bangladesh, Nepal or Pakistan, so Pakistani A-Level applicants apply with final documents.",
      "VU's approved examination boards' statements must be sent directly to the university where a country row says so.",
    ],
  },
  {
    id: "bachelor",
    name: "Bachelor's degree (BA / BSc / BS / BBA / BE …)",
    aliases: ["Bachelor", "Undergraduate degree", "16-year BS", "14-year Bachelor"],
    stage: "Degree",
    scale: "CGPA (typically 4.00) or percentage of maximum, printed on the degree and transcript.",
    recognisedAs: "First degree — entry to Master's studies",
    notes: [
      "Programme length varies: two-year (old), three-year and four-year (BS) awards all exist.",
      "LSU publishes that Master's applicants need a four-year Bachelor's certificate; under the former two+two system both pairs of documents must be submitted.",
      "MRU publishes that BSc/BA/BCom (Pass) and BTech (Pass) awards do not grant access to Master's studies there.",
      "VU publishes a final CGPA of 3.00 (or 75%) for Master's applicants with documents attested by HEC and MoFA.",
    ],
  },
  {
    id: "master",
    name: "Master's degree (MA / MSc / MS / MBA …)",
    aliases: ["Master", "Postgraduate degree", "18-year Master"],
    stage: "Degree",
    scale: "CGPA or percentage of maximum on the degree and transcript.",
    recognisedAs: "Second degree — entry to Doctoral studies or employment",
    notes: [
      "The transcript must be attested by HEC and the MoFA Apostille for every university that publishes a Pakistan Master's row.",
      "VMU and MRU require the official transcript to be sent directly from the issuing institution, not by the applicant.",
    ],
  },
  {
    id: "dae-diploma",
    name: "Diploma of Associate Engineer (DAE)",
    aliases: ["DAE", "Associate Engineer diploma", "Polytechnic diploma"],
    stage: "Post-secondary",
    scale: "Marks / CGPA on the diploma and examination results.",
    recognisedAs: "Post-secondary vocational diploma — relatedness assessed per programme",
    notes: [
      "LSU publishes that DAE holders submit the diploma plus examination results and that relatedness is assessed.",
      "MRU publishes that a DAE diploma does not grant access to its Bachelor's programmes.",
      "No percentage minimum for DAE holders has been published for Pakistan — confirm the programme's subject match with admissions.",
    ],
  },
  {
    id: "alim",
    name: "Alim (Dars-e-Nizami) qualification",
    aliases: ["Alim", "Alimah"],
    stage: "Higher secondary",
    scale: "Marks awarded by the madrasah examination boards.",
    recognisedAs: "Not accepted as access to Bachelor's studies at Vilnius University",
    notes: [
      "VU publishes that Alim examinations do not grant access to Bachelor's-level programmes there.",
      "No other Pakistan row checked mentions Alim — treat it as institution-specific, never as a general rule.",
    ],
  },
  {
    id: "gaps",
    name: "Study gaps",
    aliases: ["gap years", "years since last qualification"],
    stage: "Post-secondary",
    scale: "Years between the last completed qualification and the intended study start.",
    recognisedAs: "Checked against each university's published gap limit",
    notes: [
      "VILNIUS TECH publishes that the gap since the last completed education should not exceed three years (Master's: extendable with credible work-experience certificates).",
      "VMU publishes that a five-year study gap triggers its skills and knowledge test.",
      "No gap limit has been published for Pakistan at the other universities checked — never invent one.",
    ],
  },
];

/** Percentage of maximum — the scale Pakistani board results are reported on. */
export function pkPercent(obtained: number, total: number): number {
  if (!Number.isFinite(obtained) || !Number.isFinite(total) || total <= 0) return Number.NaN;
  return Math.round((obtained / total) * 10000) / 100;
}

/** Aqsa Haq's published test figures: 600 of 1100 in HSSC (Humanities). */
export const AQSA_HSSC = { obtained: 600, total: 1100, percent: pkPercent(600, 1100) }; // 54.55%

/**
 * Universities that publish their own Pakistan grade floor. The engine reads
 * these instead of guessing: an absent entry means the institution has not
 * published a Pakistan minimum, and the verdict becomes
 * "Pending University Confirmation" for the academic check.
 */
export interface PkGradeFloor {
  /** Bachelor's: minimum percentage of maximum on the HSSC (or equivalent). */
  bachelorPercent?: number;
  /** Master's: minimum final average / percentage. */
  masterPercent?: number;
  /** Master's: minimum CGPA where the university publishes a CGPA floor. */
  masterCgpa?: number;
  /** Exactly what the university's text says the number applies to. */
  scale: string;
  source: string;
}

export const PK_GRADE_FLOORS: Record<string, PkGradeFloor> = {
  "lithuanian-sports-university": {
    bachelorPercent: 50,
    scale: "HSSC result at least 50% of the maximum; final average at least 6.50 on the Lithuanian 10-point scale (converted from the transcript only, lowest pass = 4).",
    source: "lsuPk",
  },
  "vilnius-university": {
    bachelorPercent: 75,
    masterPercent: 75,
    masterCgpa: 3.0,
    scale: "Bachelor: at least 75% total marks. Master: final CGPA 3.00 or 75% of overall results.",
    source: "vuCountry",
  },
  "vilnius-tech": {
    bachelorPercent: 60,
    masterPercent: 60,
    scale: "General admission rule: minimum 60% CGPA (percentage of maximum); the Pakistan Master's row repeats the 60% GPA minimum.",
    source: "vilniusTechAdmission",
  },
  "vytautas-magnus-university": {
    bachelorPercent: 60,
    masterPercent: 60,
    scale: "General rule: minimum 60% CGPA (published country exceptions: 55% Algeria/Morocco/Tunisia, 65% Egypt — Pakistan is not excepted).",
    source: "vmuFaq",
  },
};
