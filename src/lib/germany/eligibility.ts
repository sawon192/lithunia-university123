/**
 * Germany 2027/28 — eligibility engine (analyst assessment only).
 *
 * Hard rules, all cited in the report:
 *  1. HZB gate (Bachelor): HSC alone is NEVER direct HZB → the verdict is
 *     "Conditional — pathway required" (Studienkolleg T/W/M/G-Kurs or
 *     qualifying Bangladeshi university study). Never "blocked".
 *  2. Master gate: degree length (180 vs 240 ECTS), discipline/credit match,
 *     Modified Bavarian Formula conversion with a VISIBLE pass-grade
 *     assumption (default 2.25, adjustable 2.00–2.50), compared against
 *     published gates (2.0–2.6).
 *  3. English gate: per-programme minimums incl. band minimums; MOI only
 *     where published (country lists that exclude Bangladesh are flagged);
 *     Duolingo only where published.
 *  4. Selection gate: class A–F per programme, with exam/interview/portfolio
 *     badges.
 *
 * Nothing here guarantees admission or a visa.
 */
import {
  classifyEnglish,
  earliestDeadline,
  germanyProgrammes,
  nextOccurrence,
  parseDeadline,
  urgencyOf,
} from "./data";
import type { BdStatus, GermanyProgramme, ProgrammeLevel } from "./types";

/* ------------------------------------------------------------------ */
/* Profile                                                              */
/* ------------------------------------------------------------------ */

export type EnglishTest = "IELTS" | "TOEFL" | "PTE" | "Cambridge" | "Duolingo" | "None";
export type GermanLevel = "None" | "A1" | "A2" | "B1" | "B2" | "C1";

export interface BdStudy {
  degree: string;
  discipline: string;
  cgpa: number;
  /** Maximum of the CGPA scale (4.00 BUP-style, 5.00 DU-style). */
  scale: 4 | 5;
  length: "3-year" | "4-year";
  gradYear?: string;
}

export interface GermanyProfile {
  level: ProgrammeLevel;
  sscGpa?: number;
  hscGpa?: number;
  hscGroup?: string; // Humanities / Commerce / Science / Medical / Other
  diploma?: boolean;
  bdStudy?: BdStudy;
  englishTest: EnglishTest;
  englishScore?: number;
  germanLevel: GermanLevel;
  workYears: number;
  /** Previous qualification taught in English (MOI claim). */
  moiTaught?: boolean;
  subjectInterest?: string;
  /** Pass-grade assumption for the Bavarian formula: 2.00–2.50. */
  passGrade: number;
}

export const PASS_GRADE_MIN = 2.0;
export const PASS_GRADE_MAX = 2.5;
export const PASS_GRADE_DEFAULT = 2.25;

/* ------------------------------------------------------------------ */
/* Grade conversion (Modified Bavarian Formula) — never silent          */
/* ------------------------------------------------------------------ */

export function toGermanGrade(obtained: number, max: number, pass: number): number {
  if (max <= pass) return NaN;
  return 1 + (3 * (max - obtained)) / (max - pass);
}

export function gradeAssumption(profile: GermanyProfile): string {
  const max = profile.bdStudy?.scale ?? 4;
  const pass = profile.passGrade;
  return (
    `Modified Bavarian Formula: German grade = 1 + 3 × (max − obtained) ÷ (max − pass); ` +
    `assumption: maximum ${max.toFixed(2)}, pass ${pass.toFixed(2)} ` +
    `(adjustable ${PASS_GRADE_MIN.toFixed(2)}–${PASS_GRADE_MAX.toFixed(2)}). Never converted silently.`
  );
}

/** German grade rounded for display (e.g. 1.514 → "1.5"). */
export function formatGermanGrade(grade: number): string {
  return grade.toFixed(1);
}

/* ------------------------------------------------------------------ */
/* Published-minimum parsers                                            */
/* ------------------------------------------------------------------ */

function firstNumber(text: string | undefined, pattern: RegExp): number | null {
  if (!text) return null;
  const m = text.match(pattern);
  return m ? parseFloat(m[1]) : null;
}

/** Published IELTS overall minimum (null = not published / not numeric). */
export function ieltsMinimum(p: GermanyProgramme): number | null {
  const fromField = firstNumber(p.ielts, /IELTS\s*(?:Academic\s*)?(?:of\s*)?(\d(?:\.\d)?)/i)
    ?? firstNumber(p.ielts, /^(\d(?:\.\d)?)\b/);
  if (fromField !== null) return fromField;
  // Band minimums sometimes live in `bands` (e.g. "IELTS 6.5, no band below 6.0")
  return firstNumber(p.bands, /IELTS\s*(?:Academic\s*)?(\d(?:\.\d)?)/i);
}

export function toeflMinimum(p: GermanyProgramme): number | null {
  const fromField = firstNumber(p.toefl, /iBT\s*(\d{2,3})/i)
    ?? firstNumber(p.toefl, /(?:TOEFL\s*)?(\d{2,3})\b/i);
  if (fromField !== null) return fromField;
  return firstNumber(p.bands, /TOEFL\s*(?:iBT\s*)?(\d{2,3})/i);
}

export function pteMinimum(p: GermanyProgramme): number | null {
  return firstNumber(p.pte, /(\d{2,3})/) ?? firstNumber(p.bands, /PTE(?:\s*Academic)?\s*(\d{2,3})/i);
}

/** C1-flag: the published English rule sits at IELTS 7.0 / TOEFL 95+ level. */
export function isC1Requirement(p: GermanyProgramme): boolean {
  const ielts = ieltsMinimum(p);
  const toefl = toeflMinimum(p);
  if (ielts !== null && ielts >= 7.0) return true;
  if (toefl !== null && toefl >= 95) return true;
  return /C1\b/i.test(`${p.langClass ?? ""} ${p.ielts ?? ""} ${p.cefr ?? ""}`);
}

export function duolingoAccepted(p: GermanyProgramme): number | null {
  if (/not|do not assume|not on published/i.test(p.duol ?? "")) return null;
  return firstNumber(p.duol, /(\d{2,3})/);
}

/* ------------------------------------------------------------------ */
/* Match assessment                                                     */
/* ------------------------------------------------------------------ */

export type MatchStrength = "STRONG MATCH" | "GOOD MATCH" | "CONDITIONAL" | "NOT SUITABLE";

export interface MatchEnglish {
  cls: string;
  label: string;
  met: boolean;
  detail: string;
  /** Published requirement the student is short of (e.g. "C1 (IELTS 7.0)"). */
  shortOf?: string;
  /** MOI exists but only via a country list that excludes Bangladesh. */
  moiExcluded: boolean;
}

export interface MatchGrade {
  detail: string;
  converted?: number;
  gate?: string;
  met?: boolean;
}

export interface MatchSelection {
  selClass: string;
  noExamBadge: boolean;
  flags: string[];
}

export interface GermanyMatch {
  programme: GermanyProgramme;
  strength: MatchStrength;
  /** Fixable conditions (drive CONDITIONAL). */
  conditions: string[];
  /** Unfixable published rules (drive NOT SUITABLE). */
  blockers: string[];
  english: MatchEnglish;
  grade: MatchGrade;
  pathway?: string;
  selection: MatchSelection;
  bdStatus: BdStatus;
  nextDeadline?: { label: string; date: Date; urgency: ReturnType<typeof urgencyOf> };
  score?: string;
}

const GERMAN_LEVEL_ORDER: Record<GermanLevel, number> = { None: 0, A1: 1, A2: 2, B1: 3, B2: 4, C1: 5 };

function parseGermanRequirement(p: GermanyProgramme): { level: GermanLevel; text: string } | null {
  const text = `${p.germanReq ?? ""} ${p.language ?? ""}`;
  const m = text.match(/\b(A1|A2|B1|B2|C1)\b/);
  if (/none for english|no german|no German required/i.test(p.germanReq ?? "") && !m) return null;
  if (m) return { level: m[1] as GermanLevel, text: p.germanReq ?? m[1] };
  if (/TestDaF|DSH|deutsch/i.test(text) && !/none|no german/i.test(p.germanReq ?? "")) {
    return { level: "B1", text: p.germanReq ?? "German required (level per programme)" };
  }
  return null;
}

function requiredExperienceYears(p: GermanyProgramme): number {
  const text = `${p.workExp ?? ""} ${p.experience ?? ""}`;
  if (/not required|no work/i.test(text)) return 0;
  const m = text.match(/(\d+)\s*(?:year|yr)/i);
  if (m && /required|minimum|at least|1 year of experience/i.test(text)) return parseInt(m[1], 10);
  if (/work experience required/i.test(text)) return 1;
  return 0;
}

function disciplineOverlap(p: GermanyProgramme, discipline: string): boolean {
  if (!discipline) return true;
  const target = `${p.subject} ${p.category ?? ""} ${p.bgFields ?? ""} ${p.bgRequired ?? ""}`.toLowerCase();
  const tokens = discipline
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length > 3 && !["with", "from", "the", "and"].includes(t));
  if (tokens.length === 0) return true;
  return tokens.some((t) => target.includes(t) || target.includes(t.slice(0, Math.max(4, t.length - 2))));
}

function requiresTwoFortyEcts(p: GermanyProgramme): boolean {
  const text = `${p.degreeLen ?? ""} ${p.ects ?? ""} ${p.subCredits ?? ""} ${p.bgRequired ?? ""}`;
  return /\b240\b/.test(text);
}

function englishGate(p: GermanyProgramme, profile: GermanyProfile): MatchEnglish {
  const info = classifyEnglish(p);
  const parts: string[] = [];
  let met = true;
  let shortOf: string | undefined;
  let moiExcluded = false;

  const ielts = ieltsMinimum(p);
  const toefl = toeflMinimum(p);
  const pte = pteMinimum(p);
  const needsTest =
    info.cls === "IELTS Mandatory" || info.cls === "IELTS or TOEFL Accepted" ||
    ((info.cls === "MOI Accepted" || info.cls === "English Waiver Available") && ielts !== null);
  const moiSatisfied = Boolean(profile.moiTaught && info.moiAcceptedForBD);

  if (info.moiCountryList) {
    moiExcluded = true;
    parts.push("MOI country list — Bangladesh NOT included (standard lists cover AU/IE/CA/NZ/USA/UK/ZA only).");
    if (!moiSatisfied) {
      met = false;
      shortOf = shortOf ?? "MOI country-list exemption (Bangladesh excluded)";
    }
  } else if (moiSatisfied) {
    parts.push("Medium of instruction (MOI) accepted for this programme — provide the MOI letter from your institution.");
  }

  if (moiSatisfied) {
    // MOI clears the English gate where the programme publishes MOI acceptance.
  } else if (profile.englishTest === "None") {
    if (needsTest) {
      met = false;
      parts.push("No English test on file — book IELTS/TOEFL/PTE (certificate ≤2 years old at application).");
      if (ielts !== null) shortOf = shortOf ?? `IELTS ${ielts.toFixed(1)}`;
      else if (toefl !== null) shortOf = shortOf ?? `TOEFL iBT ${toefl}`;
      else shortOf = shortOf ?? "published English test";
    } else if (info.cls === "Unconfirmed") {
      met = false;
      parts.push("English rule not published — Needs University Confirmation.");
      shortOf = shortOf ?? "published English rule";
    } else {
      parts.push("English rule not published as a test minimum — submit your best certificate and confirm (Needs University Confirmation).");
    }
  } else {
    const score = profile.englishScore;
    const publishedForTest =
      profile.englishTest === "IELTS" ? ielts : profile.englishTest === "TOEFL" ? toefl : profile.englishTest === "PTE" ? pte : null;

    if (profile.englishTest === "IELTS" && ielts !== null && score !== undefined) {
      if (score >= ielts) {
        parts.push(`IELTS ${score} meets the published minimum ${ielts.toFixed(1)}.`);
        if (isC1Requirement(p) && score < 7.0) {
          parts.push(`Flagged short of C1 (IELTS 7.0 required) — ${score} < 7.0.`);
          met = false;
          shortOf = "C1 (IELTS 7.0)";
        }
      } else {
        met = false;
        const c1 = isC1Requirement(p);
        parts.push(
          c1
            ? `Flagged short of C1 (IELTS 7.0 required) — ${score} < 7.0.`
            : `IELTS ${score} is below the published minimum ${ielts.toFixed(1)} — retake required.`,
        );
        shortOf = c1 ? "C1 (IELTS 7.0)" : `IELTS ${ielts.toFixed(1)}`;
      }
    } else if (profile.englishTest === "TOEFL" && toefl !== null && score !== undefined) {
      if (score >= toefl) parts.push(`TOEFL iBT ${score} meets the published minimum ${toefl}.`);
      else {
        met = false;
        parts.push(`TOEFL iBT ${score} is below the published minimum ${toefl} — retake required.`);
        shortOf = `TOEFL iBT ${toefl}`;
      }
    } else if (profile.englishTest === "PTE" && pte !== null && score !== undefined) {
      if (score >= pte) parts.push(`PTE ${score} meets the published minimum ${pte}.`);
      else {
        met = false;
        parts.push(`PTE ${score} is below the published minimum ${pte} — retake required.`);
        shortOf = `PTE ${pte}`;
      }
    } else if (profile.englishTest === "Duolingo") {
      const req = duolingoAccepted(p);
      if (req === null) {
        met = false;
        parts.push("Duolingo is NOT on this programme's published list — do not assume acceptance.");
        shortOf = ielts !== null ? `IELTS ${ielts.toFixed(1)}` : "published test only";
      } else if (score !== undefined && score >= req) parts.push(`Duolingo ${score} meets the published minimum ${req}.`);
      else {
        met = false;
        parts.push(`Duolingo ${score ?? "?"} is below the published minimum ${req}.`);
        shortOf = `Duolingo ${req}`;
      }
    } else if (profile.englishTest === "Cambridge") {
      if (/not|do not/i.test(p.cam ?? "") || !p.cam) {
        met = false;
        parts.push("Cambridge certificates are not on this programme's published list.");
        shortOf = ielts !== null ? `IELTS ${ielts.toFixed(1)}` : "published test only";
      } else {
        parts.push(`Cambridge accepted where published (${p.cam}) — verify the required level on the programme page.`);
      }
    } else if (publishedForTest === null) {
      // Student submitted a test the programme does not publish a number for.
      met = false;
      parts.push(
        `No published ${profile.englishTest} minimum for this programme — Needs University Confirmation (submit the certificate and confirm acceptance).`,
      );
      shortOf = shortOf ?? (info.cls === "Unconfirmed" ? "published English rule" : `published ${profile.englishTest} minimum`);
    } else if (info.cls === "Unconfirmed") {
      met = false;
      parts.push("English rule not published — Needs University Confirmation.");
      shortOf = shortOf ?? "published English rule";
    }
  }

  if (p.bands && /no band|section|each band/i.test(p.bands) && profile.englishTest === "IELTS") {
    parts.push(`Band minimums published: ${p.bands}.`);
  }

  if (parts.length === 0) parts.push(info.label);

  return { cls: info.cls, label: info.label, met, detail: parts.join(" "), shortOf, moiExcluded };
}

function gradeGate(p: GermanyProgramme, profile: GermanyProfile): MatchGrade {
  const gateText = [p.gradeGate, p.cgpaGate, p.minGermanGrade]
    .filter(Boolean)
    .join(" | ");
  const gateMatch = gateText.match(/2\.\d/);
  const gate = gateMatch ? gateMatch[0] : undefined;
  const student = profile.bdStudy;

  if (gate && student) {
    const converted = toGermanGrade(student.cgpa, student.scale, profile.passGrade);
    const met = converted <= parseFloat(gate);
    return {
      detail: met
        ? `CGPA ${student.cgpa.toFixed(2)}/${student.scale.toFixed(2)} → German grade ${formatGermanGrade(converted)} (≤ published gate ${gate}).`
        : `CGPA ${student.cgpa.toFixed(2)}/${student.scale.toFixed(2)} → German grade ${formatGermanGrade(converted)} — above the published gate ${gate} (lower is better in Germany).`,
      converted,
      gate,
      met,
    };
  }
  if (gate && !student) {
    return { detail: `Published grade gate ${gate} (German scale) — enter your CGPA to compare.`, gate, met: undefined };
  }
  return { detail: "No numeric grade gate published — aptitude/skills assessment decides (Not Published).", met: undefined };
}

export function assessMatch(p: GermanyProgramme, profile: GermanyProfile): GermanyMatch {
  const conditions: string[] = [];
  const blockers: string[] = [];

  const bdStatus: BdStatus =
    (p.bdStatus as BdStatus | undefined) ?? "Needs University Confirmation";
  if (/not eligible/i.test(p.bdStatus ?? "")) {
    blockers.push("Published rule: Bangladeshi applicants not eligible for this programme (as stated in the dataset).");
  }
  if (/^5\b/.test(p.acc ?? "") && /until confirmed/i.test(p.acc ?? "")) {
    conditions.push(`Accessibility rating pending: ${p.acc} — Needs University Confirmation before ruling this out.`);
  } else if (/^5\b/.test(p.acc ?? "")) {
    blockers.push(`Research-desk accessibility: ${p.acc} — ${p.accWhy ?? "verify"}`.slice(0, 240));
  }

  /* --- HZB / pathway (Bachelor) --- */
  let pathway: string | undefined;
  if (profile.level === "Bachelor") {
    const hasStudy = Boolean(profile.bdStudy?.degree);
    if (!hasStudy) {
      pathway =
        "Conditional — pathway required: HSC alone is NOT direct HZB. Route: Studienkolleg + FSP " +
        `(${studenkollegKurs(profile.hscGroup)}) or 1–2 years of qualifying subject-restricted university study in Bangladesh (case by case).`;
      conditions.push("Studienkolleg pathway (T/W/M/G-Kurs by stream + FSP) or qualifying BD university study before Bachelor enrolment.");
    } else {
      pathway =
        "Qualifying Bangladeshi university study recorded — subject-restricted HZB access is possible case by case (anabin check); confirm the exact semester count with uni-assist.";
      conditions.push("Confirm subject-restricted HZB recognition of your BD university study (anabin / uni-assist case-by-case).");
    }
  } else {
    if (!profile.bdStudy) {
      blockers.push("Master's application requires a completed Bachelor's degree — no degree recorded.");
    }
    if (requiresTwoFortyEcts(p) && profile.bdStudy && profile.bdStudy.length === "3-year") {
      blockers.push("Programme requires 240 ECTS (4-year Bachelor) — a 3-year degree does not meet the published rule.");
    }
  }

  /* --- English --- */
  const english = englishGate(p, profile);
  if (!english.met) {
    const moiOnly = english.moiExcluded && (english.shortOf ?? "").startsWith("MOI country-list");
    conditions.push(
      moiOnly
        ? "English: MOI country-list exemption excludes Bangladesh — a test certificate is required."
        : `English: ${english.shortOf ?? "published requirement not met"} — ${english.detail}`.slice(0, 260),
    );
  }

  /* --- Grade --- */
  const grade = gradeGate(p, profile);
  if (grade.met === false) {
    blockers.push(`Published grade gate ${grade.gate} not met — ${grade.detail}`.slice(0, 240));
  } else if (grade.met === undefined && grade.gate && !profile.bdStudy) {
    conditions.push(`Grade gate ${grade.gate} (German scale) — enter your CGPA to compare (conversion is shown, never silent).`);
  }

  /* --- Discipline / credits (Master) --- */
  if (profile.level === "Master" && profile.bdStudy && !disciplineOverlap(p, profile.bdStudy.discipline)) {
    conditions.push(`Discipline match unconfirmed — ${p.bgFields ?? p.subject}; credit/skill matching decides (case by case).`);
  }

  /* --- German requirement --- */
  const german = parseGermanRequirement(p);
  if (german && GERMAN_LEVEL_ORDER[profile.germanLevel] < GERMAN_LEVEL_ORDER[german.level]) {
    conditions.push(`German ${german.level} required (${german.text}) — current level: ${profile.germanLevel}.`);
  }

  /* --- Work experience --- */
  const expNeeded = requiredExperienceYears(p);
  if (expNeeded > 0 && profile.workYears < expNeeded) {
    conditions.push(`Work experience: ${expNeeded} year(s) required, ${profile.workYears} recorded.`);
  }

  /* --- Unconfirmed selection rules --- */
  if (/unconfirmed|not published/i.test(p.selClass ?? "")) {
    conditions.push("Selection rules not published — Needs University Confirmation.");
  }

  /* --- Selection badges --- */
  const noExamBadge =
    p.writtenExam === "No" && p.technicalExam === "No" && !/yes|required|mandatory/i.test(p.selfTest ?? "");
  const flags: string[] = [];
  const aptText = `${p.aptitude ?? ""} ${p.greGmat ?? ""} ${p.selfTest ?? ""}`;
  if (/testas|gate\b|gre/i.test(aptText)) flags.push("TestAS / GATE / GRE aptitude proof");
  if (/portfolio/i.test(`${p.portfolio ?? ""} ${p.aptitude ?? ""}`)) flags.push("Portfolio / artistic aptitude");
  if (/self-assessment|aptitude test|online/i.test(aptText) && !/^(no|not published|-)/i.test(p.aptitude ?? p.selfTest ?? "")) {
    flags.push("Self-assessment / online aptitude test");
  }
  if (/required|500|scored/i.test(`${p.motivation ?? ""} ${p.sop ?? ""}`) && !/^not/i.test(p.motivation ?? "")) {
    flags.push("Motivation letter / SOP");
  }
  if (/interview/i.test(p.selClass ?? "") || /mandatory/i.test(p.interview ?? "")) flags.push("Interview possible");

  /* --- Strength --- */
  let strength: MatchStrength;
  if (blockers.length > 0) strength = "NOT SUITABLE";
  else if (conditions.length === 0) strength = /^2\b/.test(p.acc ?? "") ? "STRONG MATCH" : "GOOD MATCH";
  else strength = "CONDITIONAL";

  /* --- Next deadline --- */
  const today = new Date();
  const parsed = parseDeadline(p.deadlineWinter ?? p.intlDeadline ?? p.deadlineSummer);
  const nextDeadline = parsed
    ? (() => {
        const date = nextOccurrence(parsed, today);
        return {
          label: date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }),
          date,
          urgency: urgencyOf(date, today),
        };
      })()
    : undefined;

  return {
    programme: p,
    strength,
    conditions,
    blockers,
    english,
    grade,
    pathway,
    selection: { selClass: p.selClass ?? "Needs University Confirmation", noExamBadge, flags },
    bdStatus,
    nextDeadline,
    score: p.score,
  };
}

export function studenkollegKurs(group?: string): string {
  const g = (group ?? "").toLowerCase();
  if (/science|engineering|math|physics|computer/.test(g)) return "T-Kurs (science/engineering)";
  if (/medical|medicine|biology|bio/.test(g)) return "M-Kurs (biology/medicine)";
  if (/humanit|arts|social|language/.test(g)) return "G-Kurs (humanities/social)";
  if (/commerce|business|economics/.test(g)) return "W-Kurs (business/social sciences)";
  return "T/W/M/G-Kurs by stream (science→T, business→W, medicine→M, humanities→G)";
}

/* ------------------------------------------------------------------ */
/* Whole-assessment runner                                              */
/* ------------------------------------------------------------------ */

export interface GermanyAssessment {
  matches: GermanyMatch[];
  actionPlan: { step: number; title: string; detail: string }[];
  groups: { strength: MatchStrength; matches: GermanyMatch[] }[];
  conditionsYouCannotChange: string[];
  disclaimer: string;
  gradeAssumptionText: string;
}

const DISCLAIMER =
  "Analyst assessment only — no admission or visa guarantee. Every requirement links to an official university or public source; re-verify before you pay or apply.";

export function assessGermany(profile: GermanyProfile): GermanyAssessment {
  const pool = germanyProgrammes.filter((p) => p.level === profile.level);
  const interest = profile.subjectInterest?.trim().toLowerCase();
  let matches = pool.map((p) => assessMatch(p, profile));
  if (interest) {
    const tokens = interest.split(/[^a-z0-9]+/).filter((t) => t.length > 3);
    const filtered = matches.filter((m) => {
      const hay = `${m.programme.subject} ${m.programme.category ?? ""} ${m.programme.name} ${m.programme.bgFields ?? ""}`.toLowerCase();
      return tokens.some((t) => hay.includes(t));
    });
    if (filtered.length > 0) matches = filtered;
  }

  const groups: { strength: MatchStrength; matches: GermanyMatch[] }[] = (
    ["STRONG MATCH", "GOOD MATCH", "CONDITIONAL", "NOT SUITABLE"] as MatchStrength[]
  ).map((strength) => ({ strength, matches: matches.filter((m) => m.strength === strength) }));

  const allProgrammes = matches.map((m) => m.programme);
  const englishNeedsTest = matches.filter(
    (m) => !m.english.met && m.english.cls !== "Unconfirmed",
  ).length;
  const gradePending = matches.filter((m) => m.grade.met === undefined && m.grade.gate).length;
  const germanNeeded = matches.filter((m) => m.conditions.some((c) => c.startsWith("German "))).length;
  const earliest = earliestDeadline(allProgrammes, new Date());

  const documents =
    "Document list: passport (valid ≥2 years), SSC + HSC certificates and marksheets, degree + full transcript (Master's), date-stamped scans, sworn translations where a document is not EN/DE. NO APS for Bangladesh (APS covers China/Vietnam/India only — a scam warning if sold to you). Chain legalisation (MoE → MoFA → German Embassy) happens at the VISA stage, not the admission stage.";
  const englishAction = englishNeedsTest
    ? `English action: ${englishNeedsTest} of ${matches.length} matched programmes are short on the published English rule — book IELTS/TOEFL/PTE now (certificate ≤2 years old at application). Where MOI is offered, request a medium-of-instruction letter; country-list programmes exclude Bangladesh, so a test is still required there.`
    : `English action: your recorded test meets the published minimums on the matched programmes — keep the certificate valid (≤2 years) and check section/band minimums (${germanNeeded} matched programmes also publish German-level rules).`;
  const pathwayAction =
    profile.level === "Bachelor"
      ? `Pathway action: HSC alone is never direct HZB — choose the Studienkolleg route (${studenkollegKurs(profile.hscGroup)}) with FSP preparation, or document qualifying Bangladeshi university study for subject-restricted access. This applies to all ${matches.filter((m) => m.pathway).length} matched Bachelor's programmes.`
      : `Degree file action: ${gradePending > 0 ? `${gradePending} matched programme(s) publish a numeric grade gate — ` : ""}assemble your transcript with the grading scale so your CGPA converts under the Modified Bavarian Formula with a stated pass-grade assumption (never silent). ${requiresTwoFortyEctsPool(matches) ? "Watch 240-ECTS rules if your Bachelor was 3 years." : ""}`;
  const applyAction = `Apply via uni-assist (€75 first programme + €30 each additional — the fee must ARRIVE before the deadline; JLU requires arrival 14 days early). ${earliest ? `Earliest matched closing date: ${earliest.label}.` : "Earliest matched closing date: Not Published — confirm per programme."}`;

  const actionPlan = [
    { step: 1, title: "Documents first", detail: documents },
    { step: 2, title: "English", detail: englishAction },
    { step: 3, title: profile.level === "Bachelor" ? "Pathway (HZB)" : "Degree file & grade conversion", detail: pathwayAction },
    { step: 4, title: "Apply via uni-assist", detail: applyAction },
  ];

  const cannotChange: string[] = [];
  if (profile.level === "Bachelor" && !profile.bdStudy) {
    cannotChange.push("HSC → Studienkolleg: a Bangladeshi HSC alone never grants direct HZB — the Studienkolleg/FSP (or qualifying university study) step cannot be skipped.");
  }
  const c1Matches = matches.filter((m) => m.english.shortOf?.includes("C1"));
  if (c1Matches.length > 0) {
    cannotChange.push(`C1 programmes: ${c1Matches.length} matched programme(s) publish C1 English (IELTS 7.0 / TOEFL 95+) — IELTS 6.5 will not clear them without a retake.`);
  }
  const moiListMatches = matches.filter((m) => m.english.label.includes("country-list") || m.english.detail.includes("country list"));
  if (moiListMatches.length > 0) {
    cannotChange.push(`MOI country lists: ${moiListMatches.length} matched programme(s) rely on country-list exemptions that do NOT include Bangladesh — no medium-of-instruction letter can substitute there.`);
  }
  const ects240 = matches.filter((m) => requiresTwoFortyEcts(m.programme));
  if (ects240.length > 0) {
    cannotChange.push(`240-ECTS rules: ${ects240.length} matched programme(s) require a 4-year (240 ECTS) Bachelor — a 3-year degree cannot be stretched to meet this.`);
  }
  cannotChange.push("No apostille for Bangladesh: legalisation is the MoE → MoFA → German Embassy chain at the visa stage (admission stage needs scans + sworn translations only).");

  return {
    matches,
    actionPlan,
    groups,
    conditionsYouCannotChange: cannotChange,
    disclaimer: DISCLAIMER,
    gradeAssumptionText: gradeAssumption(profile),
  };
}

function requiresTwoFortyEctsPool(matches: GermanyMatch[]): boolean {
  return matches.some((m) => requiresTwoFortyEcts(m.programme));
}
