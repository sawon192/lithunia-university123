/**
 * Germany 2027/28 — data layer.
 *
 * germany-data.json is the single source of truth (research pass 2026-12-08).
 * This module normalizes the two raw record schemas onto GermanyProgramme /
 * GermanyUniversity, derives filter facets, and classifies English rules.
 * Nothing is invented: absent values keep their honesty label so the UI can
 * render them as visible chips.
 */
import rawData from "./germany-data.json";
import type {
  BdStatus,
  EnglishClass,
  GermanyMeta,
  GermanyProgramme,
  GermanyRules,
  GermanySourceRow,
  GermanyUniversity,
  ProgrammeLevel,
  UniversityFacets,
} from "./types";

type Raw = Record<string, string>;

interface RawFile {
  meta: GermanyMeta;
  universities: Raw[];
  programmes_bachelor: Raw[];
  programmes_master: Raw[];
  sources: GermanySourceRow[];
  germany_rules: GermanyRules;
}

const raw = rawData as unknown as RawFile;

/* ------------------------------------------------------------------ */
/* Institution identity (slug / display short name / programme key map) */
/* ------------------------------------------------------------------ */

export const UNI_IDENTITY: Record<string, { slug: string; short: string }> = {
  U01: { slug: "tu-chemnitz", short: "TU Chemnitz" },
  U02: { slug: "ovgu-magdeburg", short: "OVGU Magdeburg" },
  U03: { slug: "tu-darmstadt", short: "TU Darmstadt" },
  U04: { slug: "tu-dresden", short: "TU Dresden" },
  U05: { slug: "rptu-kaiserslautern-landau", short: "RPTU Kaiserslautern-Landau" },
  U06: { slug: "university-of-kassel", short: "University of Kassel" },
  U07: { slug: "hhu-duesseldorf", short: "HHU Düsseldorf" },
  U08: { slug: "university-of-bonn", short: "University of Bonn" },
  U09: { slug: "kiel-university-cau", short: "Kiel University (CAU)" },
  "T5-U1": { slug: "hochschule-rhein-waal", short: "Hochschule Rhein-Waal" },
  "T5-U2": { slug: "justus-liebig-university-giessen", short: "JLU Giessen" },
  "T5-U3": { slug: "hochschule-rheinmain", short: "Hochschule RheinMain" },
  "T5-U4": { slug: "paderborn-university", short: "Paderborn University" },
  "T5-U5": { slug: "hochschule-fulda", short: "Hochschule Fulda" },
};

/** The `uni` short name used in programme records → institution id. */
const UNI_BY_SHORT: Record<string, string> = {
  "TU Chemnitz": "U01",
  "OVGU Magdeburg": "U02",
  "TU Darmstadt": "U03",
  "TU Dresden": "U04",
  "RPTU Kaiserslautern-Landau": "U05",
  "University of Kassel": "U06",
  "HHU Duesseldorf": "U07",
  "University of Bonn": "U08",
  "Kiel University (CAU)": "U09",
  "Hochschule Rhein-Waal": "T5-U1",
  "Justus Liebig University Giessen": "T5-U2",
  "Hochschule RheinMain": "T5-U3",
  "Paderborn University": "T5-U4",
  "Hochschule Fulda": "T5-U5",
};

export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ß/g, "ss")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/* ------------------------------------------------------------------ */
/* University normalization                                            */
/* ------------------------------------------------------------------ */

function normalizeUniversity(r: Raw): GermanyUniversity {
  const identity = UNI_IDENTITY[r.id] ?? { slug: slugify(r.id), short: r.name };
  return {
    id: r.id,
    slug: identity.slug,
    shortName: identity.short,
    name: r.name,
    nameAlt: r.name_alt,
    city: r.city ?? "",
    state: r.state,
    type: r.type ?? r.category ?? "",
    category: r.category,
    website: r.website ?? "",
    intlOffice: r.intl_office ?? r.intl,
    portal: r.portal ?? "Not Published",
    appRoute: r.app_route,
    appFee: r.app_fee ?? r.fee ?? "Not Published",
    tuition: r.tuition ?? "Not Published",
    semContrib: r.sem_contrib ?? "Not Published",
    intakes: r.intakes,
    winterIntake: r.winter_intake,
    summerIntake: r.summer_intake,
    bachAvailable: r.bach_available,
    mastAvailable: r.mast_available,
    bdNote: r.bd_note,
    sourceNote: r.sources,
    status: r.status ?? "Needs University Confirmation",
    set: r.set === "top5" ? "top5" : "core9",
  };
}

/* ------------------------------------------------------------------ */
/* Programme normalization (compact schema ∪ long schema)              */
/* ------------------------------------------------------------------ */

function normalizeProgramme(r: Raw, level: ProgrammeLevel): GermanyProgramme {
  const uniShort = r.uni;
  const uniId = UNI_BY_SHORT[uniShort] ?? r.uni_id ?? "";
  const identity = UNI_IDENTITY[uniId] ?? { slug: "unknown", short: uniShort };
  const name = r.programme ?? r.prog ?? "Needs University Confirmation";

  return {
    id: `${identity.slug}--${slugify(name)}`,
    level,
    uniId,
    uniShort: identity.short,
    name,
    degree: r.degree ?? r.deg ?? "",
    subject: r.subject ?? r.subj ?? "",
    category: r.category,
    language: r.language ?? r.lang ?? "",
    duration: r.duration ?? r.dur ?? "",
    ects: r.ects,
    intake: r.intake,
    city: r.city,

    deadlineWinter: r.deadline_winter ?? r.closes,
    deadlineSummer: r.deadline_summer,
    deadlineEu: r.deadline_eu,
    opening: r.opening ?? r.opens,
    intlDeadline: r.intl_dl,
    bdDeadline: r.bd_dl,
    uaWindow: r.ua_win,
    deadlineStatus: r.deadline_status,
    offersWinter: r.win,
    offersSummer: r.sum,

    appFee: r.app_fee ?? "Not Published",
    tuition: r.tuition ?? "Not Published",
    semContrib: r.sem_contrib ?? r.semc,
    annual: r.annual,
    otherFeeNote: r.other,
    appRoute: r.app_route,
    portal: r.portal,

    ssc: r.ssc ?? r.ssc_req,
    hsc: r.hsc ?? r.hsc_req,
    combined: r.comb,
    stream: r.stream,
    maths: r.maths,
    pcb: r.pcb,
    subjectsReq: r.subjects ?? r.subjects_req,
    hscEq: r.hsc_eq,
    direct: r.direct ?? r.direct_admission,
    skRequired: r.sk ?? r.sk_required,
    skCourse: r.sk_course,
    fsp: r.fsp,
    altRoute: r.alt ?? r.uni_study_required,
    prior: r.prior,
    minGpa: r.min_gpa,
    bgRequired: r.bg_required,
    bgFields: r.bg_fields,
    minGermanGrade: r.min_german_grade,
    cgpaNote: r.cgpa_note,
    degreeLen: r.degree_len,
    mathCredits: r.math_credits ?? r.math_c,
    progCredits: r.prog_credits ?? r.prog_c,
    otherCredits: r.other_credits ?? r.other,
    subCredits: r.sub_credits,
    cgpaGate: r.cgpa,
    pctGate: r.pct,
    gradeGate: r.grade,
    workExp: r.work_exp ?? r.exp,
    experience: r.exp,
    internship: r.intern,
    research: r.research,
    documents: r.documents,

    ielts: r.ielts,
    bands: r.bands,
    toefl: r.toefl,
    toeflSec: r.toefl_sec,
    cam: r.cam,
    pte: r.pte,
    duol: r.duol,
    moi: r.moi,
    waiver: r.waiver,
    engExempt: r.eng_exempt,
    langInterview: r.lang_int,
    certDeadline: r.cert_dl,
    langClass: r.lang_class,
    cefr: r.cefr,
    germanReq: r.german_req,
    otherCert: r.other_cert,

    writtenExam: r.w_ex,
    otherExam: r.o_ex,
    technicalExam: r.t_ex,
    selfTest: r.s_test,
    aptitude: r.apt,
    entranceExam: r.entrance_exam,
    interview: r.intv,
    otherInterview: r.o_int,
    motivation: r.mot ?? r.motivation,
    sop: r.sop,
    cv: r.cv,
    lor: r.lor,
    proposal: r.proposal,
    otherDocs: r.other_docs,
    portfolio: r.port ?? r.portfolio,
    assignment: r.assign,
    ranking: r.ranking,
    nc: r.nc,
    extra: r.extra,
    decMethod: r.dec_method,
    selClass: r.sel_class,
    greGmat: r.gre_gmat,

    bdStatus: r.bd_status,
    bdNotes: r.bd_notes,
    bdEligibility: r.bd_eligibility,

    acc: r.acc,
    accWhy: r.acc_why,
    score: r.score,
    scoreReason: r.score_reason,
    difficulty: r.difficulty,
    url1: r.url1 ?? "",
    url2: r.url2,
    verification: r.ver ?? r.verification ?? "Needs University Confirmation",
    verified: r.verified ?? raw.meta.research_date,
    remarks: r.rem ?? r.notes,
  };
}

/* ------------------------------------------------------------------ */
/* Public data sets                                                    */
/* ------------------------------------------------------------------ */

export const germanyMeta: GermanyMeta = raw.meta;
export const germanyRules: GermanyRules = raw.germany_rules;
export const germanySources: GermanySourceRow[] = raw.sources;

export const germanyUniversities: GermanyUniversity[] = raw.universities.map(normalizeUniversity);

const bachelorRaw = raw.programmes_bachelor.map((r) => normalizeProgramme(r, "Bachelor"));
const masterRaw = raw.programmes_master.map((r) => normalizeProgramme(r, "Master"));

/** Keep ids unique (defensive — appends the record index on collision). */
function dedupe(list: GermanyProgramme[]): GermanyProgramme[] {
  const seen = new Map<string, number>();
  return list.map((p) => {
    const n = seen.get(p.id) ?? 0;
    seen.set(p.id, n + 1);
    return n === 0 ? p : { ...p, id: `${p.id}-${n + 1}` };
  });
}

export const germanyBachelor: GermanyProgramme[] = dedupe(bachelorRaw);
export const germanyMaster: GermanyProgramme[] = dedupe(masterRaw);
export const germanyProgrammes: GermanyProgramme[] = [...germanyBachelor, ...germanyMaster];

const uniById = new Map(germanyUniversities.map((u) => [u.id, u]));
const programmeById = new Map(germanyProgrammes.map((p) => [p.id, p]));

export function getGermanUniversity(slugOrId: string): GermanyUniversity | undefined {
  return (
    germanyUniversities.find((u) => u.slug === slugOrId) ?? uniById.get(slugOrId)
  );
}

export function getGermanProgramme(id: string): GermanyProgramme | undefined {
  return programmeById.get(id);
}

export function programmesForUniversity(uniId: string): GermanyProgramme[] {
  return germanyProgrammes.filter((p) => p.uniId === uniId);
}

export function sourcesForUniversity(name: string): GermanySourceRow[] {
  return germanySources.filter(
    (s) => s[1] === name || s[1] === "All" || name.includes(s[1]) || s[1].includes(name.split(" (")[0]),
  );
}

/* ------------------------------------------------------------------ */
/* English classification                                               */
/* ------------------------------------------------------------------ */

/** Map a raw lang_class / derived text onto the four protocol classes. */
export function classifyEnglish(p: GermanyProgramme): {
  cls: EnglishClass;
  label: string;
  /** MOI exists but only via a country list that excludes Bangladesh. */
  moiCountryList: boolean;
  /** MOI counts for a Bangladeshi applicant (published, no country list). */
  moiAcceptedForBD: boolean;
} {
  const lc = (p.langClass ?? "").trim();
  const moi = (p.moi ?? "").trim();
  const waiver = (p.waiver ?? "").trim();
  const combined = `${lc} ${moi} ${waiver}`;

  const moiCountryList = /country[- ]list/i.test(combined) && /not accepted|not included|exemption/i.test(combined);
  const moiNotAccepted = /moi[^(]*not accepted|not accepted|certificate mandatory/i.test(moi) && !/accepted \(/i.test(moi);
  const moiAcceptedText = /^accepted|^moi accepted|english as (the )?language of instruction|english-medium/i.test(moi) && !moiNotAccepted;

  let cls: EnglishClass;
  if (/^ielts mandatory/i.test(lc) || /bilingual:/i.test(lc)) cls = "IELTS Mandatory";
  else if (/^ielts or toefl/i.test(lc)) cls = "IELTS or TOEFL Accepted";
  else if (/^moi accepted/i.test(lc)) cls = "MOI Accepted";
  else if (/^english waiver/i.test(lc)) cls = "English Waiver Available";
  else if (!lc || lc === "-" || /^unconfirmed/i.test(lc)) {
    // Derive from the underlying fields when lang_class is absent.
    if (moiAcceptedText && !moiCountryList) cls = "MOI Accepted";
    else if (waiver && !/not published|not applicable|no waiver/i.test(waiver)) cls = "English Waiver Available";
    else if (moiNotAccepted || /^ielts/i.test(p.ielts ?? "") || /mandatory/i.test(p.ielts ?? "")) cls = "IELTS Mandatory";
    else if (p.ielts || p.toefl) cls = "IELTS or TOEFL Accepted";
    else cls = "Unconfirmed";
  } else cls = "IELTS or TOEFL Accepted";

  const label =
    lc && lc !== "-" ? lc : cls === "Unconfirmed" ? "Needs University Confirmation" : `${cls} (derived — verify on programme page)`;

  const moiAcceptedForBD =
    (cls === "MOI Accepted" || moiAcceptedText) && !moiCountryList && !moiNotAccepted && !/unconfirmed/i.test(moi);

  return { cls, label, moiCountryList, moiAcceptedForBD };
}

/* ------------------------------------------------------------------ */
/* Deadlines: parse published dates → next occurrence + urgency         */
/* ------------------------------------------------------------------ */

const MONTH_INDEX: Record<string, number> = {
  january: 0, february: 1, march: 2, april: 3, may: 4, june: 5,
  july: 6, august: 7, september: 8, october: 9, november: 10, december: 11,
};

export interface ParsedDeadline {
  day: number;
  month: number; // 0-11
  year?: number;
}

/** Extract the first "D Month [YYYY]" from a published deadline string. */
export function parseDeadline(text: string | undefined): ParsedDeadline | null {
  if (!text) return null;
  const m = text.match(/(\d{1,2})\s+(January|February|March|April|May|June|July|August|September|October|November|December)(?:\s+(\d{4}))?/i);
  if (!m) return null;
  const month = MONTH_INDEX[m[2].toLowerCase()];
  if (month === undefined) return null;
  return { day: parseInt(m[1], 10), month, year: m[3] ? parseInt(m[3], 10) : undefined };
}

/** Next occurrence of the parsed deadline on/after `today`. */
export function nextOccurrence(d: ParsedDeadline, today: Date): Date {
  let year = d.year ?? today.getFullYear();
  let date = new Date(year, d.month, d.day);
  if (date.getTime() < today.getTime() - 12 * 3600 * 1000) {
    date = new Date(year + 1, d.month, d.day);
  }
  return date;
}

export type DeadlineUrgency = "within-60" | "this-cycle" | "not-published" | "closed";

export function urgencyOf(date: Date | null, today: Date): DeadlineUrgency {
  if (!date) return "not-published";
  const days = (date.getTime() - today.getTime()) / 86_400_000;
  if (days < -1) return "closed";
  if (days <= 60) return "within-60";
  return "this-cycle";
}

/** Earliest next closing date across a list of programmes (for card facets). */
export function earliestDeadline(
  programmes: GermanyProgramme[],
  today: Date,
): { label: string; date: Date } | null {
  let best: { label: string; date: Date } | null = null;
  for (const p of programmes) {
    const parsed = parseDeadline(p.deadlineWinter ?? p.intlDeadline ?? p.deadlineSummer);
    if (!parsed) continue;
    const date = nextOccurrence(parsed, today);
    if (!best || date < best.date) {
      best = { label: date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }), date };
    }
  }
  return best;
}

/* ------------------------------------------------------------------ */
/* University facets for the card filters                               */
/* ------------------------------------------------------------------ */

export function universityFacets(uni: GermanyUniversity, today: Date): UniversityFacets {
  const list = programmesForUniversity(uni.id);
  const any = (fn: (p: GermanyProgramme) => boolean) => list.some(fn);

  const moiAccepted = any((p) => classifyEnglish(p).cls === "MOI Accepted");
  const waiverAvailable = any((p) => classifyEnglish(p).cls === "English Waiver Available");
  const ieltsOrToefl = any(
    (p) => {
      const c = classifyEnglish(p).cls;
      return c === "IELTS or TOEFL Accepted" || c === "IELTS Mandatory";
    },
  );
  const noExam = any(
    (p) => p.writtenExam === "No" && p.technicalExam === "No" && !/yes|required|mandatory/i.test(p.selfTest ?? ""),
  );
  const aptitude = any((p) =>
    /test|aptitude|gre|testas|portfolio|self-assessment/i.test(
      `${p.aptitude ?? ""} ${p.selfTest ?? ""} ${p.technicalExam ?? ""} ${p.greGmat ?? ""}`,
    ) && !/^(no|not published|-)/i.test(p.aptitude ?? p.selfTest ?? ""),
  );
  const interview = any((p) => /required|mandatory/i.test(p.interview ?? "") && !/^not/i.test(p.interview ?? ""));
  const tuitionFree = any((p) => !/no (regular )?tuition/i.test(p.tuition)) ? false : list.length > 0;

  const earliest = earliestDeadline(list, today);
  const urgency: UniversityFacets["urgency"] = earliest
    ? urgencyOf(earliest.date, today) === "within-60"
      ? "within-60"
      : "this-cycle"
    : "not-published";

  return {
    hasBachelor: list.some((p) => p.level === "Bachelor"),
    hasMaster: list.some((p) => p.level === "Master"),
    moiAccepted,
    waiverAvailable,
    ieltsOrToefl,
    noExam,
    aptitude,
    interview,
    tuitionFree,
    programmeCount: list.length,
    nextDeadline: earliest
      ? {
          label: earliest.date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }),
          date: earliest.date.toISOString().slice(0, 10),
        }
      : undefined,
    urgency,
  };
}

/* ------------------------------------------------------------------ */
/* Slim serializable rows for the programme browser (client component)  */
/* ------------------------------------------------------------------ */

export interface ProgrammeRow {
  id: string;
  level: ProgrammeLevel;
  uniId: string;
  uniShort: string;
  uniSlug: string;
  name: string;
  subject: string;
  category?: string;
  language: string;
  english: { cls: EnglishClass; label: string };
  englishMin: string;
  selClass: string;
  noExam: boolean;
  entranceFlags: string[];
  deadlineText: string;
  deadlineLabel?: string;
  urgency: ReturnType<typeof urgencyOf>;
  tuitionShort: string;
  contribShort: string;
  acc?: string;
  bdStatus?: string;
  url1: string;
}

function shortSegment(text: string | undefined, fallback: string): string {
  if (!text) return fallback;
  return text.split(/[(;]/)[0].trim() || fallback;
}

export function programmeRow(p: GermanyProgramme, today: Date): ProgrammeRow {
  const info = classifyEnglish(p);
  const parsed = parseDeadline(p.deadlineWinter ?? p.intlDeadline ?? p.deadlineSummer);
  const date = parsed ? nextOccurrence(parsed, today) : null;

  const mins: string[] = [];
  const ielts = p.ielts?.match(/IELTS\s*(?:Academic\s*)?(\d(?:\.\d)?)/i)?.[1] ?? p.ielts?.match(/^(\d(?:\.\d)?)\b/)?.[1];
  const toefl = p.toefl?.match(/iBT\s*(\d{2,3})/i)?.[1] ?? p.toefl?.match(/(\d{2,3})/)?.[1];
  if (ielts) mins.push(`IELTS ${ielts}`);
  if (toefl) mins.push(`TOEFL ${toefl}`);
  if (p.pte?.match(/\d{2,3}/)) mins.push(`PTE ${p.pte.match(/\d{2,3}/)![0]}`);

  const entranceFlags: string[] = [];
  const aptText = `${p.aptitude ?? ""} ${p.greGmat ?? ""} ${p.selfTest ?? ""}`;
  if (/testas|gate\b|gre/i.test(aptText)) entranceFlags.push("TestAS/GATE/GRE");
  if (/portfolio/i.test(`${p.portfolio ?? ""} ${p.aptitude ?? ""}`)) entranceFlags.push("Portfolio");
  if (/self-assessment|aptitude test|online/i.test(aptText) && !/^(no|not published|-)/i.test(p.aptitude ?? p.selfTest ?? "")) {
    entranceFlags.push("Aptitude test");
  }
  if (/required|500|scored/i.test(`${p.motivation ?? ""} ${p.sop ?? ""}`) && !/^not/i.test(p.motivation ?? "")) {
    entranceFlags.push("Motivation/SOP");
  }
  if (/mandatory/i.test(p.interview ?? "")) entranceFlags.push("Interview");

  return {
    id: p.id,
    level: p.level,
    uniId: p.uniId,
    uniShort: p.uniShort,
    uniSlug: UNI_IDENTITY[p.uniId]?.slug ?? slugify(p.uniShort),
    name: p.name,
    subject: p.subject,
    category: p.category,
    language: p.language,
    english: { cls: info.cls, label: info.label },
    englishMin: mins.length > 0 ? mins.join(" · ") : "Not Published",
    selClass: p.selClass ?? "Needs University Confirmation",
    noExam:
      p.writtenExam === "No" && p.technicalExam === "No" && !/yes|required|mandatory/i.test(p.selfTest ?? ""),
    entranceFlags,
    deadlineText: p.deadlineWinter ?? p.intlDeadline ?? p.deadlineSummer ?? "Not Published",
    deadlineLabel: date ? date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : undefined,
    urgency: urgencyOf(date, today),
    tuitionShort: shortSegment(p.tuition, "Not Published"),
    contribShort: shortSegment(p.semContrib, "Not Published"),
    acc: p.acc,
    bdStatus: p.bdStatus,
    url1: p.url1,
  };
}

/* ------------------------------------------------------------------ */
/* Landing-page key facts (six) with source links                      */
/* ------------------------------------------------------------------ */

export interface KeyFact {
  title: string;
  body: string;
  sourceId: string;
  /** Official link shown on the fact card (register row or external authority). */
  url: string;
  sourceLabel: string;
  /** Official note appended to the card (e.g. embassy status updates). */
  note?: string;
}

export const GERMANY_KEY_FACTS: KeyFact[] = [
  {
    title: "No tuition ≠ free",
    body: "€0 regular tuition still costs €280–405 per semester in semester contribution (Deutschlandticket included).",
    sourceId: "T5-S05",
    url: "https://www.hochschule-rhein-waal.de/en/study/all-about-university-life/costs-and-funding/tuition-fees",
    sourceLabel: "Semesterbeitrag HSRW (official)",
  },
  {
    title: "uni-assist fees must arrive",
    body: "€75 first programme + €30 each additional — the fee must be PAID and ARRIVE before the deadline (JLU: 14 days early).",
    sourceId: "T5-S24",
    url: "https://www.uni-assist.de/en/how-to-apply",
    sourceLabel: "uni-assist (official)",
  },
  {
    title: "HSC ≠ HZB",
    body: "A Bangladeshi HSC alone is not the German university entrance qualification — Bachelor entry needs Studienkolleg + FSP (T/W/M/G-Kurs) or qualifying university study.",
    sourceId: "T5-S23",
    url: "https://anabin.kmk.org/",
    sourceLabel: "anabin / KMK (official)",
  },
  {
    title: "APS is NOT required for Bangladesh",
    body: "APS applies to China, Vietnam and India only — Bangladeshi documents go through the university / uni-assist check. Any agency selling APS services for Bangladesh is a scam warning sign.",
    sourceId: "T5-S04",
    url: "https://aps-online.de/en/",
    sourceLabel: "APS official portal (CN/VN/IN only)",
  },
  {
    title: "Blocked account €11,904 — Consular Services Portal",
    body: "The German Embassy Dhaka publishes a blocked account minimum of €11,904 (€992 × 12 months) and processes student visas through the Consular Services Portal — all documents submitted online.",
    sourceId: "T5-S04",
    url: "https://dhaka.diplo.de/bd-en/service/2685884-2685884",
    sourceLabel: "German Embassy Dhaka — Study Visa (official)",
    note: "The research desk records full digital handling from 1 January 2027; the embassy page already routes applications through the portal.",
  },
  {
    title: "No apostille for Bangladesh",
    body: "Bangladesh is not in the Apostille Convention — documents follow the MoE → MoFA → German Embassy chain in the research desk's rules. Admission stage needs scans + sworn translations where needed.",
    sourceId: "T5-S20",
    url: "https://dhaka.diplo.de/bd-en/service/2713644-2713644",
    sourceLabel: "German Embassy Dhaka — Legalisation (official)",
    note: "Official status update: the embassy has SUSPENDED legalisation of Bangladeshi documents — verification runs only on request from a German authority. Re-verify the current chain at visa stage.",
  },
];

/** Feature cards on the landing page (§2 of the build spec). */
export const GERMANY_FEATURES: { title: string; body: string; href: string }[] = [
  {
    title: "Eligibility engine",
    body: "HSC-only → Studienkolleg pathway, CGPA → German grade conversion, English checks and BD status per programme.",
    href: "/germany/eligibility",
  },
  {
    title: "English rules per programme",
    body: "IELTS / TOEFL / PTE / Cambridge / Duolingo bands — and MOI country-list traps flagged programme by programme.",
    href: "/germany/programmes",
  },
  {
    title: "Deadline calendar",
    body: "Winter + Summer 2027/28 with urgency badges — early foreign-degree deadlines flagged (Fulda, JLU, Paderborn).",
    href: "/germany/deadlines",
  },
  {
    title: "Entrance & selection A–F",
    body: "No written exam, aptitude tests, TestAS/GATE/GRE, portfolios, motivation letters, NC and decision method per match.",
    href: "/germany/programmes",
  },
  {
    title: "Diploma / degree guide",
    body: "180 vs 240 ECTS, degree length rules, Modified Bavarian Formula with visible pass-grade assumptions.",
    href: "/germany/eligibility",
  },
];
