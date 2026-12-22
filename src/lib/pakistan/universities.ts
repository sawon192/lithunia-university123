import { getEnglishAlternatives, getStandardScores } from "../english-alternatives";
import type { PkField, PkUniversityRequirements, PkVerificationStatus } from "./types";

/**
 * Pakistan requirements database — all 27 institutions, sixteen requirement
 * fields each. Deep-dive records (priority) quote the university's own
 * Pakistan row; everything else states only what has actually been verified
 * and labels the rest "Under Research" or "Not Published".
 *
 * Bangladesh data is never copied in: where an institution publishes only
 * nationality-neutral rules (fee, window, English list), those are recorded
 * as general international facts, not as a Bangladesh requirement.
 */

const C = "Officially Confirmed" as const;
const CR = "University Confirmation Required" as const;
const NP = "Not Published" as const;
const UR = "Under Research" as const;

const f = (value: string, status: PkVerificationStatus, source?: string): PkField =>
  source ? { value, status, source } : { value, status };

/* Published application cycle — nationality-neutral facts for all 27. */
const CYCLE: Record<string, [fee: string, deadline: string]> = {
  "vilnius-university": ["€100", "1 May 2027"],
  "vilnius-tech": ["€100 + €200", "2027 date pending"],
  "klaipeda-university": ["€180", "15 May · year label pending"],
  "lithuanian-sports-university": ["€200", "1 May 2027"],
  "ism-university": ["€100", "31 May 2027"],
  "vytautas-magnus-university": ["€150", "1 May 2027"],
  "lcc-international-university": ["BA: pending", "Not confirmed"],
  "vilnius-academy-of-arts": ["€100", "Not confirmed"],
  "kaunas-university-of-technology": ["€100", "31 May 2027"],
  "mykolas-romeris-university": ["€100 + €50", "1 June 2027"],
  "kazimieras-simonavicius-university": ["€250", "1 March 2027"],
  "european-humanities-university": ["No application fee published", "23 August 2027"],
  "kauno-kolegija": ["€120", "1 May 2027"],
  "lithuania-business-college": ["€100", "1 Jan – 30 Apr 2027"],
  "utenos-kolegija": ["€100", "Window closed for 2027 spring"],
  "smk-college": ["€200 non-EU", "1 July · recurring"],
  "vilnius-business-college": ["€200", "1 June · 2027 cycle pending"],
  "vilnius-college-of-design": ["€120", "Feb & Sep 2027 intakes"],
  "vilniaus-kolegija": ["€100", "31 March · cycle pending"],
  "klaipeda-state-college": ["€120", "Opens Dec 2026 / Jan 2027"],
  "panevezys-college": ["€100", "1 July · cycle pending"],
  "alytus-college": ["Via KK €120", "Via KK · 1 May 2027"],
  "siauliai-state-college": ["Amount to confirm", "Spring round opens Oct 2026"],
  "lithuanian-engineering-college": ["€150", "31 March 2027"],
  "st-ignatius-of-loyola-college": ["€100", "20 May · cycle pending"],
  "kolpingo-kolegija": ["€100", "Not confirmed"],
  "lithuanian-centre-for-social-sciences": ["Not applicable", "Not applicable"],
};

function windowOf(slug: string): PkField {
  const d = CYCLE[slug]?.[1] ?? "Not confirmed";
  const settled = /^\d/.test(d) && !/pending/i.test(d);
  // No source key attached: the cycle facts come from each institution's own
  // pages, and a single shared link would misattribute them.
  return f(
    `Published international admissions window: ${d}. No separate Pakistan window exists — Pakistani applicants follow the university's general non-EU cycle.`,
    settled ? C : UR,
  );
}

function feeOf(slug: string): PkField {
  const fee = CYCLE[slug]?.[0] ?? "Not confirmed";
  const settled = /€/.test(fee) && !/pending|confirm/i.test(fee);
  return f(
    `Application fee: ${fee}${settled ? " (published for all international applicants)." : "."}`,
    settled ? C : UR,
  );
}

function englishOf(slug: string): PkField {
  const s = getStandardScores(slug);
  const a = getEnglishAlternatives(slug);
  const parts = [`IELTS ${s.ielts}`, `PTE ${s.pte}`, `TOEFL ${s.toefl}`];
  if (a.alternativeEnglishCertificates.length > 0) {
    parts.push(`also accepted: ${a.alternativeEnglishCertificates.join(", ")}`);
  }
  const anyPublished =
    ![s.ielts, s.pte, s.toefl].every((v) => v.startsWith("Not published")) ||
    a.alternativeEnglishCertificates.length > 0;
  return f(
    `As published by this university for international applicants — ${parts.join(" · ")}. Acceptance here never implies acceptance at another university.`,
    anyPublished ? C : NP,
  );
}

const DEFAULTS = {
  academic: f(
    "No Pakistan-specific academic minimum has been verified for this institution yet. Its general international entry rules apply — confirm the exact percentage or CGPA floor with admissions before applying.",
    UR,
  ),
  subject: f(
    "No Pakistan-specific subject or stream rule has been verified yet; published programme-level requirements apply to every applicant.",
    UR,
  ),
  secondary: f(
    "No Pakistan document row has been verified for this institution yet. SKVC's published Pakistan requirements (SSC certificate and statement of marks attested by IBCC; HSSC certificate and statement of marks attested by IBCC and MoFA) govern recognition of the qualification — confirm this university's own upload list with admissions.",
    UR,
    "skvcPk",
  ),
  higher: f(
    "No Pakistan higher-education document row has been verified for this institution yet. Degrees from Pakistan need HEC attestation and the MoFA Apostille for SKVC recognition — confirm the university's upload requirements.",
    UR,
    "skvcPk",
  ),
  attestation: f(
    "This institution has not published its own Pakistan attestation chain. The chain shared by every published Pakistan row — IBCC, then the MoFA Apostille for school documents; HEC, then the MoFA Apostille for degrees — governs recognition; confirm what the university itself asks to see.",
    CR,
    "skvcPk",
  ),
  legalisation: f(
    "Pakistan has been a party to the Apostille Convention since 9 March 2023 and MOFA Islamabad issues Apostilles, so Pakistan-issued documents are apostilled for use in Lithuania — no Lithuanian objection is recorded on the HCCH status table. Consular legalisation is not the route for Lithuania.",
    C,
    "hcchPakistan",
  ),
  maths: f(
    "No Pakistan-specific mathematics test requirement has been verified for this institution. Check its OMPT and entrance-exam pages before applying.",
    UR,
  ),
  interview: f(
    "No Pakistan-specific interview or assessment rule has been verified for this institution.",
    UR,
  ),
  tuition: f(
    "Tuition is published per programme; no Pakistan-specific tuition exists. Read the current figure from the university's programme fee table.",
    UR,
  ),
  recognition: f(
    "Foreign qualification recognition runs through SKVC (epe.skvc.lt) using its published Pakistan requirements — required before a Lithuanian institution finalises admission.",
    C,
    "skvcPk",
  ),
  translation: f(
    "Documents not in English or Lithuanian need an official translation bound to a certified true copy — the standard rule wherever a university publishes it; confirm the format this institution accepts.",
    CR,
  ),
  additional: f(
    "No Pakistan-specific additional conditions have been verified for this institution yet. Passport validity, study-gap limits and work-experience rules differ by university — check each published rule.",
    UR,
  ),
  summary: f(
    "Pakistan requirements are under research at this institution; only general international rules are confirmed so far.",
    UR,
  ),
};

type Overrides = Partial<Omit<PkUniversityRequirements, "slug" | "name" | "shortName" | "institutionType" | "priority">> & {
  status?: PkVerificationStatus;
  sources?: string[];
  notes?: string[];
};

function rec(
  slug: string,
  name: string,
  shortName: string,
  institutionType: "University" | "College",
  priority: boolean,
  o: Overrides = {},
): PkUniversityRequirements {
  return {
    slug,
    name,
    shortName,
    institutionType,
    priority,
    status: o.status ?? UR,
    academicRequirements: o.academicRequirements ?? DEFAULTS.academic,
    subjectRequirements: o.subjectRequirements ?? DEFAULTS.subject,
    secondaryDocuments: o.secondaryDocuments ?? DEFAULTS.secondary,
    higherEducationDocuments: o.higherEducationDocuments ?? DEFAULTS.higher,
    attestationChain: o.attestationChain ?? DEFAULTS.attestation,
    legalisation: o.legalisation ?? DEFAULTS.legalisation,
    englishRequirements: o.englishRequirements ?? englishOf(slug),
    mathematicsTest: o.mathematicsTest ?? DEFAULTS.maths,
    interviewOrAssessment: o.interviewOrAssessment ?? DEFAULTS.interview,
    applicationWindow: o.applicationWindow ?? windowOf(slug),
    applicationFee: o.applicationFee ?? feeOf(slug),
    tuition: o.tuition ?? DEFAULTS.tuition,
    recognitionPath: o.recognitionPath ?? DEFAULTS.recognition,
    translation: o.translation ?? DEFAULTS.translation,
    additionalConditions: o.additionalConditions ?? DEFAULTS.additional,
    publishedSummary: o.publishedSummary ?? DEFAULTS.summary,
    sources: o.sources ?? ["skvcPk", "hcchPakistan"],
    notes: o.notes ?? [],
  };
}

/* ── Priority institutions (deep-dive ten) ───────────────────────────── */

const PRIORITY: PkUniversityRequirements[] = [
  rec("lithuanian-sports-university", "Lithuanian Sports University", "LSU", "University", true, {
    status: C,
    academicRequirements: f(
      "Bachelor: HSSC result at least 50% of the maximum (Pakistan row). Both levels: final average at least 6.50 on the Lithuanian 10-point scale, converted from the transcript only — lowest passing mark counts as 4, maximum as 10.",
      C,
      "lsuPk",
    ),
    subjectRequirements: f(
      "A Commerce-stream HSSC restricts the applicant to field-related programmes. DAE diploma holders submit the diploma plus examination results and relatedness is assessed. No other stream restriction is published for Pakistan.",
      C,
      "lsuPk",
    ),
    secondaryDocuments: f(
      "Bachelor: SSC + Statement of Marks; HSSC (Intermediate Examination Certificate) + Statement of Marks.",
      C,
      "lsuPk",
    ),
    higherEducationDocuments: f(
      "Master: four-year Bachelor's certificate + full transcript. Under the former two-plus-two system, submit both pairs of documents.",
      C,
      "lsuPk",
    ),
    attestationChain: f(
      "School documents: attested by IBCC and an Apostille issued by MoFA Pakistan. Degree documents: attested by HEC and an Apostille issued by MoFA Pakistan.",
      C,
      "lsuPk",
    ),
    englishRequirements: f(
      "IELTS Academic 6.0 · TOEFL iBT 72 (or 4.0 on the 1–6 scale) · PTE Academic 50 · Cambridge 160+ · LanguageCert B2 · Duolingo 100 — as published on LSU's country page. An older LSU FAQ quotes different figures (IELTS 5.5, Duolingo 90) — see the note below; confirm the current list with admissions.",
      C,
      "lsuGeneral",
    ),
    mathematicsTest: f(
      "No Pakistan-specific mathematics test is published. Confirm with admissions whether LSU's own knowledge and ability assessment applies to Pakistani applicants.",
      CR,
      "lsuPk",
    ),
    interviewOrAssessment: f("No interview is published in LSU's Pakistan requirements.", NP, "lsuPk"),
    tuition: f("Tuition is published per programme on LSU's site; not recorded in this section.", UR),
    translation: f(
      "Documents not in English or Lithuanian require an official translation bound to a certified true copy — standard LSU rule; confirm the format LSU accepts for Pakistani documents.",
      CR,
      "lsuGeneral",
    ),
    additionalConditions: f(
      "Passport valid for at least two years (LSU general rule). The €200 application fee applies to non-EU applicants.",
      C,
      "lsuGeneral",
    ),
    publishedSummary: f(
      "LSU publishes a Pakistan grade floor — HSSC at least 50% — plus the IBCC→Apostille and HEC→Apostille document chains and a four-year Bachelor's rule for Master's applicants. English sits at IELTS 6.0 / Duolingo 100 on the country page.",
      C,
      "lsuPk",
    ),
    sources: ["lsuPk", "lsuGeneral", "lsuFaq", "skvcPk", "hcchPakistan", "mofaPk"],
    notes: [
      "Conflict flagged: LSU's FAQ page quotes a 65% minimum in each previous qualifying degree and IELTS 5.5 / TOEFL 72 / Duolingo 90, while the country page and general requirements page (both read 17 November 2026) publish HSSC ≥50%, IELTS 6.0 and Duolingo 100. The country page is used here; confirm the current figures with LSU admissions.",
    ],
  }),
  rec("lithuanian-engineering-college", "Lietuvos inžinerijos kolegija (LIK)", "LIK", "College", true, {
    status: NP,
    academicRequirements: f(
      "LIK publishes no percentage minimum: it asks for an official legalised copy of the higher secondary education certificate or its equivalent plus the transcript of marks. The exact floor for Pakistani HSSC marks is not published — confirm with admission@lik.tech.",
      NP,
      "likApply",
    ),
    subjectRequirements: f(
      "No stream restriction is published. The six professional Bachelor's programmes listed for 2027/2028 are Automotive, Electronic, Sustainable Construction, Aircraft Systems Engineering, Land Use Planning and Real Estate Surveying, and Forestry — programme subject requirements apply.",
      C,
      "likApply",
    ),
    secondaryDocuments: f(
      "Official legalised copy of the higher secondary education certificate or its equivalent + transcript of marks; proof of English proficiency.",
      C,
      "likApply",
    ),
    higherEducationDocuments: f("Not applicable — LIK admits to professional Bachelor's programmes only.", NP, "likApply"),
    attestationChain: f(
      "The certificate must be an official legalised copy. Whether the IBCC→MoFA chain is required in addition to legalisation is not stated for Pakistan — confirm with admission@lik.tech.",
      CR,
      "likApply",
    ),
    englishRequirements: f(
      "CEFR B2 proof of English proficiency: IELTS Academic 6.0 or TOEFL iBT Test Centre Edition 72 (previous scale) / 4.0 (new scale); TOEFL Home Edition is not accepted. Earlier 2026 statements also named PTE/CAE/EnglishScore — those no longer appear on the current page, so confirm anything beyond IELTS/TOEFL with admissions. An interview in English is part of the process. Acceptance here never implies acceptance at another university.",
      C,
      "likApply",
    ),
    mathematicsTest: f(
      "OMPT-B mathematics entrance examination is required for applicants from Pakistan (with Bangladesh and Nepal): minimum 50%, result no more than two years old, at most two attempts per year, verifiable by 31 March 2027. The score replaces the mathematics grade in the competitive score (CS = 0.5M + 0.3F + 0.2A).",
      C,
      "likApply",
    ),
    interviewOrAssessment: f(
      "An interview in English assesses language, clarity and motivation; held at scheduled times by the admissions team.",
      C,
      "likApply",
    ),
    applicationWindow: f(
      "One intake per year (September). Admission deadline 31 March 2027; studies start 1 October 2027; the 2027/2028 portal is open now at apply.lik.tech. No spring intake.",
      C,
      "likApply",
    ),
    applicationFee: f(
      "€150 application fee by bank transfer (SEB IBAN LT54 7044 0600 0301 1752, reference ID_number_Name_Surname_Application-fee 2027); all bank charges borne by the payer.",
      C,
      "likApply",
    ),
    tuition: f("€4,000 per year for all undergraduate programmes (2027/2028), paid in advance after the offer letter.", C, "likApply"),
    additionalConditions: f(
      "Offer within 15 working days; 15 working days to accept and pay one year of tuition. CV, professional experience, references and extra qualifications are optional but considered. TRP refusal refund: bank fees of 20% of annual tuition are retained.",
      C,
      "likApply",
    ),
    publishedSummary: f(
      "LIK publishes its full process — legalised HSSC, €150 fee, OMPT-B ≥50% for Pakistani applicants, English interview, 31 March 2027 deadline, €4,000 tuition — but no Pakistan-specific grade floor: the general 7.5 average is stated only 'depending on the grading system of the applicant's country'.",
      NP,
      "likApply",
    ),
    sources: ["likApply", "skvcPk", "hcchPakistan", "mofaPk"],
    notes: ["Since the 2027 admission rules, LIK requires an OMPT-B result (50%) from Pakistani applicants — the earlier university-designed maths exam no longer applies."],
  }),
  rec("lithuania-business-college", "Lithuania Business College (LTVK / LBC)", "LTVK", "College", true, {
    status: NP,
    academicRequirements: f(
      "LTVK's enrolment rules publish no grade minimum for any nationality. The exact floor for Pakistani HSSC marks is not published — confirm with international@ltvk.lt.",
      NP,
      "ltvkRules",
    ),
    secondaryDocuments: f(
      "Secondary education diploma with legalisation, as required for recognition — confirm the exact document list with the international office.",
      CR,
      "ltvkRules",
    ),
    higherEducationDocuments: f("Not applicable — LTVK admits to professional Bachelor's programmes only.", NP, "ltvkRules"),
    englishRequirements: f(
      "As published for international applicants — the accepted list includes British Council EnglishScore (400). Acceptance here never implies acceptance at another university.",
      C,
      "ltvkEnrolment",
    ),
    applicationWindow: f(
      "Application period 1 January 2027 – 30 April 2027; studies begin 1 September 2027 (Enrolment 2027).",
      C,
      "ltvkEnrolment",
    ),
    publishedSummary: f(
      "LTVK publishes its 2027 window (1 Jan – 30 Apr 2027) and English list, but no grade minimum for Pakistan — the academic minimum is not published.",
      NP,
      "ltvkRules",
    ),
    sources: ["ltvkEnrolment", "ltvkRules", "skvcPk", "hcchPakistan"],
  }),
  rec("vilnius-business-college", "Vilnius Business College", "VBC", "College", true, {
    status: NP,
    academicRequirements: f(
      "No percentage minimum appears on VBC's published application steps for Pakistan. Confirm the exact floor with VBC admissions before applying.",
      NP,
      "vbcApply",
    ),
    secondaryDocuments: f(
      "Secondary education documents per VBC's application steps; no Pakistan-specific document row is published — confirm the upload list with admissions.",
      CR,
      "vbcApply",
    ),
    higherEducationDocuments: f("Not applicable — VBC admits to professional Bachelor's programmes only.", NP, "vbcApply"),
    englishRequirements: f(
      "As published for international applicants — IELTS 5.5–6.5 Academic (B2) · PTE General Level 3 (B2, no numeric score published) · TOEFL 60 iBT · also accepted: see the university's alternative-certificate list. Acceptance here never implies acceptance at another university.",
      C,
      "vbcApply",
    ),
    publishedSummary: f(
      "VBC publishes general application steps and an English list but no Pakistan document or grade row — both the academic floor and the Pakistan document list are unpublished.",
      NP,
      "vbcApply",
    ),
    sources: ["vbcApply", "skvcPk", "hcchPakistan"],
  }),
  rec("kazimieras-simonavicius-university", "Kazimieras Simonavičius University", "KSU", "University", true, {
    status: NP,
    academicRequirements: f(
      "KSU's application instructions publish no minimum percentage or CGPA for any nationality. The exact floor for Pakistani marks is not published — confirm with KSU admissions.",
      NP,
      "ksuApply",
    ),
    secondaryDocuments: f(
      "Secondary education documents per the application portal; no Pakistan-specific row is published — confirm the attestation chain with admissions.",
      CR,
      "ksuApply",
    ),
    englishRequirements: englishOf("kazimieras-simonavicius-university"),
    publishedSummary: f(
      "KSU publishes a €250 fee and 1 March 2027 deadline for all international applicants, but no Pakistan document row and no grade minimum — the academic minimum is not published.",
      NP,
      "ksuApply",
    ),
    sources: ["ksuApply", "skvcPk", "hcchPakistan"],
  }),
  rec("kauno-kolegija", "Kauno kolegija", "KK", "College", true, {
    status: NP,
    academicRequirements: f(
      "Kauno kolegija's Pakistan row lists documents only — no percentage minimum is published for Pakistan. Confirm the floor with KK admissions.",
      NP,
      "kkCountry",
    ),
    subjectRequirements: f(
      "No stream restriction appears in the Pakistan row; programme-level requirements apply as published for every applicant.",
      NP,
      "kkCountry",
    ),
    secondaryDocuments: f(
      "Secondary School Examination Certificate Statement of Marks attested by IBCC; Higher Secondary School Examination Certificate attested by IBCC and the Ministry of Foreign Affairs (original); HSSC Statement of Marks attested by IBCC and MoFA (original); Secondary School Examination Certificate attested by IBCC.",
      C,
      "kkCountry",
    ),
    higherEducationDocuments: f("Not applicable — KK admits on secondary education only.", NP, "kkCountry"),
    attestationChain: f(
      "SSC documents: attested by IBCC. HSSC documents: attested by IBCC and the Ministry of Foreign Affairs (original).",
      C,
      "kkCountry",
    ),
    englishRequirements: englishOf("kauno-kolegija"),
    publishedSummary: f(
      "KK publishes a full Pakistan document row (IBCC for SSC, IBCC+MoFA for HSSC, originals) and the 1 May 2027 window, but no grade minimum — the academic floor is not published for Pakistan.",
      NP,
      "kkCountry",
    ),
    sources: ["kkCountry", "skvcPk", "hcchPakistan", "mofaPk"],
    notes: ["2027 tuition for KK programmes is published in KK's fee table (€2,900–4,800 per year by programme), verified in the November 2026 research round."],
  }),
  rec("vilnius-university", "Vilnius University", "VU", "University", true, {
    status: C,
    academicRequirements: f(
      "Bachelor: at least 75% total marks in the qualifying examination. Master: final CGPA 3.00 or 75% of overall study results.",
      C,
      "vuCountry",
    ),
    subjectRequirements: f(
      "No stream restriction is published for Pakistan; programme-level subject requirements apply as published for each programme.",
      NP,
      "vuCountry",
    ),
    secondaryDocuments: f(
      "Documents proving completion of secondary education with at least 75% total marks, all education documents attested by IBCC and the Ministry of Foreign Affairs.",
      C,
      "vuCountry",
    ),
    higherEducationDocuments: f(
      "Master: Bachelor diploma + transcript; final CGPA 3.00 (or 75%). All education documents issued in Pakistan must be attested by the Higher Education Commission (HEC) and the Ministry of Foreign Affairs (MoFA).",
      C,
      "vuCountry",
    ),
    attestationChain: f(
      "School documents: IBCC + MoFA. Degree documents: HEC + MoFA. Certified copies may be certified by the issuing institution, a notary, or an Apostille.",
      C,
      "vuCountry",
    ),
    englishRequirements: f(
      "VU accepts only methods from its approved list (language-skills page) — IELTS 6.0 Bachelor / 6.5 Master · PTE 52 Bachelor / 59 Master · other named methods without published bands; scores for the remaining tests are under research. Acceptance here never implies acceptance at another university.",
      CR,
      "vuLanguage",
    ),
    mathematicsTest: f(
      "OMPT is required for applicants from Pakistan (with Bangladesh and Nepal) on the programmes VU lists: OMPT-A/C/E at 55%, OMPT-D or G at 60%, up to OMPT-D/E at 70%. Results are due by 1 May 2027. VU's list is not exhaustive — check the individual programme page.",
      C,
      "vuCountry",
    ),
    interviewOrAssessment: f("No interview is published as part of VU's Pakistan requirements.", NP, "vuCountry"),
    additionalConditions: f(
      "Pakistani citizens cannot apply with current grades — the early-results exemption list covers other countries and A-level/IB routes but explicitly excludes Bangladesh, Nepal and Pakistan, so final graduation documents are required (general deadline: before 20 August). Motivation letter 1,200–4,000 characters; passport or ID copy.",
      C,
      "vuCountry",
    ),
    publishedSummary: f(
      "VU publishes the strictest Pakistan floor checked: Bachelor at least 75% with IBCC+MoFA attestation, Master CGPA 3.00 (or 75%) with HEC+MoFA attestation, and OMPT on listed programmes.",
      C,
      "vuCountry",
    ),
    sources: ["vuCountry", "vuLanguage", "skvcPk", "hcchPakistan", "mofaPk"],
  }),
  rec("vytautas-magnus-university", "Vytautas Magnus University", "VMU", "University", true, {
    status: C,
    academicRequirements: f(
      "General admission rule: minimum 60% CGPA on the diploma or transcript. Published country exceptions are 55% (Algeria, Morocco, Tunisia) and 65% (Egypt) — Pakistan is not excepted, so 60% applies.",
      C,
      "vmuFaq",
    ),
    subjectRequirements: f(
      "No stream restriction is published for Pakistan; programme prerequisites apply (missing prerequisites can be taken in the first study year, up to 24 ECTS with additional cost).",
      NP,
      "vmuCountry",
    ),
    secondaryDocuments: f(
      "Higher Secondary School Examination Certificate attested by IBCC and the Ministry of Foreign Affairs (original); HSSC Statement of Marks attested by IBCC and MoFA (original); SSC certificate and Statement of Marks attested by IBCC.",
      C,
      "vmuCountry",
    ),
    higherEducationDocuments: f(
      "Master: adds the Bachelor diploma attested by HEC and MoFA and the full academic transcript attested by HEC and MoFA. The official transcript must be mailed to VMU's International Cooperation Department and e-mailed directly from the institution to recognition@vdu.lt — stamped and sealed envelopes only.",
      C,
      "vmuCountry",
    ),
    attestationChain: f(
      "School documents: IBCC + MoFA. Degree documents: HEC + MoFA. Documents must be certified by a notary and approved by an Apostille (Hague route applies to Pakistan).",
      C,
      "vmuCountry",
    ),
    englishRequirements: f(
      "B2 level required — published list: TOEFL 87–109 iBT (or 534–633 PBT) · IELTS 5.5–6.5 · Cambridge FCE 161–180 · BEC Vantage 161–180 · Michigan ECCE 650+ · PTE General Level 3 · PTE Academic 59 · TOEIC 785/310 · Duolingo 100–125 · EnglishScore 400–499 · IGCSE English First or Second Language grade B. Acceptance here never implies acceptance at another university.",
      C,
      "vmuFaq",
    ),
    mathematicsTest: f(
      "VMU's published OMPT chart lists programme requirements (OMPT-A or OMPT-D, pass marks 55–70% by programme, test deadline 15 April 2027 for the 2027 round), but the Pakistan country row does not state an OMPT requirement — confirm applicability for Pakistani applicants with VMU admissions.",
      CR,
      "vmuCountry",
    ),
    interviewOrAssessment: f(
      "No interview is published; a five-year study gap triggers VMU's skills and knowledge test and/or additional competence evaluation.",
      C,
      "vmuFaq",
    ),
    additionalConditions: f(
      "Applicants must be at least 17 years old. Documents: notarised copy + Apostille. Motivational letter 1,200–3,000 characters, CV in English, one 3×4 cm photo, passport copy. VMU offers no preparatory programme or English-language testing — a valid B2 certificate must be in the application.",
      C,
      "vmuFaq",
    ),
    publishedSummary: f(
      "VMU publishes a 60% CGPA floor for Pakistan (general rule), the IBCC→MoFA and HEC→MoFA document chains with direct transcript sending, and a full B2 English list — the OMPT question for Pakistan is not settled on the country row.",
      C,
      "vmuCountry",
    ),
    sources: ["vmuCountry", "vmuFaq", "skvcPk", "hcchPakistan", "mofaPk"],
  }),
  rec("kaunas-university-of-technology", "Kaunas University of Technology", "KTU", "University", true, {
    status: CR,
    academicRequirements: f(
      "KTU's general international entry requirement applies to Pakistani applicants; no Pakistan-specific percentage row is published. Confirm the exact floor with KTU admissions.",
      CR,
      "ktuApply",
    ),
    subjectRequirements: f(
      "No Pakistan-specific subject rule is published; programme-level requirements apply as published for each programme.",
      NP,
      "ktuApply",
    ),
    englishRequirements: f(
      "As published for international applicants — IELTS 5.5 Bachelor / 6.0 Master · TOEFL 75 Bachelor / 85 Master · PTE not named in the published list · also accepted: see the university's alternative-certificate list (EnglishScore 400). Acceptance here never implies acceptance at another university.",
      C,
      "ktuApply",
    ),
    mathematicsTest: f(
      "KTU requires OMPT (version A or D) with a minimum compulsory score of 75% for holders of certain third-country qualifications. Whether Pakistan is on that list has not been published as a country row — confirm with KTU admissions before booking the test.",
      CR,
      "ktuApply",
    ),
    publishedSummary: f(
      "KTU's fee (€100) and 31 May 2027 deadline are confirmed, but neither a Pakistan document row nor the Pakistan applicability of its OMPT rule is published — confirm both with admissions.",
      CR,
      "ktuApply",
    ),
    sources: ["ktuApply", "skvcPk", "hcchPakistan"],
  }),
  rec("mykolas-romeris-university", "Mykolas Romeris University", "MRU", "University", true, {
    status: C,
    academicRequirements: f(
      "No percentage minimum is published in MRU's Pakistan row: applicants must meet their country's national higher-education entry requirements, assessed case by case. Confirm the exact floor with MRU admissions.",
      NP,
      "mruCountry",
    ),
    subjectRequirements: f(
      "Backgrounds outside humanities or science cannot be considered for studies at MRU. A Diploma of Associate Engineer does not grant access to Bachelor's studies. For Master's: BSc/BA/BCom (Pass) and BTech (Pass) awards do not grant access to Master's programmes.",
      C,
      "mruCountry",
    ),
    secondaryDocuments: f(
      "Bachelor: Higher Secondary School Examination Certificate attested by IBCC and the Ministry of Foreign Affairs (original); HSSC Statement of Marks attested by IBCC and MoFA (original); SSC certificate attested by IBCC; SSC Statement of Marks attested by IBCC.",
      C,
      "mruCountry",
    ),
    higherEducationDocuments: f(
      "Master: Diploma attested by HEC and MoFA; full academic transcript attested by HEC and MoFA; the official transcript must be e-mailed directly from the university registrar's official address to recognition@mruni.eu or posted in a sealed stamped envelope.",
      C,
      "mruCountry",
    ),
    attestationChain: f(
      "School documents: IBCC + MoFA. Degree documents: HEC + MoFA, with the transcript sent directly by the institution.",
      C,
      "mruCountry",
    ),
    mathematicsTest: f(
      "An OMPT result is required with the Pakistan application at both levels. The country row does not state the version or pass mark — MRU's published chart for its other country rows shows OMPT-A or OMPT-D at 75% minimum, taken by 1 April with at most two attempts: confirm the Pakistan figures with admissions.",
      CR,
      "mruCountry",
    ),
    interviewOrAssessment: f("No interview is published in MRU's Pakistan requirements.", NP, "mruCountry"),
    englishRequirements: f(
      "As published for international applicants — IELTS 5.5–6.5 · PTE 59–75 · TOEFL 72–94 iBT · also accepted: see the university's alternative-certificate list. Acceptance here never implies acceptance at another university.",
      C,
      "mruCountry",
    ),
    publishedSummary: f(
      "MRU publishes a complete Pakistan document row (IBCC/MoFA for school, HEC/MoFA for degrees sent directly by the registrar), excludes DAE and Pass degrees, and requires an OMPT result — but no numeric grade floor.",
      C,
      "mruCountry",
    ),
    sources: ["mruCountry", "skvcPk", "hcchPakistan", "mofaPk"],
  }),
];

/* ── Remaining seventeen (general facts only, honestly labelled) ─────── */

const REST: PkUniversityRequirements[] = [
  rec("vilnius-tech", "VILNIUS TECH", "VILNIUS TECH", "University", false, {
    status: C,
    academicRequirements: f(
      "General admission rule: minimum 60% CGPA (percentage of maximum) for Bachelor's applicants; the Pakistan Master's row repeats the 60% GPA minimum.",
      C,
      "vilniusTechAdmission",
    ),
    subjectRequirements: f(
      "The entrance score (KB) is calculated from Mathematics, Physics or another science/social-science subject, and English grades normalised against the maximum — Pakistani secondary graduates' mathematics grade is replaced by the OMPT result.",
      C,
      "vilniusTechCountry",
    ),
    secondaryDocuments: f(
      "Higher Secondary School Examination Certificate attested by IBCC and the Ministry of Foreign Affairs (original); HSSC Statement of Marks attested by IBCC and MoFA (original); SSC certificate and Statement of Marks attested by IBCC (original or certified true copy).",
      C,
      "vilniusTechCountry",
    ),
    higherEducationDocuments: f(
      "Master: Diploma attested by the Higher Education Commission and the Ministry of Foreign Affairs (original or certified true copy); full academic transcript attested by HEC and MoFA.",
      C,
      "vilniusTechCountry",
    ),
    englishRequirements: f(
      "As published for international applicants — IELTS 5.5 (no band below 5.5) · PTE Academic 48 in all four skills · TOEFL iBT 70 · Duolingo 100 · Cambridge FCE 160 / CAE C / CPE C · LanguageCert B2 · TOEIC 785/310. Acceptance here never implies acceptance at another university.",
      C,
      "vilniusTechAdmission",
    ),
    mathematicsTest: f(
      "Applicants who graduated from secondary or vocational schools in Pakistan must take the OMPT mathematics entrance exam: at least 60% for university-level Bachelor's programmes and 50% for professional Bachelor's programmes. The result replaces the school mathematics grade in the entrance score and must be uploaded to the application.",
      C,
      "vilniusTechCountry",
    ),
    interviewOrAssessment: f(
      "Master's: acceptance by the Dean's Office of the chosen faculty, including a recorded interview submitted after the application. Architecture applicants also take an entrance test.",
      C,
      "vilniusTechAdmission",
    ),
    additionalConditions: f(
      "Study gap since the last completed education should not exceed three years (Master's: extendable with credible professional work-experience certificates). Passport valid at least one year from first entry. Official, legalised English translations of transcripts are required if not issued in English.",
      C,
      "vilniusTechAdmission",
    ),
    publishedSummary: f(
      "VILNIUS TECH publishes a complete Pakistan row: IBCC/MoFA school documents, HEC/MoFA degree documents with a 60% GPA floor, and mandatory OMPT (60%/50%) for Pakistani secondary graduates.",
      C,
      "vilniusTechCountry",
    ),
    sources: ["vilniusTechCountry", "vilniusTechAdmission", "skvcPk", "hcchPakistan", "mofaPk"],
  }),
  rec("klaipeda-university", "Klaipėda University", "KU", "University", false, {
    status: CR,
    mathematicsTest: f(
      "OMPT-A with at least 55% is required for applicants educated in Bangladesh, Pakistan or Nepal — named explicitly on KU's international application procedure.",
      C,
      "kuApply",
    ),
    englishRequirements: f(
      "As published for international applicants — IELTS above 5.5 · PTE above 59 · TOEFL above 75 · also accepted: Password Skills Plus. Acceptance here never implies acceptance at another university.",
      C,
      "kuApply",
    ),
    publishedSummary: f(
      "KU names Pakistan explicitly for OMPT-A ≥55% and publishes its fee (€180) and English list, but the 2027 deadline year label and any Pakistan grade floor are not published.",
      CR,
      "kuApply",
    ),
    sources: ["kuApply", "skvcPk", "hcchPakistan"],
  }),
  rec("ism-university", "ISM University of Management and Economics", "ISM", "University", false, {
    publishedSummary: f(
      "ISM publishes general international requirements (fee €100, deadline 31 May 2027, English list) but no Pakistan-specific row has been verified — confirm the grade floor and document chain with ISM admissions.",
      UR,
    ),
  }),
  rec("lcc-international-university", "LCC International University", "LCC", "University", false, {
    publishedSummary: f(
      "LCC's published fee and deadline for the current cycle are not confirmed and no Pakistan row has been verified — everything Pakistan-specific is under research.",
      UR,
    ),
  }),
  rec("vilnius-academy-of-arts", "Vilnius Academy of Arts", "VAA", "University", false, {
    publishedSummary: f(
      "VAA admits through a portfolio plus entrance examination/interview; no Pakistan-specific grade or document row has been verified — confirm with VAA admissions.",
      UR,
    ),
  }),
  rec("european-humanities-university", "European Humanities University", "EHU", "University", false, {
    publishedSummary: f(
      "EHU publishes a 23 August 2027 deadline and no application fee, but no Pakistan-specific row has been verified — confirm the grade floor and document chain with EHU admissions.",
      UR,
    ),
  }),
  rec("utenos-kolegija", "Utenos kolegija", "Utenos", "College", false, {}),
  rec("smk-college", "SMK College of Applied Sciences", "SMK", "College", false, {}),
  rec("vilnius-college-of-design", "Vilnius College of Design", "VCD", "College", false, {}),
  rec("vilniaus-kolegija", "Vilniaus kolegija (VIKO)", "VIKO", "College", false, {}),
  rec("klaipeda-state-college", "Klaipėdos valstybinė kolegija (KVK)", "KVK", "College", false, {}),
  rec("panevezys-college", "Panevėžio kolegija", "PK", "College", false, {}),
  rec("alytus-college", "Alytus College (Alytus Faculty of Kauno kolegija)", "Alytus", "College", false, {
    publishedSummary: f(
      "Alytus admits through Kauno kolegija's cycle (fee and1 May 2027 window via KK). No Pakistan-specific row has been verified — confirm with KK admissions.",
      UR,
      "kkCountry",
    ),
    sources: ["kkCountry", "skvcPk", "hcchPakistan"],
  }),
  rec("siauliai-state-college", "Šiaulių valstybinė kolegija", "Šiauliai", "College", false, {}),
  rec("st-ignatius-of-loyola-college", "St. Ignatius of Loyola College", "St. Ignatius", "College", false, {}),
  rec("kolpingo-kolegija", "Kolpingo kolegija", "Kolpingas", "College", false, {}),
  rec("lithuanian-centre-for-social-sciences", "Lithuanian Centre for Social Sciences (LCSS)", "LCSS", "College", false, {
    status: NP,
    academicRequirements: f("Not applicable — no Bachelor's or Master's intake.", NP),
    subjectRequirements: f("Not applicable — doctoral research cooperation only.", NP),
    secondaryDocuments: f("Not applicable — no Bachelor's or Master's intake.", NP),
    higherEducationDocuments: f("Not applicable — doctoral research cooperation only.", NP),
    attestationChain: f("Not applicable — no intake.", NP),
    englishRequirements: f("Not applicable — no intake.", NP),
    mathematicsTest: f("Not applicable — no intake.", NP),
    interviewOrAssessment: f("Not applicable — no intake.", NP),
    applicationWindow: f("Not applicable — no intake.", NP),
    applicationFee: f("Not applicable — no intake.", NP),
    tuition: f("Not applicable — no intake.", NP),
    recognitionPath: f("Not applicable — no intake.", NP),
    translation: f("Not applicable — no intake.", NP),
    additionalConditions: f("Not applicable — no intake.", NP),
    publishedSummary: f(
      "LCSS is a research centre with doctoral cooperation only — it has no Bachelor's or Master's intake of its own, so no Pakistan requirements exist.",
      C,
    ),
    sources: [],
  }),
];

export const PAKISTAN_UNIVERSITIES: PkUniversityRequirements[] = [...PRIORITY, ...REST];

const bySlug: Record<string, PkUniversityRequirements> = Object.fromEntries(
  PAKISTAN_UNIVERSITIES.map((u) => [u.slug, u]),
);

export function getPkUniversity(slug: string): PkUniversityRequirements | undefined {
  return bySlug[slug];
}

export const PK_PRIORITY_SLUGS = PAKISTAN_UNIVERSITIES.filter((u) => u.priority).map((u) => u.slug);

/** Institutions with a published Pakistan row (an Officially Confirmed academic field). */
export function pkInstitutionsWithRow(): PkUniversityRequirements[] {
  return PAKISTAN_UNIVERSITIES.filter((u) => u.status === C);
}
