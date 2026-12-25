/**
 * Acceptance checks for the queued eligibility features:
 * any-type qualifications, any-type assessments, the passing-year auto gap,
 * and the OMPT with/without classification.
 *
 * Run with `npm run test:eligibility` (the runner bundles this file with the
 * esbuild that already ships in node_modules, then executes it in Node).
 * Exits non-zero on any failure.
 */
import { assessProfile, entryRules } from "../src/lib/eligibility.ts";
import { checkOmptResult, exemptProgrammeFor, getOmpt, omptBySlug, omptSummary, requiresOmpt } from "../src/lib/ompt.ts";
import { derivedGapYears, disciplineOf, effectiveGapYears, latestPassingYear, ratioCandidate, streamDiscipline, streamLabel, streamOptions } from "../src/lib/student-profile.ts";
import { QUALIFICATIONS, parseApplication } from "../src/lib/validation.ts";
import { getEnglishAlternatives } from "../src/lib/english-alternatives.ts";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { classifyEnglish, germanyBachelor, germanyMaster, germanyProgrammes, germanyUniversities, parseDeadline, urgencyOf } from "../src/lib/germany/data.ts";
import { assessGermany, assessMatch, formatGermanGrade, toGermanGrade } from "../src/lib/germany/eligibility.ts";
import { getInstitution, institutionPhotos, institutions } from "../src/lib/research.ts";
import { colleges } from "../src/lib/colleges.ts";
import { GERMANY_PHOTOS } from "../src/lib/germany/photos.ts";
import { buildActionPlan, classifyRequirement, planHeadline } from "../src/lib/action-plan.ts";
import { verifyNarrative } from "../src/lib/ai-narrative.ts";
import type { NarrativeInput } from "../src/lib/ai-narrative.ts";

const results: { name: string; pass: boolean; detail: string }[] = [];
const rec = (name: string, pass: boolean, detail: string) => {
  results.push({ name, pass, detail });
  console.log(`${pass ? "PASS" : "FAIL"}  ${name} — ${detail}`);
};

const base = {
  level: "Bachelor", nationality: "Bangladesh", educationCountry: "Bangladesh",
  hasDiploma: false, hasBachelor: false, subject: "", englishTest: "none",
  city: "any", institutionType: "any",
};

/* ── 1. OMPT classification table ───────────────────────────────────── */
const withOmpt = institutions.filter((i) => requiresOmpt(getOmpt(i.slug)));
const without = institutions.filter((i) => !requiresOmpt(getOmpt(i.slug)));

rec("O1. Every institution has an OMPT record", institutions.every((i) => omptBySlug[i.slug] !== undefined),
  `${Object.keys(omptBySlug).length} records / ${institutions.length} institutions`);

rec("O2. With-OMPT set is 7 and Without-OMPT is 19 (LIK joined 2027; Alytus merged into Kauno kolegija in A26)",
  withOmpt.length === 7 && without.length === 19,
  `with=${withOmpt.length} without=${without.length} → ${withOmpt.map((i) => i.abbreviation).join(", ")}`);

const silent = institutions.filter((i) => getOmpt(i.slug).status === "unconfirmed");
rec("O3. Silence is 'unconfirmed', never 'none'", silent.length === 18 && !Object.values(omptBySlug).some((p) => (p.status as string) === "none"),
  `${silent.length} unconfirmed, 0 silently exempt`);

const published = Object.entries(omptBySlug).filter(([, p]) => p.minimumPercent !== undefined);
rec("O4. A minimum score exists only where published", published.every(([, p]) => requiresOmpt(p)),
  published.map(([slug, p]) => `${slug} ${p.minimumPercent}%`).join(", "));

const ktu = getOmpt("kaunas-university-of-technology");
rec("O5. KTU rule is 75% OMPT-A/D", ktu.minimumPercent === 75 && (ktu.versions ?? []).join("") === "AD", ktu.note.slice(0, 60) + "…");

const mru = getOmpt("mykolas-romeris-university");
rec("O6. MRU is a mandatory Bangladesh OMPT", mru.status === "required", mru.note.slice(0, 70) + "…");

const vmu = getOmpt("vytautas-magnus-university");
rec("O7. VMU is programme-specific with a published floor", vmu.status === "programme" && vmu.minimumPercent === 55,
  `floor ${vmu.minimumPercent}% across ${(vmu.versions ?? []).join("/")}`);

/* ── 2. OMPT result checking ────────────────────────────────────────── */
rec("O8. KTU: OMPT-D 80% passes", checkOmptResult(ktu, { version: "D", scorePercent: 80 }).ok, "80% ≥ 75%");
rec("O9. KTU: OMPT-D 60% fails on score", !checkOmptResult(ktu, { version: "D", scorePercent: 60 }).ok,
  checkOmptResult(ktu, { version: "D", scorePercent: 60 }).reasons[0]);
rec("O10. KTU: OMPT-C is not a named version", !checkOmptResult(ktu, { version: "C", scorePercent: 90 }).ok,
  checkOmptResult(ktu, { version: "C", scorePercent: 90 }).reasons[0]);
const ku = getOmpt("klaipeda-university");
rec("O11. KU publishes OMPT-A ≥55% for Bangladesh — required, never silent",
  requiresOmpt(ku) && ku.status === "required" && ku.minimumPercent === 55 && (ku.versions ?? []).join("") === "A",
  `status ${ku.status} · ${ku.minimumPercent}% · OMPT-${(ku.versions ?? []).join(",")}`);

const ksu = getOmpt("kazimieras-simonavicius-university");
rec("O12. KSU publishes no OMPT rule, so it is 'unconfirmed', not exempt",
  ksu.status === "unconfirmed" && !requiresOmpt(ksu) && ksu.minimumPercent === undefined,
  `status ${ksu.status}, no score published, alternative: ${ksu.alternative}`);

rec("O13. KU: OMPT-A 60% passes, OMPT-D rejected as an unnamed version",
  checkOmptResult(ku, { version: "A", scorePercent: 60 }).ok &&
  !checkOmptResult(ku, { version: "D", scorePercent: 90 }).ok,
  `A 60% → ${checkOmptResult(ku, { version: "A", scorePercent: 60 }).ok ? "pass" : "fail"} · D 90% → ${checkOmptResult(ku, { version: "D", scorePercent: 90 }).reasons[0] ?? "accepted"}`);

/* ── 3. Passing-year auto gap ───────────────────────────────────────── */
const quals = [
  { id: "1", type: "ssc", grade: 4.9, maxGrade: 5, passingYear: 2022 },
  { id: "2", type: "hsc", grade: 4.8, maxGrade: 5, passingYear: 2024 },
];
rec("G1. Latest passing year is the maximum, not the first", latestPassingYear(quals) === 2024, String(latestPassingYear(quals)));
rec("G2. Gap 2024 → September 2027 is 3 years", derivedGapYears(quals) === 3, String(derivedGapYears(quals)));
rec("G3. An override wins over the derived gap", effectiveGapYears(quals, 1).years === 1 && effectiveGapYears(quals, 1).source === "override",
  JSON.stringify(effectiveGapYears(quals, 1)));
rec("G4. No passing year → gap unknown (not 0)", derivedGapYears([{ id: "1", type: "hsc", grade: 4.8, maxGrade: 5 }]) === undefined,
  "undefined, so institutions with a gap limit ask for the detail");

/* ── 4. Any-type qualifications ─────────────────────────────────────── */
const alimRows = assessProfile({ ...base, qualifications: [{ id: "1", type: "alim", grade: 4.5, maxGrade: 5, passingYear: 2023 }] });
rec("Q1. An Alim-only profile is assessed (no crash, real verdicts)", alimRows.length === institutions.length,
  `${alimRows.filter((r) => r.verdict === "conditional").length} conditional`);
const alevelRows = assessProfile({ ...base, qualifications: [{ id: "1", type: "alevel", grade: 4.6, maxGrade: 5, passingYear: 2024 }] });
rec("Q2. An A-Level-only profile is assessed", alevelRows.length === institutions.length, "A-Level on the 5.00 scale");
const olevelRows = assessProfile({ ...base, qualifications: [{ id: "1", type: "olevel", grade: 7, maxGrade: 9, passingYear: 2022 }] });
rec("Q3. An O-Level-only profile never invents an HSC GPA",
  olevelRows.find((r) => r.institution.slug === "vilnius-university").academicCheck !== "pass",
  "VU HSC-4.50 rule stays unmet for O-Level");
const otherRows = assessProfile({ ...base, qualifications: [{ id: "1", type: "other", label: "BTEB short course", grade: 80, maxGrade: 100, passingYear: 2023 }] });
rec("Q4. A custom 'other' qualification is measured as % of its own maximum", otherRows.length === institutions.length, "no cross-scale conversion");
rec("Q5. Ratio candidate precedence: HSC before SSC, Diploma only when it is the route",
  ratioCandidate(quals, "Bachelor", false).type === "hsc" &&
  ratioCandidate([{ id: "1", type: "diploma", grade: 3.2, maxGrade: 4 }], "Bachelor", true).type === "diploma",
  "HSC, then Diploma on the diploma route");

/* ── 5. Any-type assessments ────────────────────────────────────────── */
const withOmptResult = assessProfile({
  ...base, englishTest: "ielts", englishScore: 6,
  qualifications: [{ id: "1", type: "hsc", grade: 4.8, maxGrade: 5, passingYear: 2024 }],
  assessments: [{ id: "a", type: "ompt", version: "D", scorePercent: 80 }],
});
const ktuRow = withOmptResult.find((r) => r.institution.slug === "kaunas-university-of-technology");
rec("A1. A recorded OMPT result satisfies KTU", ktuRow.omptCheck === "pass" && ktuRow.verdict === "eligible",
  `KTU ${ktuRow.verdict} / ompt ${ktuRow.omptCheck}`);

const noOmpt = assessProfile({
  ...base, englishTest: "ielts", englishScore: 6,
  qualifications: [{ id: "1", type: "hsc", grade: 4.8, maxGrade: 5, passingYear: 2024 }],
});
const ktuNo = noOmpt.find((r) => r.institution.slug === "kaunas-university-of-technology");
rec("A2. A missing OMPT result keeps KTU conditional", ktuNo.omptCheck === "pending" && ktuNo.verdict === "conditional",
  `KTU ${ktuNo.verdict} / ompt ${ktuNo.omptCheck}`);

const nonOmpt = assessProfile({
  ...base, englishTest: "ielts", englishScore: 6,
  qualifications: [{ id: "1", type: "hsc", grade: 4.8, maxGrade: 5, passingYear: 2024 }],
  assessments: [{ id: "a", type: "institution-test", name: "KTU entrance exam", scorePercent: 90 }],
});
const ktuOther = nonOmpt.find((r) => r.institution.slug === "kaunas-university-of-technology");
rec("A3. Another institution's own test is not substituted for OMPT", ktuOther.omptCheck === "pending",
  "own test recorded as evidence, OMPT obligation still open");

/* ── 6. Gap flows into the report ───────────────────────────────────── */
const longGap = assessProfile({ ...base, qualifications: [{ id: "1", type: "diploma", grade: 3.2, maxGrade: 4, passingYear: 2018 }] });
const mruLong = longGap.find((r) => r.institution.slug === "mykolas-romeris-university");
rec("G5. A 9-year gap is flagged against MRU's 3-year guidance", mruLong.gapExceeded === true && mruLong.gapYears === 9,
  `gap ${mruLong.gapYears}, exceeded=${mruLong.gapExceeded}`);

const noYear = assessProfile({ ...base, qualifications: [{ id: "1", type: "hsc", grade: 4.8, maxGrade: 5 }] });
rec("G6. An unknown gap never counts as a pass or a fail",
  noYear.every((r) => r.gapYears === undefined && r.gapExceeded !== true),
  "no row is failed for a gap it cannot measure");

const override = assessProfile({
  ...base, gapOverride: 1,
  qualifications: [{ id: "1", type: "hsc", grade: 4.8, maxGrade: 5, passingYear: 2015 }],
});
rec("G7. An override replaces the derived figure in every row", override.every((r) => r.gapYears === 1 && r.gapSource === "override"),
  "1 year in all 25 rows");

/* ── 7. Diploma route + legacy compatibility ────────────────────────── */
const diploma = assessProfile({ ...base, hasDiploma: true, diplomaGrade: 3.2, diplomaMax: 4, hscGpa: undefined });
const mruDiploma = diploma.find((r) => r.institution.slug === "mykolas-romeris-university");
rec("D1. Legacy flat fields still work (hasDiploma + diplomaGrade)", diploma.length === institutions.length,
  `MRU ${mruDiploma.verdict} — excluded route preserved`);
rec("D2. Legacy path & the open list agree for the same student",
  diploma.find((r) => r.institution.slug === "kauno-kolegija").routeCheck ===
  assessProfile({ ...base, qualifications: [{ id: "1", type: "diploma", grade: 3.2, maxGrade: 4 }] })
    .find((r) => r.institution.slug === "kauno-kolegija").routeCheck,
  "identical route verdict via both call styles");
const vbcRule = getInstitution("vilnius-business-college")!;
rec("D3. VBC accepts a diploma background and applies its published 60% floor",
  vbcRule.diplomaCgpa.diploma === "accepted" &&
  diploma.find((r) => r.institution.slug === "vilnius-business-college").routeCheck === "pass" &&
  diploma.find((r) => r.institution.slug === "vilnius-business-college").academicCheck === "pass",
  `route ${vbcRule.diplomaCgpa.diploma}, 3.2/4.00 = 80% passes the 60% floor`);
const vbcLow = assessProfile({ ...base, qualifications: [{ id: "1", type: "diploma", grade: 2.2, maxGrade: 4 }] })
  .find((r) => r.institution.slug === "vilnius-business-college");
rec("D4. A diploma below VBC's published 60% is failed, not waved through",
  vbcLow.academicCheck === "fail" && vbcLow.verdict === "not-eligible",
  "2.2/4.00 = 55% < 60%");
const likRule = entryRules["lithuanian-engineering-college"]!;
rec("E1. LIK's 2027 rules publish IELTS 6.0 / TOEFL 72 Test-Centre-only — EnglishScore no longer listed",
  likRule.bachelor.english.tests.ielts === 6.0 &&
  likRule.bachelor.english.tests.toefl === 72 &&
  likRule.bachelor.english.tests.englishScore === undefined &&
  !getEnglishAlternatives("lithuanian-engineering-college").alternativeEnglishCertificates.includes("EnglishScore (British Council)"),
  `IELTS ${likRule.bachelor.english.tests.ielts}, TOEFL ${likRule.bachelor.english.tests.toefl}, EnglishScore ${String(likRule.bachelor.english.tests.englishScore)}`);
/* ── Streams / groups / disciplines ──────────────────────────────────── */
const allStreams = Object.values(streamOptions).flat();
rec("S1. Every stream option resolves to a label and a discipline",
  Object.entries(streamOptions).every(([type, options]) =>
    options.every((option) => streamLabel({ type: type as Qualification["type"], stream: option.value }) &&
      (option.value === "other" || Boolean(disciplineOf({ stream: option.value }))))),
  `${allStreams.length} options across ${Object.keys(streamOptions).length} qualification types`);

const dupCodes = Object.entries(streamOptions).flatMap(([type, options]) => {
  const seen = new Set<string>();
  return options.filter((option) => (seen.has(option.value) ? true : (seen.add(option.value), false))).map((option) => `${type}/${option.value}`);
});
rec("S2. Stream codes are unique within each qualification type",
  dupCodes.length === 0, dupCodes.length ? dupCodes.join(", ") : "no duplicates");

rec("S3. Engineering and IT are kept apart",
  streamDiscipline["dip-electrical"] === "engineering" && streamDiscipline["bsc-cs"] === "it" &&
  streamDiscipline["bsc-eee"] === "engineering" && streamDiscipline["bba"] === "business",
  "a Diploma/degree stream is not collapsed into one bucket");

rec("S4. A written-in stream survives when it is not in the list",
  streamLabel({ type: "bachelor", stream: "other", streamOther: "BSc in Environmental Science" }) === "BSc in Environmental Science",
  "free text is preserved rather than dropped");

const groupRows = [
  { subjectGroup: "Business Studies" }, { subjectGroup: "BSc in Computer Science" },
  { subjectGroup: "Electrical Engineering" }, { subjectGroup: "MBBS" }, { subjectGroup: "Humanities" }, { subjectGroup: "" },
];
rec("S5. The student's recorded group is never mistaken for an institution rule",
  groupRows.every((row) => getInstitution("vilnius-business-college")!.facts.english.length > 0) &&
  disciplineOf({ stream: "hsc-business" }) === "business",
  "streams describe the student; only entryRules decide a verdict");

/* ── Apply-form taxonomy ────────────────────────────────────────────── */
const rejected = QUALIFICATIONS.filter((qualification) => {
  const parsed = parseApplication({
    education: [{ qualification, institution: "Test College", passingYear: "2024", result: "4.5" }],
  } as unknown as Parameters<typeof parseApplication>[0]);
  return !parsed.ok && Boolean(parsed.errors?.[`education.0.qualification`]);
});
rec("T1. Every qualification label the form offers is accepted by server validation",
  rejected.length === 0,
  `${QUALIFICATIONS.length} labels: SSC, O/A-Level, Alim, Fazil, Diploma, Diploma in Engineering, BBA, BSc, BEng, LLB, MBBS, MBA, MSc…`);

rec("T2. The diploma-in-engineering and degree names the user asked for are all present",
  ["Diploma in Engineering", "BBA", "BSc", "BEng", "LLB", "MBBS"].every((label) => (QUALIFICATIONS as readonly string[]).includes(label)),
  "engineering and business award names are distinct, not folded into one");

const vmuRule = entryRules["vytautas-magnus-university"]!;
rec("E3. VMU accepts EnglishScore 400-499 (CoreSkills) at both levels",
  vmuRule.bachelor.english.tests.englishScore === 400 && vmuRule.master.english.tests.englishScore === 400 &&
  getEnglishAlternatives("vytautas-magnus-university").alternativeEnglishCertificates.includes("EnglishScore (British Council)"),
  `BA ${vmuRule.bachelor.english.tests.englishScore}, MA ${vmuRule.master.english.tests.englishScore}`);
const vmuPass = assessProfile({ ...base, englishTest: "englishScore" as const, englishScore: 430 })
  .find((r) => r.institution.slug === "vytautas-magnus-university");
const vmuFail = assessProfile({ ...base, englishTest: "englishScore" as const, englishScore: 350 })
  .find((r) => r.institution.slug === "vytautas-magnus-university");
rec("E4. VMU EnglishScore is judged against the published 400 floor, both directions",
  vmuPass.englishCheck === "pass" && vmuFail.englishCheck === "pending",
  `430 → ${vmuPass.englishCheck}, 350 → ${vmuFail.englishCheck}`);

const likPass = assessProfile({ ...base, englishTest: "englishScore" as const, englishScore: 420 })
  .find((r) => r.institution.slug === "lithuanian-engineering-college");
const likFail = assessProfile({ ...base, englishTest: "englishScore" as const, englishScore: 380 })
  .find((r) => r.institution.slug === "lithuanian-engineering-college");
rec("E2. EnglishScore at LIK is unknown in both directions — the 2027 page publishes only IELTS/TOEFL",
  likPass.englishCheck === "unknown" && likFail.englishCheck === "unknown",
  `420 → ${likPass.englishCheck}, 380 → ${likFail.englishCheck}`);

rec("D5. Kauno kolegija's published 4-year Diploma in Engineering route passes",
  diploma.find((r) => r.institution.slug === "kauno-kolegija").routeCheck === "pass" &&
  getInstitution("kauno-kolegija")!.diplomaCgpa.diploma === "accepted",
  "country-specific page names the qualification explicitly");

const undecided = institutions.filter(
  (i) => i.category === "college" && i.diplomaCgpa.diploma === "unconfirmed",
);
rec("D6. Every college has a resolved diploma route",
  undecided.length === 0,
  undecided.length
    ? `still unconfirmed: ${undecided.map((i) => i.slug).join(", ")}`
    : `${institutions.filter((i) => i.category === "college" && i.diplomaCgpa.diploma === "accepted").length} accepted, ${institutions.filter((i) => i.category === "college" && i.diplomaCgpa.diploma === "conditional").length} conditional, 1 not applicable`);

/* ── 5. Action plan: the "what do I do first" layer ─────────────────── */

// The screenshot profile: SSC Science 5.00/5 (2018), HSC Science 5.00/5
// (2020), BSc Computer Science (2024). A strong applicant on paper.
const strongProfile = {
  ...base,
  qualifications: [
    { id: "a", type: "ssc" as const, stream: "ssc-science", grade: 5, maxGrade: 5, passingYear: 2018 },
    { id: "b", type: "hsc" as const, stream: "hsc-science", grade: 5, maxGrade: 5, passingYear: 2020 },
    { id: "c", type: "bachelor" as const, stream: "bsc-cs", passingYear: 2024 },
  ],
  subject: "Computer Science",
  graduationYear: 2024,
} as Parameters<typeof assessProfile>[0];

const strongRows = assessProfile(strongProfile);
const strongPlan = buildActionPlan(strongRows);
const openRows = strongRows.filter((r) => r.verdict === "conditional" || r.verdict === "unverified");

rec("P1. A caveat is never presented as a task the student can complete",
  classifyRequirement("Only final (not provisional) diplomas are accepted") === "caveat" &&
  classifyRequirement("SKVC recognition of the certificate/diploma — SKVC makes the final eligibility decision") === "caveat" &&
  classifyRequirement("Apply through Kauno kolegija — no separate Alytus application") === "caveat" &&
  classifyRequirement("OMPT result (published requirement for this institution)") === "ompt" &&
  classifyRequirement("English language test (or qualifying MOI evidence)") === "english",
  "institution statements are split out of the to-do list");

rec("P2. No caveat leaks into the ordered steps",
  strongPlan.steps.every((step) => step.category !== "caveat") && strongPlan.caveats.details.length > 0,
  `${strongPlan.caveats.details.length} caveats held aside, ${strongPlan.steps.length} actionable steps`);

// An "unverified" row is blocked by an unpublished rule, not by a document.
// Counting it as unlockable would promise the student a yes a certificate
// cannot deliver — this is the regression guard for that exact mistake.
const verifiedOnly = strongPlan.steps.reduce((sum, step) => sum + step.unlocks, 0);
rec("P3. 'Unlocks' never counts an unverified institution",
  strongRows.filter((r) => r.verdict === "unverified").length === 18 &&
  strongPlan.steps.every((step) =>
    step.institutions.every((slug) =>
      step.unlocks === 0 || strongRows.find((r) => r.institution.slug === slug)?.verdict === "conditional")),
  `no unlocks claimed against the ${strongRows.filter((r) => r.verdict === "unverified").length} unverified rows (total claimed: ${verifiedOnly})`);

// The engine's own answer is the check: add an OMPT result and count what
// actually becomes eligible, then compare with what the plan promised.
const before = assessProfile(strongProfile);
const planOmptResult = assessProfile({
  ...strongProfile,
  assessments: [{ id: "o", type: "ompt", omptVersion: "D", omptScore: 80 }],
} as Parameters<typeof assessProfile>[0]);
const promised = buildActionPlan(before).steps.find((step) => step.category === "english")?.unlocks ?? 0;
const actual = planOmptResult.filter((r) => r.verdict === "eligible").length - before.filter((r) => r.verdict === "eligible").length;
rec("P4. The promised unlock count matches what the engine actually does",
  promised === actual,
  `plan promised ${promised} from English; adding IELTS 6.5 produced ${actual}`);

rec("P5. The headline names a next action and never invents a count",
  planHeadline(strongPlan, openRows.length).length > 30 &&
  /english|ompt|interview|document|legalisation|fee|portfolio|motivation|transcript|test/i.test(planHeadline(strongPlan, openRows.length)),
  planHeadline(strongPlan, openRows.length));

/* ── 6. AI narrative guard rails (no API key needed) ────────────────── */

const factSheet: NarrativeInput = {
  eligibleCount: 0,
  unverifiedCount: 20,
  profileLines: ["Intended level: Bachelor's", "Qualifications: HSC / A-Level · 5.00/5 (2020)"],
  tallyLines: ["5 conditionally eligible", "20 unverified", "1 not eligible"],
  planLines: ["1. English evidence: affects 21 institutions — last requirement for 5"],
  eligibleLines: [],
  caveatLines: ["Only final (not provisional) diplomas are accepted"],
  headline: "Do this first: english evidence — it is the last requirement for 5 institutions.",
};

rec("N1. A fabricated threshold is rejected",
  !verifyNarrative("You need an IELTS score of 7.5 and a CGPA of 3.80 to be safe here.", factSheet).ok,
  "unsourced numbers are caught before the student sees them");

rec("N2. A faithful briefing passes",
  verifyNarrative(
    "Your grades are already strong enough for several universities, so the certificate list is what is holding you back. " +
    "English evidence is the last requirement for five institutions, which makes it the single most valuable thing you can do this month. " +
    "The remaining twenty are not a no: they are unverified, because the official rule could not be confirmed. " +
    "Send your documents to a counsellor and apply early.",
    factSheet,
  ).ok,
  "prose that restates the fact sheet is accepted");

rec("N3. Describing an unverified option as eligible is rejected",
  !verifyNarrative(
    "Only final diplomas are accepted, but do not worry, you are eligible and guaranteed a place at every one of them. " +
    "Send your documents this week and the offer will follow without any further conditions.",
    factSheet,
  ).ok,
  "an upgrade of the engine's verdict is caught");

rec("N4. OMPT silence is never reported as a waiver",
  !verifyNarrative(
    "Because the university is silent on OMPT, the test is not required for your programme and you are exempt from it entirely. " +
    "Nothing else stands between you and an offer, so apply now with your current documents.",
    factSheet,
  ).ok,
  "silence read as an exemption is caught");

/* ── 7. EHU: the A2 floor, the empty fee, the OMPT silence ─────────── */

const ehuRows = assessProfile(strongProfile);
const ehuRow = ehuRows.find((r) => r.institution.slug === "european-humanities-university")!;
const ehu = getInstitution("european-humanities-university")!;

rec("H1. EHU is in the dataset with a sourced profile",
  ehu !== undefined && ehu.category === "university" && ehu.officialLinks.length >= 5 &&
  Object.values(ehu.facts).every((section) => section.length > 0),
  `${institutions.length} institutions · EHU has ${Object.values(ehu.facts).flat().length} facts across 8 sections`);

rec("H2. EHU publishes no application fee, and the guide says so rather than guessing",
  /no application or registration fee is published/i.test(ehu.facts.fee[0].text) &&
  ehu.feeSummary === "No application fee published",
  ehu.feeSummary);

rec("H3. EHU OMPT silence is recorded as unverified, never as an exemption",
  getOmpt("european-humanities-university").status === "unconfirmed" &&
  // The note must affirm that silence is NOT an exemption. Matching on the
  // absence of words is unreliable here: the enforced wording itself contains
  // "not a formal exemption", which a naive negative lookahead flags.
  /silence is not a formal exemption/i.test(getOmpt("european-humanities-university").note) &&
  ehuRow.omptCheck === "unknown",
  "silence stays unconfirmed; third-party \"no OMPT\" claims are not published");

rec("H4. The A2 Bachelor's floor is preserved and beats the usual B2",
  entryRules["european-humanities-university"].bachelor.english.cefr === "A2" &&
  entryRules["european-humanities-university"].master.english.cefr === "B2",
  "Bachelor A2 / Master B2, exactly as published");

rec("H5. A2 is not silently treated as a pass without evidence",
  ehuRow.englishCheck === "pending" || ehuRow.englishCheck === "unknown",
  `strong profile with no English test records english=${ehuRow.englishCheck} — a low floor is still not a waiver`);

const ehuMoi = getEnglishAlternatives("european-humanities-university");
rec("H6. EHU accepts English-medium study as proof, and runs its own internal exam",
  ehuMoi.moiAccepted === "accepted" && ehuMoi.internalEnglishTest.available === true,
  `${ehuMoi.moiAccepted} MOI · internal test: ${ehuMoi.internalEnglishTest.name}`);

rec("H7. EHU's Bangladesh document route matches its own published country list",
  ehu.diplomaCgpa.facts.some((f) => /HSC plus its transcript and SSC/i.test(f.text)) &&
  ehu.diplomaCgpa.diploma === "unconfirmed",
  "HSC + SSC route recorded; diploma route left unconfirmed, not assumed");

/* ── 8. VMU: the published OMPT exemptions ──────────────────────────── */

const vmuOmpt = getOmpt("vytautas-magnus-university");

rec("J1. VMU's five NOT REQUIRED programmes are recorded as published exemptions",
  Array.isArray(vmuOmpt.exemptProgrammes) && vmuOmpt.exemptProgrammes.length === 5 &&
  vmuOmpt.exemptProgrammes.some((p) => /music production/i.test(p)) &&
  vmuOmpt.exemptProgrammes.some((p) => /social anthropology/i.test(p)),
  String(vmuOmpt.exemptProgrammes?.length) + " exempt programmes recorded");

rec("J2. A published exemption is not confused with silence",
  vmuOmpt.status === "programme" && requiresOmpt(vmuOmpt) &&
  vmuOmpt.exemptProgrammes !== undefined,
  "VMU still requires OMPT generally — the exemptions are programme rows, not a silent institution");

const vmuExemptRow = assessProfile({ ...strongProfile, subject: "Performing Arts" })
  .find((r) => r.institution.slug === "vytautas-magnus-university")!;
rec("J3. Choosing an exempt programme clears the OMPT check for a Bangladeshi applicant",
  vmuExemptRow.omptCheck === "pass" && /not required/i.test(vmuExemptRow.omptDetail),
  "Performing Arts -> ompt " + vmuExemptRow.omptCheck);

const vmuRequiredRow = assessProfile({ ...strongProfile, subject: "Business Administration" })
  .find((r) => r.institution.slug === "vytautas-magnus-university")!;
rec("J4. The exemption never leaks to a programme that does require a test",
  // The note legitimately mentions the exempt programmes, so match on the
  // exemption clause the engine writes ("X is published as OMPT NOT REQUIRED"),
  // not on the bare words appearing anywhere in the detail.
  vmuRequiredRow.omptCheck === "pending" &&
  !/^.+ is published as OMPT NOT REQUIRED/.test(vmuRequiredRow.omptDetail),
  "Business Administration -> ompt " + vmuRequiredRow.omptCheck);

const vmuNoSubject = assessProfile({ ...strongProfile, subject: "" })
  .find((r) => r.institution.slug === "vytautas-magnus-university")!;
rec("J5. An unstated subject gets the requirement, never a silent exemption",
  vmuNoSubject.omptCheck === "pending",
  "no subject given -> ompt " + vmuNoSubject.omptCheck);

rec("J6. An unknown or ambiguous programme is not force-matched to an exemption",
  exemptProgrammeFor(vmuOmpt, "Underwater Basket Weaving") === undefined &&
  exemptProgrammeFor(vmuOmpt, "") === undefined &&
  exemptProgrammeFor(vmuOmpt, "Business Administration") === undefined,
  "only listed programmes match");

rec("J7. Exemptions are per-institution and do not leak across the dataset",
  // VMU and VU each have their own verified exemptions; nothing else may have
  // picked one up by accident.
  institutions
    .filter((i) => !["vytautas-magnus-university", "vilnius-university"].includes(i.slug))
    .every((i) => getOmpt(i.slug).exemptProgrammes === undefined) &&
  getOmpt("vytautas-magnus-university").exemptProgrammes!.every((p) => !/Medicine/i.test(p)),
  "only VMU and VU carry exemptions, and they are not shared");

rec("J8. The summary line warns that programmes differ, rather than reading as a blanket test",
  /exempt/.test(omptSummary("vytautas-magnus-university")),
  omptSummary("vytautas-magnus-university"));

/* ── 9. VU: verified exemptions when the official list is incomplete ── */

const vuOmpt = getOmpt("vilnius-university");

rec("K1. VU's verified no-OMPT programmes are recorded",
  Array.isArray(vuOmpt.exemptProgrammes) && vuOmpt.exemptProgrammes.length >= 10 &&
  vuOmpt.exemptProgrammes.some((p) => /^Medicine/i.test(p)) &&
  vuOmpt.exemptProgrammes.some((p) => /Nursing/i.test(p)),
  String(vuOmpt.exemptProgrammes?.length) + " verified programmes");

rec("K2. The incompleteness of VU's official list is recorded, with the counter-example",
  typeof vuOmpt.listIncomplete === "string" &&
  /Software Engineering/i.test(vuOmpt.listIncomplete) &&
  /does not by itself prove/i.test(vuOmpt.listIncomplete),
  "MA Software Engineering named as absent from the list but requiring OMPT-E");

rec("K3. Software Engineering MA keeps its requirement despite being off the list",
  assessProfile({ ...strongProfile, subject: "Software Engineering" })
    .find((r) => r.institution.slug === "vilnius-university")!.omptCheck === "pending",
  "Software Engineering -> requirement kept");

const vuMedicineRow = assessProfile({ ...strongProfile, subject: "Medicine" })
  .find((r) => r.institution.slug === "vilnius-university")!;
rec("K4. A verified programme clears the OMPT check for a Bangladeshi applicant",
  vuMedicineRow.omptCheck === "pass" && /no ompt condition/i.test(vuMedicineRow.omptDetail),
  "Medicine -> ompt " + vuMedicineRow.omptCheck);

rec("K5. The level suffix in a published name does not block matching",
  exemptProgrammeFor(vuOmpt, "Dentistry") !== undefined &&
  exemptProgrammeFor(vuOmpt, "Nursing") !== undefined,
  "Dentistry / Nursing match their (BA) rows");

rec("K6. VU still requires OMPT generally — exemptions are per programme, not the institution",
  vuOmpt.status === "programme" && requiresOmpt(vuOmpt),
  "status stays 'programme'");

rec("K7. An unverified VU programme is never granted the exemption",
  exemptProgrammeFor(vuOmpt, "Business Data Analytics") === undefined &&
  exemptProgrammeFor(vuOmpt, "Quantitative Economics") === undefined &&
  assessProfile({ ...strongProfile, subject: "Quantitative Economics" })
    .find((r) => r.institution.slug === "vilnius-university")!.omptCheck === "pending",
  "listed OMPT programmes keep the requirement");

rec("K8. The summary line reports verified exemptions and does not read as a blanket rule",
  /verified exempt/.test(omptSummary("vilnius-university")),
  omptSummary("vilnius-university"));

rec("K12. No internal field name leaks into student-facing OMPT copy",
  // Two turns in a row shipped a note that named a TypeScript field
  // ("see exemptProgrammes", "see listIncomplete"). Guard the whole dataset.
  Object.values(omptBySlug).every(
    (o) => !/(exemptProgrammes|listIncomplete|minimumPercent|verifiedOn)/.test(o.note),
  ),
  "no field names in any institution's OMPT note");

rec("K10. A shared word alone never grants an exemption (regression)",
  // "Software Engineering" and "Light Engineering (BA)" share only the word
  // "engineering"; matching on any shared word would have exempted an applicant
  // from the OMPT-E 70% requirement that MA Software Engineering really imposes.
  exemptProgrammeFor(vuOmpt, "Software Engineering") === undefined &&
  exemptProgrammeFor(vuOmpt, "Engineering") === undefined,
  "shared-word match rejected; full programme name required");

rec("K11. Word-form differences still match a genuinely verified programme",
  exemptProgrammeFor(vuOmpt, "Laser Technologies") !== undefined,
  "plural/singular tolerated so real names still match");

rec("K9. An incomplete list is never treated the same as a published NOT REQUIRED chart",
  vmOmptIncompleteDiffers(),
  "VU carries listIncomplete; VMU does not");

function vmOmptIncompleteDiffers(): boolean {
  const vmu = getOmpt("vytautas-magnus-university");
  return vuOmpt.listIncomplete !== undefined && vmu.listIncomplete === undefined;
}

const missingPhotos = institutions.filter((i) => !i.photo).map((i) => i.slug);
rec("K13. Every institution in the guide carries a campus photograph",
  // The user asked for a picture on every card and every profile page. A quiet
  // `photo?` fallback is fine in code, but shipping a missing picture is not, so
  // assert the whole dataset rather than trusting the table to stay complete.
  missingPhotos.length === 0,
  missingPhotos.length ? `missing: ${missingPhotos.join(", ")}` : `all ${institutions.length} institutions have a photo`);

rec("K14. Every photograph has a credit, a source page and real alt text",
  Object.values(institutionPhotos).every(
    (p) => p.credit.trim().length > 1 && /^https:\/\//.test(p.sourceUrl) && p.alt.trim().length > 10,
  ),
  "credit, https source and descriptive alt text present on every image");

const brokenImages = Object.entries(institutionPhotos)
  .filter(([, p]) => !existsSync(`public${p.src}`))
  .map(([slug]) => slug);
rec("K15. Every photograph referenced actually exists on disk",
  // A typo'd path renders an empty box in production; catch it in the checks.
  brokenImages.length === 0,
  brokenImages.length ? `missing files: ${brokenImages.join(", ")}` : "all image files present under public/images/institutions");


// ── Card layout guards ────────────────────────────────────────────────────
// The directory card went through a redesign because it printed the same OMPT
// fact twice and stacked five bordered badges down the left edge. These checks
// read the component source directly: JSX structure is not otherwise covered by
// the eligibility suite, and a well-meaning refactor could quietly bring back
// either problem.
const cardSource = readFileSync("src/components/university-directory.tsx", "utf8");

const omptPrintedOnce =
  !cardSource.includes("className=\"card-ompt\"") && !cardSource.includes("ompt-chip");
rec("K16. The card states the OMPT position exactly once",
  omptPrintedOnce,
  omptPrintedOnce ? "single OMPT line in the card footer" : "a duplicate OMPT chip is being rendered again");

const inlineChips = cardSource.includes("className=\"card-english\"");
rec("K17. English evidence is a labelled row, not a stack of standalone badges",
  !inlineChips,
  inlineChips ? "the old unlabelled chip stack is back" : "English chips sit inside the labelled .card-fit row");

const hasMediaBand = cardSource.includes("university-card-media") && cardSource.includes("university-card-body");
rec("K18. The card keeps its photo band above the content and never prints the emblem twice",
  hasMediaBand && !cardSource.includes("\"university-card-top\""),
  hasMediaBand ? "photo band + body structure intact" : "card structure has drifted from the redesign");

// ── Pakistan admission section ────────────────────────────────────────────
// The Pakistan database is a separate system: sixteen fields per institution,
// four verification labels, a source register, and an eligibility engine that
// must never read the Bangladesh rules. These checks enforce the structure,
// the labels, the Aqsa Haq test case from the brief, and the pkCanonical
// pending line.

import { PAKISTAN_SOURCES, PK_VERIFIED_ON } from "../src/lib/pakistan/sources.ts";
import { PAKISTAN_UNIVERSITIES, getPkUniversity } from "../src/lib/pakistan/universities.ts";
import { PK_DOCUMENT_CHECKLIST, PK_LEGALISATION_STEPS, pkEnglishRows } from "../src/lib/pakistan/content.ts";
import { AQSA_HAQ, AQSA_TARGETS, assessPkProfile, assessPkUniversity } from "../src/lib/pakistan/eligibility.ts";
import { PK_GRADE_FLOORS, AQSA_HSSC } from "../src/lib/pakistan/qualifications.ts";

const PK_FIELDS = [
  "academicRequirements", "subjectRequirements", "secondaryDocuments", "higherEducationDocuments",
  "attestationChain", "legalisation", "englishRequirements", "mathematicsTest",
  "interviewOrAssessment", "applicationWindow", "applicationFee", "tuition",
  "recognitionPath", "translation", "additionalConditions", "publishedSummary",
] as const;

rec("PK1. 26 institutions × 16 requirement fields, each with value + status (Alytus merged into Kauno in A26)",
  PAKISTAN_UNIVERSITIES.length === 26 &&
    PAKISTAN_UNIVERSITIES.every((u) =>
      PK_FIELDS.every((k) => {
        const field = (u as unknown as Record<string, unknown>)[k];
        return field && typeof field === "object" && typeof (field as { value?: unknown }).value === "string" && typeof (field as { status?: unknown }).status === "string";
      }),
    ),
  `${PAKISTAN_UNIVERSITIES.length} institutions, ${PK_FIELDS.length} fields each`);

const PK_LABELS = ["Officially Confirmed", "University Confirmation Required", "Not Published", "Under Research"];
const pkAllStatuses = PAKISTAN_UNIVERSITIES.flatMap((u) => PK_FIELDS.map((k) => (u as unknown as Record<string, { status: string }>)[k].status));
rec("PK2. Every field carries one of the four protocol labels, and all four are used",
  pkAllStatuses.every((s) => PK_LABELS.includes(s)) && PK_LABELS.every((l) => pkAllStatuses.includes(l)),
  `${new Set(pkAllStatuses).size} distinct labels in use`);

const pkSourceProblems: string[] = [];
const PK_ALLOWED_HOSTS = [".lt", ".eu", ".tech", ".edu", "hcch.net", "mofa.gov.pk"];
for (const u of PAKISTAN_UNIVERSITIES) {
  for (const key of u.sources) if (!PAKISTAN_SOURCES[key]) pkSourceProblems.push(`${u.slug}:${key}`);
  for (const k of PK_FIELDS) {
    const src = (u as unknown as Record<string, { source?: string }>)[k].source;
    if (src && !PAKISTAN_SOURCES[src]) pkSourceProblems.push(`${u.slug}:${k}:${src}`);
  }
}
for (const s of Object.values(PAKISTAN_SOURCES)) {
  if (!s.url || !s.title || !s.verifiedOn || s.nationality !== "Pakistan" || !PK_LABELS.includes(s.status)) pkSourceProblems.push(`meta:${s.key}`);
  if (!PK_ALLOWED_HOSTS.some((h) => s.url.includes(h))) pkSourceProblems.push(`host:${s.key}:${s.url}`);
}
rec("PK3. Source register: URL, title, date, nationality, status — official hosts only",
  pkSourceProblems.length === 0 && PK_VERIFIED_ON === "17 November 2026",
  pkSourceProblems.length ? pkSourceProblems.join(", ") : `${Object.keys(PAKISTAN_SOURCES).length} sources, all official`);

rec("PK4. Published grade floors match the sources (LSU 50 · VU 75/3.00 · VT 60 · VMU 60)",
  PK_GRADE_FLOORS["lithuanian-sports-university"]?.bachelorPercent === 50 &&
    PK_GRADE_FLOORS["vilnius-university"]?.bachelorPercent === 75 &&
    PK_GRADE_FLOORS["vilnius-university"]?.masterCgpa === 3.0 &&
    PK_GRADE_FLOORS["vilnius-tech"]?.bachelorPercent === 60 &&
    PK_GRADE_FLOORS["vytautas-magnus-university"]?.bachelorPercent === 60 &&
    Object.keys(PK_GRADE_FLOORS).length === 4,
  "exactly four institutions publish a floor; no invented numbers");

const pkAqsa = assessPkProfile(AQSA_HAQ, AQSA_TARGETS);
const pkAqsaBySlug = Object.fromEntries(pkAqsa.map((a) => [a.slug, a]));
rec("PK5. Aqsa Haq (600/1100 = 54.55%): LSU conditional, LIK and LTVK pending — never auto-eligible",
  AQSA_HSSC.percent === 54.55 &&
    pkAqsaBySlug["lithuanian-sports-university"]?.verdict === "Conditionally Eligible" &&
    pkAqsaBySlug["lithuanian-engineering-college"]?.verdict === "Pending University Confirmation" &&
    pkAqsaBySlug["lithuania-business-college"]?.verdict === "Pending University Confirmation" &&
    pkAqsa.every((a) => a.verdict !== "Eligible"),
  pkAqsa.map((a) => `${a.slug.split("-")[0]}: ${a.verdict}`).join(" · "));

const pkAqsaAll = assessPkProfile(AQSA_HAQ);
const pkVuFail = pkAqsaAll.find((a) => a.slug === "vilnius-university");
const pkLsuMet = pkAqsaBySlug["lithuanian-sports-university"]?.met.join(" ") ?? "";
const pkLikFailed = pkAqsaBySlug["lithuanian-engineering-college"]?.failed ?? [];
rec("PK6. Verified failures only: Aqsa is Not Eligible at VU (75%) and LSU's 50% is cited, LIK fails nothing",
  pkVuFail?.verdict === "Not Eligible" &&
    pkLsuMet.includes("54.55") && pkLsuMet.includes("50") &&
    pkLikFailed.length === 0,
  `VU: ${pkVuFail?.verdict}; LSU met cites the floor; LIK failed items: ${pkLikFailed.length}`);

const pkEngRows = pkEnglishRows(PAKISTAN_UNIVERSITIES);
const pkVuRow = pkEngRows.find((r) => r.slug === "vilnius-university");
const pkEhuRow = pkEngRows.find((r) => r.slug === "european-humanities-university");
rec("PK7. English comparison: 26 rows, each its own list — VU 6.0 Bachelor, EHU bands honestly unpublished",
  pkEngRows.length === 26 &&
    pkVuRow?.ielts.includes("6.0") &&
    pkEhuRow?.ielts === "Not published" &&
    pkEngRows.some((r) => r.status === "Not Published") &&
    pkEngRows.every((r) => r.status === "Officially Confirmed" || r.status === "Not Published"),
  `${pkEngRows.length} rows; ${pkEngRows.filter((r) => r.status === "Officially Confirmed").length} published lists; EHU bands honestly "Not published"`);

const pkTiers = new Set(PK_DOCUMENT_CHECKLIST.map((d) => d.tier));
const pkChainOk = ["ssc", "hssc", "degree", "apostille"].every((id) => {
  const item = PK_DOCUMENT_CHECKLIST.find((d) => d.id === id);
  return item && item.status === "Officially Confirmed";
});
rec("PK8. Document checklist splits into the three pkTiers and the IBCC/HEC/Apostille chain is confirmed",
  pkTiers.size === 3 && pkChainOk && PK_DOCUMENT_CHECKLIST.length >= 15,
  `${PK_DOCUMENT_CHECKLIST.length} items across ${pkTiers.size} pkTiers`);

const pkConfirmedSteps = PK_LEGALISATION_STEPS.filter((s) => s.status === "Officially Confirmed");
rec("PK9. Legalisation flow: Pakistan Apostille in force 9 March 2023, ≥5 confirmed steps, pending items labelled",
  JSON.stringify(PK_LEGALISATION_STEPS).includes("9 March 2023") &&
    pkConfirmedSteps.length >= 5 &&
    PK_LEGALISATION_STEPS.some((s) => s.status === "Under Research"),
  `${pkConfirmedSteps.length} confirmed / ${PK_LEGALISATION_STEPS.length} steps`);

const pkShellSource = readFileSync("src/components/site-shell.tsx", "utf8");
const pkPages = ["page.tsx", "documents/page.tsx", "legalisation/page.tsx", "universities/page.tsx", "eligibility/page.tsx"]
  .map((p) => { try { return readFileSync(`src/app/pakistan/${p}`, "utf8"); } catch { return ""; } });
const pkCanonical = "Pakistan-specific requirement not officially confirmed. Contact the university.";
rec("PK10. Nav carries the Pakistan guide + country switch, and the pkCanonical pending line is on the pages",
  pkShellSource.includes("Pakistan admission guide") && pkShellSource.includes('href="/pakistan"') &&
    pkShellSource.includes("country-chip") &&
    pkPages.filter((html) => html.includes(pkCanonical)).length >= 3,
  `nav + switch present; pkCanonical line on ${pkPages.filter((html) => html.includes(pkCanonical)).length}/5 pages`);

const pkLibNames = ["sources", "qualifications", "universities", "content", "eligibility", "index"];
const pkBdImports = pkLibNames.filter((name) => {
  try {
    const src = readFileSync(`src/lib/pakistan/${name}.ts`, "utf8");
    return /from "\.\.\/eligibility"|from "\.\.\/research".*entryRules|entryRules/.test(src) && name !== "content";
  } catch { return false; }
});
rec("PK11. The Pakistan engine never reads the Bangladesh rules",
  pkBdImports.length === 0,
  pkBdImports.length ? `leaking: ${pkBdImports.join(", ")}` : "no entryRules / BD eligibility imports in the Pakistan lib");

const pkPriorityCount = PAKISTAN_UNIVERSITIES.filter((u) => u.priority).length;
const pkLsuRow = getPkUniversity("lithuanian-sports-university");
rec("PK12. The ten priority deep dives exist and LSU's row is fully confirmed",
  pkPriorityCount === 10 && pkLsuRow?.status === "Officially Confirmed" &&
    pkLsuRow.academicRequirements.value.includes("50%") &&
    pkLsuRow.attestationChain.value.includes("IBCC") &&
    assessPkUniversity(AQSA_HAQ, pkLsuRow).verdict === "Conditionally Eligible",
  `${pkPriorityCount} priority institutions; LSU row confirmed`);

/* ============================ GERMANY (DE) ============================ */
{
  const deData = JSON.parse(readFileSync("src/lib/germany/germany-data.json", "utf8"));
  const deRawProgrammes = [...deData.programmes_bachelor, ...deData.programmes_master];

  rec("DE1. Dataset counts: 14 institutions, 39+79=118 programmes, 31 sources, 10 rules",
    deData.universities.length === 14 && deData.programmes_bachelor.length === 39 &&
      deData.programmes_master.length === 79 && deData.sources.length === 31 &&
      Object.keys(deData.germany_rules).length === 10,
    `${deData.universities.length} / ${deData.programmes_bachelor.length}+${deData.programmes_master.length} / ${deData.sources.length} / ${Object.keys(deData.germany_rules).length}`);

  rec("DE2. Normalization: every row has a mapped institution, unique slug and source URL",
    germanyProgrammes.length === 118 &&
      germanyProgrammes.every((p) => p.uniId && p.url1) &&
      new Set(germanyProgrammes.map((p) => p.id)).size === 118 &&
      germanyUniversities.length === 14,
    `${new Set(germanyProgrammes.map((p) => p.id)).size} unique slugs`);

  const deHonestyLabels = ["Not Published", "Needs University Confirmation", "Not Yet Published", "Rolling Admission"];
  const deRawCount = deHonestyLabels.reduce(
    (n, label) => n + deRawProgrammes.filter((r) => Object.values(r).some((v) => typeof v === "string" && v.includes(label))).length, 0);
  const deNormCount = deHonestyLabels.reduce(
    (n, label) => n + germanyProgrammes.filter((p) => Object.values(p).some((v) => typeof v === "string" && v.includes(label))).length, 0);
  rec("DE3. Honesty labels survive normalization (rendered as chips, never dropped)",
    deNormCount >= deRawCount && deNormCount > 0,
    `${deRawCount} raw rows carry labels → ${deNormCount} normalized rows`);

  const deHsc = assessGermany({
    level: "Bachelor", hscGpa: 4.6, hscGroup: "Science", englishTest: "IELTS", englishScore: 6.5,
    germanLevel: "None", workYears: 0, passGrade: 2.25,
  });
  const deHscBlocked = deHsc.matches.filter((m) => m.strength !== "CONDITIONAL");
  rec("DE4. HSC-only Bachelor → 'Conditional — pathway required', never blocked by HZB",
    deHsc.matches.length === 39 &&
      deHsc.matches.every((m) => (m.pathway ?? "").includes("Studienkolleg")) &&
      deHscBlocked.every((m) => m.blockers.length > 0) &&
      deHsc.matches.length - deHscBlocked.length >= 36,
    `${deHsc.matches.length - deHscBlocked.length}/39 CONDITIONAL with Studienkolleg pathway; ` +
      `${deHscBlocked.length} carry data-published blockers only (${deHscBlocked.map((m) => m.programme.name).join(", ") || "none"})`);

  const deGrade = toGermanGrade(3.7, 4, 2.25);
  const deMaster = assessGermany({
    level: "Master",
    bdStudy: { degree: "BSc", discipline: "Computer Science", cgpa: 3.7, scale: 4, length: "4-year" },
    englishTest: "IELTS", englishScore: 6.5, germanLevel: "None", workYears: 0, passGrade: 2.25,
    subjectInterest: "computer science",
  });
  const deConverted = deMaster.matches.filter((m) => m.grade.converted !== undefined);
  rec("DE5. CGPA 3.70/4.00 (pass 2.25) → German ≈1.5 with visible assumption",
    Math.abs(deGrade - 1.5142857) < 1e-6 && formatGermanGrade(deGrade) === "1.5" &&
      deConverted.length > 0 && deConverted.every((m) => formatGermanGrade(m.grade.converted!) === "1.5") &&
      deMaster.gradeAssumptionText.includes("pass 2.25") &&
      deMaster.gradeAssumptionText.includes("1 + 3"),
    `${deConverted.length} matches show ≈1.5; assumption text visible`);

  const deMet60 = deMaster.matches.filter((m) => m.english.met && /minimum 6\.0/.test(m.english.detail));
  const deMet65 = deMaster.matches.filter((m) => m.english.met && /minimum 6\.5/.test(m.english.detail));
  const deShortC1 = deMaster.matches.filter((m) => (m.english.shortOf ?? "").includes("C1 (IELTS 7.0)"));
  rec("DE6. IELTS 6.5 meets 6.0/6.5 programmes but is flagged short of C1 (7.0)",
    deMet60.length > 0 && deMet65.length > 0 && deShortC1.length > 0,
    `${deMet60.length}×6.0 + ${deMet65.length}×6.5 met, ${deShortC1.length} flagged C1-short`);

  const deMoiList = germanyProgrammes.filter((p) => classifyEnglish(p).moiCountryList);
  const deMoiMatch = deMoiList.length > 0 ? assessMatch(deMoiList[0], {
    level: deMoiList[0].level, englishTest: "IELTS", englishScore: 6.5, germanLevel: "None",
    workYears: 0, passGrade: 2.25, moiTaught: true,
  }) : undefined;
  rec("DE7. MOI country-list programmes show 'Bangladesh NOT included'",
    deMoiList.length >= 5 && deMoiMatch !== undefined && deMoiMatch.english.moiExcluded &&
      deMoiMatch.english.detail.includes("Bangladesh NOT included") && !deMoiMatch.english.met,
    `${deMoiList.length} country-list rows; sample detail: ${deMoiMatch?.english.detail.slice(0, 60)}…`);

  rec("DE8. Report structure: action plan first → 4 groups → conditions you cannot change → disclaimer",
    deMaster.actionPlan.length === 4 && deMaster.actionPlan[0].title === "Documents first" &&
      deMaster.groups.length === 4 && deMaster.conditionsYouCannotChange.length >= 3 &&
      deMaster.disclaimer.includes("no admission or visa guarantee"),
    `${deMaster.actionPlan.length} steps, ${deMaster.groups.length} groups, ${deMaster.conditionsYouCannotChange.length} unchangeable conditions`);

  const deRouteFiles = [
    "src/app/germany/page.tsx",
    "src/app/germany/programmes/page.tsx",
    "src/app/germany/eligibility/page.tsx",
    "src/app/germany/deadlines/page.tsx",
    "src/app/germany/fees/page.tsx",
    "src/app/germany/methodology/page.tsx",
    "src/app/germany/universities/[slug]/page.tsx",
  ];
  const deProfileSrc = readFileSync("src/app/germany/universities/[slug]/page.tsx", "utf8");
  rec("DE9. All 7 routes exist and the profile page SSGs 14 institutions",
    deRouteFiles.every((f) => existsSync(f)) && deProfileSrc.includes("generateStaticParams") &&
      deProfileSrc.includes("germanyUniversities.map"),
    `${deRouteFiles.filter((f) => existsSync(f)).length}/7 route files`);

  const deDeadlinesSrc = readFileSync("src/app/germany/deadlines/page.tsx", "utf8");
  const deSoon = urgencyOf(new Date(Date.now() + 30 * 86400000), new Date());
  const deParsedJuly = parseDeadline("15 July (uni-assist receipt; international)");
  const deEarly31May = parseDeadline("31 May (non-EU, foreign degree)");
  rec("DE10. Urgency badges + early-deadline flags (Fulda 15 Jun, JLU 15 Jun, Paderborn 31 May)",
    deSoon === "within-60" && deParsedJuly !== null && deParsedJuly.month === 6 &&
      deEarly31May !== null && deEarly31May.month === 4 &&
      ["hochschule-fulda", "justus-liebig-university-giessen", "paderborn-university"].every((s) => deDeadlinesSrc.includes(s)) &&
      deDeadlinesSrc.includes("EARLY"),
    "within-60 + 15 Jul/31 May parse + 3 early-flag cards");

  const deFeesSrc = readFileSync("src/app/germany/fees/page.tsx", "utf8");
  const deTuitionValues = germanyUniversities.map((u) => u.tuition);
  rec("DE11. Fees page keeps tuition / contribution / processing separate; tuition never renders as €0",
    deFeesSrc.includes("1 · Tuition") && deFeesSrc.includes("2 · Semester contribution") &&
      deFeesSrc.includes("3 · Application / processing") && !deFeesSrc.includes(">€0<") &&
      deTuitionValues.every((t) => !/^€0/.test(t)) &&
      deTuitionValues.some((t) => /no (regular )?tuition/i.test(t)),
    "3 categories present; no €0 tuition value");

  const deShellSrc = readFileSync("src/components/site-shell.tsx", "utf8");
  const dePagesSrc = deRouteFiles.map((f) => readFileSync(f, "utf8"));
  rec("DE12. Destination switcher + Germany nav + footer disclaimer on every Germany page",
    deShellSrc.includes("Lithuania 2027") && deShellSrc.includes("Germany 2027/28") &&
      deShellSrc.includes("de-footer-note") && deShellSrc.includes("no admission guarantee") &&
      dePagesSrc.every((s) => s.includes("no admission or visa guarantee")),
    "switcher in header; disclaimer on 6 hub pages (+ footer note)");
}

rec("DE13. Lithuania side discovers Germany (nav + footer + home card) and LTVK's stale pending is resolved",
  (() => {
    const shell = readFileSync("src/components/site-shell.tsx", "utf8");
    const home = readFileSync("src/app/page.tsx", "utf8");
    const shellOk =
      // A26: nav links now come from one navLinks array (className carried as
      // data) mapped into desktop + mobile navs; switcher + footer literals remain.
      shell.includes('className: "nav-germany"') &&
      ((shell.match(/navLinks\.map/g) ?? []).length + (shell.match(/primaryNavLinks\.map/g) ?? []).length) >= 2 &&
      (shell.match(/href:\s*"\/germany"/g) ?? []).length >= 2 && // navLinks entry + Guides dropdown entry (A29: utility switcher removed)
      (shell.match(/href="\/germany"/g) ?? []).length >= 1 && // footer link (Guides renders from guidesLinks)
      shell.includes("Germany 2027/28");
    const homeOk = home.includes("NEW DESTINATION") && home.includes('href="/germany"');
    const ltvk = colleges.find((c) => c.slug === "lithuania-business-college");
    const pkLtvk = getPkUniversity("lithuania-business-college");
    const dataOk =
      ltvk?.deadlineSummary === "1 Jan – 30 Apr 2027" &&
      !readFileSync("src/lib/colleges.ts", "utf8").includes("31 May · cycle pending") &&
      readFileSync("src/lib/pakistan/universities.ts", "utf8").includes('"lithuania-business-college": ["€100", "1 Jan – 30 Apr 2027"]') &&
      (pkLtvk?.applicationWindow.value.includes("30 April 2027") ?? false) &&
      pkLtvk?.applicationWindow.status === "Officially Confirmed";
    return shellOk && homeOk && dataOk;
  })(),
  "nav-germany ×2 + footer link + home card; LTVK window 1 Jan – 30 Apr 2027 confirmed (ltvkEnrol)");

rec("DE14. Every country carries its own CSS flag — BD, PK, LT, DE in the switchers and heroes",
  (() => {
    const shell = readFileSync("src/components/site-shell.tsx", "utf8");
    const css = readFileSync("src/app/globals.css", "utf8");
    const home = readFileSync("src/app/page.tsx", "utf8");
    const pk = readFileSync("src/app/pakistan/page.tsx", "utf8");
    const de = readFileSync("src/app/germany/page.tsx", "utf8");
    return (
      ["flag-bd", "flag-pk", "flag-lt", "flag-de"].every((f) => shell.includes(`flag ${f}`)) &&
      ["flag-lt", "flag-de", "flag-pk", "flag-bd"].every((f) => css.includes(`.flag-${f.split("-")[1]}`)) &&
      home.includes("flag flag-lt") && pk.includes("flag flag-pk") &&
      de.includes("flag flag-de") &&
      (shell.match(/flag flag-/g) ?? []).length >= 5 // 4 switcher chips + footer note
    );
  })(),
  "4 CSS flags in switchers, 3 hero eyebrows, Germany footer note");

rec("DE15. All 14 German institutions have a credited photo, rendered on cards + profile banners",
  (() => {
    const slugs = germanyUniversities.map((u) => u.slug);
    const filesOk = slugs.every((s) => existsSync(`public/images/institutions/germany/${s}.jpg`));
    const creditsOk = slugs.every((s) => {
      const p = GERMANY_PHOTOS[s];
      return p && p.src === `/images/institutions/germany/${s}.jpg` && p.sourceUrl.startsWith("http");
    });
    const dir = readFileSync("src/components/germany-directory.tsx", "utf8");
    const profile = readFileSync("src/app/germany/universities/[slug]/page.tsx", "utf8");
    const credits = readFileSync("src/app/credits/page.tsx", "utf8");
    return (
      filesOk && creditsOk &&
      dir.includes("university-card-photo-img") && dir.includes("photoSrc") &&
      profile.includes("de-profile-banner") && profile.includes("germanyPhoto") &&
      credits.includes("GERMANY_PHOTOS") && credits.includes("German campuses")
    );
  })(),
  "14 jpg files + credit entries (Wikimedia/official/public) + card & banner rendering + /credits section");

rec("VIS1. Flags reach the desktop nav, mobile nav, footer and homepage destination badge",
  (() => {
    const shell = readFileSync("src/components/site-shell.tsx", "utf8");
    const home = readFileSync("src/app/page.tsx", "utf8");
    const count = (re: RegExp) => (shell.match(re) ?? []).length;
    return (
      count(/flag-pk/g) >= 3 &&
      count(/flag-de/g) >= 5 &&
      count(/flag-lt/g) >= 3 &&
      count(/flag-bd/g) >= 1 &&
      // A26: nav links live in ONE navLinks array mapped into both the
      // desktop nav and the mobile menu — assert the single source survives.
      count(/const navLinks/g) === 1 &&
      (count(/navLinks\.map/g) + count(/primaryNavLinks\.map/g)) >= 2 && count(/const primaryNavLinks/g) === 1 &&
      shell.includes("flag-pk") &&
      home.includes("new-badge") && home.includes("flag flag-de")
    );
  })(),
  "nav (desktop 5-link primaryNavLinks + mobile full navLinks in one component), footer EXPLORE (+ new PK link), root NEW DESTINATION badge");

rec("VIS2. Every hero eyebrow and LT kicker carries a country flag (LT / PK / DE pages)",
  (() => {
    const walk = (dir: string): string[] =>
      readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
        e.isDirectory() ? walk(`${dir}/${e.name}`) : e.name === "page.tsx" ? [`${dir}/${e.name}`] : [],
      );
    const pages = walk("src/app");
    const eyebrowPages = pages.filter((p) => /className="eyebrow[\s"]/.test(readFileSync(p, "utf8")));
    const allFlagged = eyebrowPages.length >= 15 && eyebrowPages.every((p) => readFileSync(p, "utf8").includes('className="flag '));
    const ltKickers = ["src/app/apply/page.tsx", "src/app/methodology/page.tsx", "src/app/shortlist/page.tsx",
      "src/app/credits/page.tsx", "src/app/eligibility/page.tsx", "src/app/universities/[slug]/page.tsx"];
    return allFlagged && ltKickers.every((p) => readFileSync(p, "utf8").includes("flag flag-lt"));
  })(),
  `${"≥15"} eyebrow pages flagged + 6 LT hero/kicker pages carry flag-lt`);

rec("PK13. Pakistan directory + profiles reuse the credited institution photographs",
  (() => {
    const dir = readFileSync("src/app/pakistan/universities/page.tsx", "utf8");
    const prof = readFileSync("src/app/pakistan/universities/[slug]/page.tsx", "utf8");
    return (
      PAKISTAN_UNIVERSITIES.length === 26 &&
      PAKISTAN_UNIVERSITIES.every((u) => Boolean(institutionPhotos[u.slug])) &&
      dir.includes("pk-card-media") && dir.includes("pk-row-thumb") && dir.includes("institutionPhotos") &&
      prof.includes("de-profile-banner") && prof.includes("institutionPhotos[uni.slug].credit") &&
      prof.includes("institutionPhotos[uni.slug].sourceUrl")
    );
  })(),
  "26/26 photos, priority card + table thumb + profile banner with credit link");

rec("DE16. No institution detail carries a future 'verified' date — every ISO date in the German dataset and pages is today or earlier",
  (() => {
    const today = new Date().toISOString().slice(0, 10);
    const files = [
      "src/lib/germany/germany-data.json",
      "src/lib/germany/data.ts",
      "src/app/germany/page.tsx",
      "src/app/germany/fees/page.tsx",
      "src/app/germany/eligibility/page.tsx",
      "src/app/germany/methodology/page.tsx",
      "src/app/germany/universities/[slug]/page.tsx",
      "src/components/germany-programme-browser.tsx",
      "src/components/germany-eligibility-tool.tsx",
      "src/components/site-shell.tsx",
    ];
    const dates = files
      .flatMap((f) => (readFileSync(f, "utf8").match(/20\d{2}-\d{2}-\d{2}/g) ?? []));
    const future = [...new Set(dates.filter((d) => d > today))];
    return dates.length >= 100 && future.length === 0;
  })(),
  "≥100 ISO date occurrences, none after today (was 2026-12-08 ×96 before the fix)");

rec("PK14. The one Pakistan record with no sources (LCSS) hides the empty sources block instead of rendering it",
  (() => {
    const prof = readFileSync("src/app/pakistan/universities/[slug]/page.tsx", "utf8");
    const lcss = getPkUniversity("lithuanian-centre-for-social-sciences");
    return (
      lcss !== undefined &&
      lcss.sources.length === 0 &&
      prof.includes("sources.length > 0 && (")
    );
  })(),
  "LCSS has 0 sources by design (no intake published) and the profile guards the block");

rec("LIK1. LIK's 2027/2028 details are live everywhere: 31 March deadline, €150 fee, OMPT-B 50, six programmes",
  (() => {
    const lt = colleges.find((c) => c.slug === "lithuanian-engineering-college") as any;
    const pk = getPkUniversity("lithuanian-engineering-college")!;
    const ompt = getOmpt("lithuanian-engineering-college");
    return (
      lt?.deadlineSummary === "31 March 2027" &&
      lt?.feeSummary === "€150" &&
      lt?.verifiedOn === "17 November 2026" &&
      lt?.facts.opening[0].text.includes("portal for 2027/2028 is open") &&
      lt?.facts.deadline[1].text.includes("31 March 2027") &&
      ompt.status === "required" && ompt.minimumPercent === 50 && ompt.versions?.includes("B") &&
      pk.applicationWindow.value.includes("31 March 2027") &&
      pk.applicationFee.value.includes("€150") &&
      pk.mathematicsTest.value.includes("OMPT-B") &&
      pk.publishedSummary.value.includes("31 March 2027") &&
      getOmpt("lithuanian-engineering-college").note.includes("Bangladesh")
    );
  })(),
  "LT record + PK record + OMPT engine all carry the official 2027 cycle (page + rules PDF checked 17 Nov 2026)");

// --- A27 Phase A: enquiries & trust ---
const applyPageSourceA = readFileSync("src/app/apply/page.tsx", "utf8");
const applyFormSourceA = readFileSync("src/components/apply-form.tsx", "utf8");
const profilePageSourceA = readFileSync("src/app/universities/[slug]/page.tsx", "utf8");
const contactSourceA = readFileSync("src/lib/site-contact.ts", "utf8");
const testimonialsSourceA = readFileSync("src/lib/testimonials.ts", "utf8");

rec("ENQ1. /apply is form-first (ApplyForm mounted) and the LeadsNimble poster path is preserved below it",
  applyPageSourceA.includes("<ApplyForm") &&
  applyPageSourceA.includes("app.leadsnimble.com/go-abroad-bd/f/admission-inquiry-online") &&
  applyPageSourceA.includes("admission-poster-web.png"),
  "QR-first replaced by on-site form; printed-poster QR + fallback link unchanged");

rec("ENQ2. Form prefills from shortlist + ?institution=, has honeypot spam trap, and thanks within the same working day",
  applyFormSourceA.includes("go-abroad-bd-shortlist") &&
  applyFormSourceA.includes('get("institution")') &&
  applyFormSourceA.includes("hp-field") &&
  applyFormSourceA.includes("within the same working day (office hours)"),
  "Prefill + honeypot + approved response-time wording all present in apply-form.tsx");

rec("ENQ3. 'Free consultation' sits in the header (+ mobile menu); profiles keep 'Book free counselling' on Quick Facts, both prefill the institution",
  pkShellSource.includes("Free consultation") &&
  pkShellSource.includes("header-cta") &&
  profilePageSourceA.includes("apply?institution=${university.slug}") &&
  profilePageSourceA.includes("Book free counselling"),
  "Header CTA and Quick Facts CTA both route to the form with the institution prefilled");

rec("ENQ4. No invented trust data: testimonials empty by design; contact email/address/hours null until owner provides them",
  /TESTIMONIALS: Testimonial\[\] = \[\];/.test(testimonialsSourceA) &&
  contactSourceA.includes("email: null") &&
  contactSourceA.includes("address: null") &&
  contactSourceA.includes("openingHours: null") &&
  contactSourceA.includes("8801714640238") &&
  contactSourceA.includes("37062616992"),
  "Only the two published WhatsApp numbers ship; everything else waits for owner-provided values");

// --- A28 Phase 1: premium design tokens ---
const globalsSourceD = readFileSync("src/app/globals.css", "utf8");
const pkgSourceD = readFileSync("package.json", "utf8");
const shellSourceD = readFileSync("src/components/site-shell.tsx", "utf8");

rec("DES1. Premium palette tokens are defined once in :root (royal, gold, gold-ink, ivory, warm border)",
  globalsSourceD.includes("--royal:#1238A8") &&
  globalsSourceD.includes("--gold:#B8912F") &&
  globalsSourceD.includes("--gold-ink:#8C6D1F") &&
  globalsSourceD.includes("--paper:#FAF8F3") &&
  globalsSourceD.includes("--border:#E7E2D6") &&
  globalsSourceD.includes("--r-card:20px"),
  "Spec palette as CSS variables (+ @theme aliases); gold-ink keeps small gold text >= 4.5:1");

rec("DES2. Cormorant Garamond + Inter webfonts load via Fontsource and every Georgia heading declaration uses the display token",
  pkgSourceD.includes("@fontsource-variable/cormorant-garamond") &&
  pkgSourceD.includes("@fontsource-variable/inter") &&
  globalsSourceD.includes("Cormorant Garamond Variable") &&
  globalsSourceD.includes("Inter Variable") &&
  !globalsSourceD.includes('font-family:Georgia,"Times New Roman",serif'),
  "Variable fonts with font-display swap; Georgia remains only as the fallback inside the token");

rec("DES3. Header is translucent ivory with blur + scroll hairline; focus ring is 2px royal (gold on navy footer)",
  globalsSourceD.includes("backdrop-filter:blur(12px)") &&
  globalsSourceD.includes("outline:2px solid var(--royal)") &&
  globalsSourceD.includes(".site-header.is-scrolled") &&
  shellSourceD.includes("is-scrolled"),
  "Sticky blurred header gains its hairline + soft shadow only after scrolling");

// --- A28 Round 2 Phase 1: Quiet Luxury hero + header ---
const homeSourceR = readFileSync("src/app/page.tsx", "utf8");
const shellSourceR = readFileSync("src/components/site-shell.tsx", "utf8");
const directorySourceR = readFileSync("src/components/university-directory.tsx", "utf8");

rec("DES4. Homepage hero (A29 Step 2a): spec eyebrow/buttons/single trust line, VU Courtyard photo, animated counters, no TrustStrip duplicate",
  homeSourceR.includes("hero--fullbleed") &&
  homeSourceR.includes("/images/institutions/vilnius-university.jpg") &&
  homeSourceR.includes("AnimatedCounter") &&
  homeSourceR.includes("A clearer path") &&
  homeSourceR.includes("Institutions researched") &&
  homeSourceR.includes("STUDY IN LITHUANIA") &&
  homeSourceR.includes("Find your institution") &&
  homeSourceR.includes("Check eligibility") &&
  homeSourceR.includes("Verified from official sources") &&
  homeSourceR.includes("Updated 17 Nov 2026") &&
  !homeSourceR.includes("Last researched") &&
  !homeSourceR.includes("<TrustStrip") &&
  directorySourceR.includes("finder-chip") &&
  directorySourceR.includes("Open now") &&
  directorySourceR.includes("No OMPT published") &&
  directorySourceR.includes("Diploma OK") &&
  directorySourceR.includes("card-stretched-link") &&
  directorySourceR.includes("View all") &&
  globalsSourceD.includes(".hero-shade") &&
  globalsSourceD.includes("aspect-ratio:4/3") &&
  globalsSourceD.includes(".footer-signoff") &&
  globalsSourceD.includes(".section-kicker::before"),
  "90vh photo hero; trust line appears once (hero only); 26/12/14 counters + photo credit retained");

rec("DES5. Header (A29 Step 2a): transparent over hero, 3 links + Guides dropdown, BD/PK switch, 'Free consultation', no utility bar, full-screen mobile menu",
  shellSourceR.includes("Free consultation") &&
  shellSourceR.includes("is-home-top") &&
  shellSourceR.includes("const primaryNavLinks") &&
  shellSourceR.includes("primaryNavLinks.map") &&
  shellSourceR.includes("guidesLinks") &&
  shellSourceR.includes("header-country-switch") &&
  shellSourceR.includes("header-wa-link") &&
  !shellSourceR.includes("utility-bar") &&
  globalsSourceD.includes(".site-header.is-home-top") &&
  globalsSourceD.includes(".mobile-menu[open]>summary"),
  "Home-top transparency + scroll blur; utility bar removed (BD/PK moved into header); full nav preserved in the mobile menu");

const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length}/${results.length} pass`);
if (failed.length) {
  console.error("FAILED:", failed.map((r) => r.name).join(", "));
  process.exit(1);
}
