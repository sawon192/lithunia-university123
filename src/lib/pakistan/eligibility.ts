import { PK_GRADE_FLOORS, AQSA_HSSC } from "./qualifications";
import { PAKISTAN_UNIVERSITIES } from "./universities";
import type {
  PkAssessment,
  PkStudentProfile,
  PkUniversityRequirements,
  PkVerdict,
} from "./types";

/**
 * Independent Pakistan eligibility engine — shares nothing with the
 * Bangladesh rules in `src/lib/eligibility.ts`. It reads only the verified
 * Pakistan data (grade floors, English lists, published tests) and applies
 * one principle: an unknown requirement produces "Pending University
 * Confirmation", never an invented verdict.
 */

const SEVERITY: Record<PkVerdict, number> = {
  Eligible: 0,
  "Conditionally Eligible": 1,
  "Pending University Confirmation": 2,
  "Not Eligible": 3,
};

function worst(a: PkVerdict, b: PkVerdict): PkVerdict {
  return SEVERITY[b] > SEVERITY[a] ? b : a;
}

/* ── Published English floors (only where the university publishes one) ── */

type EngTest = "IELTS" | "TOEFL" | "PTE" | "Duolingo" | "EnglishScore";

interface EngFloor {
  IELTS?: number;
  TOEFL?: number;
  PTE?: number;
  Duolingo?: number;
  EnglishScore?: number;
}

const ENGLISH_FLOORS: Record<string, { bachelor: EngFloor; master?: EngFloor }> = {
  "lithuanian-sports-university": { bachelor: { IELTS: 6.0, TOEFL: 72, PTE: 50, Duolingo: 100 } },
  "vilnius-university": { bachelor: { IELTS: 6.0, PTE: 52 }, master: { IELTS: 6.5, PTE: 59 } },
  "vytautas-magnus-university": {
    bachelor: { IELTS: 5.5, TOEFL: 87, PTE: 59, Duolingo: 100, EnglishScore: 400 },
    master: { IELTS: 5.5, TOEFL: 87, PTE: 59, Duolingo: 100, EnglishScore: 400 },
  },
  "vilnius-tech": { bachelor: { IELTS: 5.5, TOEFL: 70, PTE: 48, Duolingo: 100 }, master: { IELTS: 5.5, TOEFL: 70, PTE: 48, Duolingo: 100 } },
  "klaipeda-university": { bachelor: { IELTS: 5.5, TOEFL: 75, PTE: 59 }, master: { IELTS: 5.5, TOEFL: 75, PTE: 59 } },
  "kaunas-university-of-technology": { bachelor: { IELTS: 5.5, TOEFL: 75 }, master: { IELTS: 6.0, TOEFL: 85 } },
  "mykolas-romeris-university": { bachelor: { IELTS: 5.5, TOEFL: 72, PTE: 59 }, master: { IELTS: 5.5, TOEFL: 72, PTE: 59 } },
  "ism-university": { bachelor: { IELTS: 6.0, TOEFL: 60, PTE: 52 }, master: { IELTS: 6.5, TOEFL: 79, PTE: 59 } },
  "lcc-international-university": { bachelor: { IELTS: 6.0, TOEFL: 61, PTE: 53 }, master: { IELTS: 7.0, TOEFL: 100 } },
  "vilnius-academy-of-arts": { bachelor: { IELTS: 5.5, TOEFL: 75 }, master: { IELTS: 5.5, TOEFL: 75 } },
  "kauno-kolegija": { bachelor: { IELTS: 5.5, TOEFL: 75, PTE: 59, EnglishScore: 400 } },
  "smk-college": { bachelor: { IELTS: 5.5, TOEFL: 69, PTE: 59 } },
  "vilnius-business-college": { bachelor: { IELTS: 5.5, TOEFL: 60 } },
  "vilniaus-kolegija": { bachelor: { IELTS: 5.5, TOEFL: 72 } },
  "klaipeda-state-college": { bachelor: { IELTS: 4.5, TOEFL: 42 } },
  "alytus-college": { bachelor: { IELTS: 5.5, TOEFL: 75, PTE: 59 } },
  "lithuanian-engineering-college": { bachelor: { EnglishScore: 400 } },
  "lithuania-business-college": { bachelor: { EnglishScore: 400 } },
  "kazimieras-simonavicius-university": { bachelor: { EnglishScore: 400 } },
};

/** Alternative certificates each university publishes as accepted (no numeric floor recorded here). */
const ALT_ACCEPTED: Record<string, string[]> = {
  "klaipeda-university": ["Password Skills Plus"],
  "kaunas-university-of-technology": ["British Council EnglishScore"],
  "kauno-kolegija": ["British Council EnglishScore"],
  "lithuanian-engineering-college": ["British Council EnglishScore"],
  "lithuania-business-college": ["British Council EnglishScore"],
  "kazimieras-simonavicius-university": ["British Council EnglishScore"],
  "vilnius-business-college": ["British Council EnglishScore", "Password Skills Plus"],
};

const TEST_LABELS: Record<EngTest, string> = {
  IELTS: "IELTS",
  TOEFL: "TOEFL",
  PTE: "PTE",
  Duolingo: "Duolingo",
  EnglishScore: "British Council EnglishScore",
};

function normaliseTest(raw: string | undefined): EngTest | "MOI" | "other" | undefined {
  if (!raw) return undefined;
  const t = raw.toLowerCase();
  if (t.includes("ielts")) return "IELTS";
  if (t.includes("toefl")) return "TOEFL";
  if (t.includes("pte")) return "PTE";
  if (t.includes("duolingo")) return "Duolingo";
  if (t.includes("score")) return "EnglishScore";
  if (t.includes("moi") || t.includes("medium")) return "MOI";
  if (t === "none" || t === "") return undefined;
  return "other";
}

/* ── Core assessment ─────────────────────────────────────────────────── */

function checkAcademic(
  uni: PkUniversityRequirements,
  p: PkStudentProfile,
  met: string[],
  failed: string[],
  missing: string[],
): void {
  const floor = PK_GRADE_FLOORS[uni.slug];
  if (p.level === "Bachelor") {
    if (p.hsscPercent === undefined || Number.isNaN(p.hsscPercent)) {
      missing.push("HSSC / Intermediate percentage of maximum — the Bachelor's floor cannot be checked without it.");
      return;
    }
    if (!floor?.bachelorPercent) {
      missing.push(
        `${uni.shortName} publishes no Pakistan percentage minimum — academic floor: Pending University Confirmation (ask admissions for the required HSSC percentage).`,
      );
      return;
    }
    if (p.hsscPercent < floor.bachelorPercent) {
      failed.push(
        `HSSC ${p.hsscPercent}% is below ${uni.shortName}'s published minimum of ${floor.bachelorPercent}% (${floor.scale}). Source: verified Pakistan admission data.`,
      );
    } else {
      met.push(
        `HSSC ${p.hsscPercent}% meets ${uni.shortName}'s published minimum of ${floor.bachelorPercent}% (${floor.scale}).`,
      );
      if (uni.slug === "lithuanian-sports-university") {
        missing.push(
          "LSU also converts the transcript to a 6.50 Lithuanian-scale average (lowest pass = 4) — subject-level marks are needed to compute it, and LSU's FAQ quotes a conflicting 65% figure: confirm both with LSU admissions.",
        );
      }
    }
    if (p.level === "Bachelor" && /commerce/i.test(p.hsscGroup ?? "") && uni.slug === "lithuanian-sports-university") {
      missing.push("LSU restricts Commerce-stream HSSC holders to field-related programmes — confirm the programme match.");
    }
  } else {
    if (p.bachelorCgpa === undefined && p.bachelorPercent === undefined) {
      missing.push("Bachelor's CGPA or percentage — the Master's floor cannot be checked without it.");
      return;
    }
    if (!floor || (floor.masterPercent === undefined && floor.masterCgpa === undefined)) {
      if (floor?.bachelorPercent) {
        missing.push(
          `${uni.shortName} publishes a Bachelor's floor but no Master's floor for Pakistan — Master's academic check: Pending University Confirmation.`,
        );
      } else {
        missing.push(
          `${uni.shortName} publishes no Pakistan Master's percentage minimum — academic floor: Pending University Confirmation.`,
        );
      }
      return;
    }
    const scale = floor.scale;
    if (floor.masterCgpa !== undefined && p.bachelorCgpa !== undefined) {
      if (p.bachelorCgpa < floor.masterCgpa) {
        failed.push(
          `Bachelor CGPA ${p.bachelorCgpa} is below ${uni.shortName}'s published minimum of ${floor.masterCgpa} (${scale}).`,
        );
      } else {
        met.push(`Bachelor CGPA ${p.bachelorCgpa} meets ${uni.shortName}'s published minimum of ${floor.masterCgpa} (${scale}).`);
      }
    } else if (floor.masterPercent !== undefined && p.bachelorPercent !== undefined) {
      if (p.bachelorPercent < floor.masterPercent) {
        failed.push(
          `Bachelor ${p.bachelorPercent}% is below ${uni.shortName}'s published minimum of ${floor.masterPercent}% (${scale}).`,
        );
      } else {
        met.push(`Bachelor ${p.bachelorPercent}% meets ${uni.shortName}'s published minimum of ${floor.masterPercent}% (${scale}).`);
      }
    } else {
      missing.push(`${uni.shortName}'s Master's floor (${scale}) cannot be checked without the missing degree figure.`);
    }
    if (uni.slug === "lithuanian-sports-university") {
      missing.push("LSU requires a four-year Bachelor's certificate for Master's entry — programme duration must be confirmed.");
    }
    if (uni.slug === "mykolas-romeris-university") {
      if (!p.degreeSubject) {
        missing.push("MRU excludes BSc/BA/BCom (Pass) and BTech (Pass) awards from Master's entry — the degree title must be supplied.");
      } else if (/\bpass\b/i.test(p.degreeSubject)) {
        failed.push(`MRU publishes that ${p.degreeSubject} (Pass) does not grant access to Master's studies.`);
      } else {
        met.push(`Degree title "${p.degreeSubject}" is not on MRU's published exclusion list (Pass awards).`);
      }
    }
    if (uni.slug === "vytautas-magnus-university" && p.degreeSubject) {
      if (/^(ba|bachelor of arts|bachelor of science|bs|bsc)\b/i.test(p.degreeSubject.trim()) && !/honou?rs/i.test(p.degreeSubject)) {
        failed.push(
          "VMU publishes that plain Bachelor of Arts / Bachelor of Science awards (without Honours) do not grant access to Master's studies.",
        );
      }
    }
  }
}

function checkEnglish(
  uni: PkUniversityRequirements,
  p: PkStudentProfile,
  met: string[],
  failed: string[],
  missing: string[],
): void {
  const test = normaliseTest(p.englishTest);
  if (!test) {
    missing.push("English test and score — no university can confirm the language requirement without one.");
    return;
  }
  if (test === "MOI") {
    if (/not accepted/i.test(uni.englishRequirements.value) || uni.englishRequirements.status === "Not Published") {
      missing.push(`${uni.shortName} has not published a medium-of-instruction waiver for Pakistan — confirm before relying on it.`);
    } else {
      missing.push(`Medium of instruction: confirm ${uni.shortName}'s published waiver conditions — never assumed.`);
    }
    return;
  }
  if (test === "other") {
    missing.push(
      `"${p.englishTest}" is not one of the tests tracked here — ${uni.shortName}'s own published list must be checked directly.`,
    );
    return;
  }
  const floors = (p.level === "Master" ? ENGLISH_FLOORS[uni.slug]?.master : undefined) ?? ENGLISH_FLOORS[uni.slug]?.bachelor;
  const floor = floors?.[test];
  const label = TEST_LABELS[test];
  if (floor === undefined) {
    const alt = ALT_ACCEPTED[uni.slug]?.some((a) => a.toLowerCase().includes(test.toLowerCase() === "englishscore" ? "score" : test.toLowerCase()));
    if (alt) {
      missing.push(`${label} is on ${uni.shortName}'s published list but this section records no numeric minimum — confirm the required score with admissions.`);
    } else {
      missing.push(
        `${label} is not on the published ${uni.shortName} list used here — acceptance cannot be assumed. Publishes: ${uni.englishRequirements.value}`,
      );
    }
    return;
  }
  if (p.englishScore === undefined) {
    missing.push(`English score for ${label} — the published minimum is ${floor}.`);
    return;
  }
  if (p.englishScore < floor) {
    failed.push(`${label} ${p.englishScore} is below ${uni.shortName}'s published minimum of ${floor}.`);
  } else {
    met.push(`${label} ${p.englishScore} meets ${uni.shortName}'s published minimum of ${floor}.`);
  }
}

function checkMaths(uni: PkUniversityRequirements, p: PkStudentProfile, met: string[], missing: string[]): void {
  const status = uni.mathematicsTest.status;
  if (status === "Officially Confirmed" && /must take|required|all candidates/i.test(uni.mathematicsTest.value)) {
    missing.push(`${uni.shortName} requires its mathematics test (${uni.mathematicsTest.value.split(".")[0]}) — no result is on the profile.`);
  } else if (status === "University Confirmation Required") {
    missing.push(`${uni.shortName}'s mathematics/OMPT requirement for Pakistan needs confirmation before this check can pass.`);
  }
}

function checkGap(uni: PkUniversityRequirements, p: PkStudentProfile, met: string[], failed: string[], missing: string[]): void {
  if (p.gapYears === undefined) return;
  if (uni.slug === "vilnius-tech") {
    if (p.gapYears > 3 && p.level === "Bachelor") {
      failed.push(`VILNIUS TECH publishes that the study gap should not exceed three years (Bachelor's) — the profile shows ${p.gapYears}.`);
    } else if (p.gapYears > 3) {
      missing.push(`VILNIUS TECH gap of ${p.gapYears} years exceeds three years — credible work-experience certificates are required (Master's rule).`);
    } else {
      met.push(`Study gap ${p.gapYears} year(s) within VILNIUS TECH's published three-year limit.`);
    }
  }
  if (uni.slug === "vytautas-magnus-university" && p.gapYears >= 5) {
    missing.push("VMU publishes that a five-year study gap triggers its skills and knowledge test — the test must be taken.");
  }
}

function checkDocuments(uni: PkUniversityRequirements, p: PkStudentProfile, met: string[], missing: string[]): void {
  if (p.sscPassYear !== undefined && p.hsscPassYear !== undefined) {
    met.push(`SSC (${p.sscPassYear}) and HSSC (${p.hsscPassYear}) passing years recorded — gap since HSSC: ${Math.max(0, 2027 - p.hsscPassYear)} year(s).`);
  } else if (p.hsscPassYear === undefined) {
    missing.push("HSSC passing year — some institutions date-check documents and gaps.");
  }
  if (uni.attestationChain.status === "University Confirmation Required") {
    missing.push(`${uni.shortName} has not published its Pakistan attestation chain — confirm whether IBCC→MoFA and HEC→MoFA are required in its uploads.`);
  } else if (uni.attestationChain.status === "Officially Confirmed") {
    met.push(`${uni.shortName} publishes its attestation chain: ${uni.attestationChain.value.slice(0, 120)}…`);
  }
  if (uni.status === "Not Published" || uni.status === "Under Research") {
    missing.push(`${uni.shortName} has no fully published Pakistan row (${uni.status}) — treat unlisted requirements as pending university confirmation.`);
  }
}

/** Assess one profile against one institution — independent of any Bangladesh rule. */
export function assessPkUniversity(profile: PkStudentProfile, uni: PkUniversityRequirements): PkAssessment {
  const met: string[] = [];
  const failed: string[] = [];
  const missing: string[] = [];

  if (/no Bachelor's or Master's intake/i.test(uni.publishedSummary.value)) {
    return {
      slug: uni.slug,
      name: uni.name,
      priority: uni.priority,
      verdict: "Not Eligible",
      met: [],
      failed: [`${uni.shortName} has no Bachelor's or Master's intake (published) — there is nothing to apply for at this level.`],
      missing: [],
    };
  }

  checkAcademic(uni, profile, met, failed, missing);
  checkEnglish(uni, profile, met, failed, missing);
  checkMaths(uni, profile, met, missing);
  checkGap(uni, profile, met, failed, missing);
  checkDocuments(uni, profile, met, missing);

  let verdict: PkVerdict = "Eligible";
  if (missing.length > 0) verdict = worst(verdict, "Conditionally Eligible");
  const pendingAcademic = missing.some((m) => m.includes("Pending University Confirmation"));
  if (pendingAcademic) verdict = worst(verdict, "Pending University Confirmation");
  if (failed.length > 0) verdict = worst(verdict, "Not Eligible");

  return { slug: uni.slug, name: uni.name, priority: uni.priority, verdict, met, failed, missing };
}

/** Assess a profile against every institution in the Pakistan database. */
export function assessPkProfile(
  profile: PkStudentProfile,
  slugs?: string[],
): PkAssessment[] {
  const list = slugs
    ? slugs.map((s) => PAKISTAN_UNIVERSITIES.find((u) => u.slug === s)).filter((u): u is PkUniversityRequirements => !!u)
    : PAKISTAN_UNIVERSITIES;
  return list.map((u) => assessPkUniversity(profile, u));
}

/**
 * Test profile from the research brief: Aqsa Haq — Pakistani national,
 * Humanities stream, HSSC 600/1100 = 54.55%. Nothing else about her is
 * invented: no SSC percentage, no English test, no Bachelor's figures.
 */
export const AQSA_HAQ: PkStudentProfile = {
  name: "Aqsa Haq",
  nationality: "Pakistan",
  hsscPercent: AQSA_HSSC.percent,
  hsscGroup: "Humanities",
  level: "Bachelor",
  subject: "Humanities",
};

/** The three institutions the brief names for Aqsa's assessment. */
export const AQSA_TARGETS = ["lithuanian-sports-university", "lithuanian-engineering-college", "lithuania-business-college"];
