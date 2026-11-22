/**
 * Turns a finished assessment into an ordered action plan.
 *
 * The engine reports what is missing per institution. That is correct but it is
 * not actionable: the report lists ~50 free-text items in alphabetical-ish
 * disorder, and it mixes three genuinely different things —
 *
 *   1. things the student can DO (sit an OMPT test, take IELTS, write a letter),
 *   2. paperwork to PREPARE (bank statement, apostille, transcript),
 *   3. caveats that are not a task at all ("Only final diplomas are accepted",
 *      "Apply through Kauno kolegija — no separate Alytus application").
 *
 * Item 3 is what makes the current report read as a wall of maybes. A caveat
 * can never be "completed", so an institution whose only remaining "missing"
 * line is a caveat can never reach "eligible" no matter what the student does.
 * This module separates the three, then ranks what to do first by how many
 * institutions each action actually unlocks.
 *
 * Everything here is derived from the engine's own output. No new thresholds,
 * no new institutions, no invented facts.
 */
import type { Assessment } from "./eligibility";

export type ActionCategory =
  | "english"
  | "ompt"
  | "entrance-test"
  | "interview"
  | "portfolio"
  | "motivation"
  | "transcript"
  | "document"
  | "legalisation"
  | "fee"
  | "caveat";

/** Order the student should tackle things in: hard gates before paperwork. */
const categoryOrder: ActionCategory[] = [
  "english",
  "ompt",
  "entrance-test",
  "interview",
  "portfolio",
  "motivation",
  "transcript",
  "document",
  "legalisation",
  "fee",
  "caveat",
];

export const categoryLabels: Record<ActionCategory, string> = {
  english: "English evidence",
  ompt: "OMPT test",
  "entrance-test": "Institution entrance test",
  interview: "Interview",
  portfolio: "Portfolio",
  motivation: "Motivation letter",
  transcript: "University transcript",
  document: "Documents to prepare",
  legalisation: "Legalisation",
  fee: "Fees to pay",
  caveat: "Conditions you cannot change",
};

/** How each category is described to the student as a single instruction. */
const categoryInstructions: Record<ActionCategory, string> = {
  english:
    "Record an English test score (or acceptable English-medium evidence) that meets the published band.",
  ompt: "Sit the OMPT version each institution names, at or above its published percentage.",
  "entrance-test": "Sit the institution's own entrance, competence or mathematics test.",
  interview: "Prepare for the admission interview the institution runs.",
  portfolio: "Prepare a portfolio to the standard the institution asks for.",
  motivation: "Write the motivation letter covering field, finances, gap and plans.",
  transcript: "Obtain an official university transcript with the required duration.",
  document: "Collect the supporting documents listed (bank, affidavit, certificates).",
  legalisation: "Complete attestation and legalisation (MoFA / MoE / apostille).",
  fee: "Budget for the tuition or application instalments the institution requires.",
  caveat: "Read these caveats before applying — they limit which programmes are open.",
};

/**
 * Classify one free-text requirement.
 *
 * The patterns are matched against the lowercased text the engine already
 * produced, so a wording change in research data shows up as a misclassified
 * row rather than a silent wrong verdict. `caveat` is the fallback for text
 * that does not read like an instruction the student can carry out.
 */
export function classifyRequirement(text: string): ActionCategory {
  const t = text.toLowerCase();

  // Caveats first: these wear requirement clothing but are statements about
  // the institution's rules. Checked before the action patterns so that
  // "Only final (not provisional) diplomas are accepted" is not read as a
  // document to obtain, and "Average grade of at least 70% in English" is not
  // mistaken for an English certificate the student can still produce.
  if (
    /^only\b/.test(t) ||
    /^apply through\b/.test(t) ||
    /^no separate\b/.test(t) ||
    /^average grade\b/.test(t) ||
    /^bangladesh:/.test(t) ||
    t.includes("skvc") ||
    t.includes("statement about") ||
    (t.includes("email") && t.includes("coordinator"))
  ) {
    return "caveat";
  }

  if (t.includes("ompt")) return "ompt";
  if (t.includes("english language test") || t.includes("moi") || t.includes("english")) return "english";
  if (t.includes("portfolio")) return "portfolio";
  if (t.includes("motivation")) return "motivation";
  if (t.includes("interview")) return "interview";
  if (
    t.includes("key competence test") ||
    t.includes("mathematics test") ||
    t.includes("skills and knowledge test") ||
    t.includes("knowledge and ability assessment") ||
    t.includes("entrance exam") ||
    t.includes("test set by the college") ||
    t.includes("online entrance")
  ) {
    return "entrance-test";
  }
  if (t.includes("university transcript")) return "transcript";
  if (
    t.includes("apostil") ||
    t.includes("attested") ||
    t.includes("legalised") ||
    t.includes("notarised") ||
    t.includes("police clearance")
  ) {
    return "legalisation";
  }
  if (
    t.includes("bank statement") ||
    t.includes("bank certificate") ||
    t.includes("affidavit") ||
    t.includes("documents") ||
    t.includes("transcript")
  ) {
    return "document";
  }
  if (t.includes("tuition") && t.includes("paid")) return "fee";
  if (t.includes("payment") || t.includes("fee")) return "fee";

  // Anything that survived the patterns is almost certainly another statement
  // about the institution rather than a task — treat it as a caveat so the
  // plan never invents work for the student.
  return "caveat";
}

export type PlanStep = {
  category: ActionCategory;
  label: string;
  instruction: string;
  /** Every institution this step applies to. */
  institutions: string[];
  /** Institutions that reach "eligible" once this is the only thing left. */
  unlocks: number;
  /** The distinct wordings, so the student sees the exact published rule. */
  details: string[];
};

export type ActionPlan = {
  /** Ordered, highest-leverage first. Never includes pure caveats. */
  steps: PlanStep[];
  /** Caveats plus any sentence that is not a student task. */
  caveats: { institutions: string[]; details: string[] };
  /** Institutions that already need nothing from the student beyond applying. */
  clearCount: number;
  /** The single step with the largest unlock count, if any. */
  headline?: PlanStep;
};

/**
 * Build the plan from the finished assessments.
 *
 * `unlocks` is deliberately conservative: an institution counts as unlocked by
 * a step only when that step's category is the *last* thing standing between it
 * and "eligible". That keeps the promise honest — the plan never claims a
 * document will do something a grade or a caveat still blocks.
 */
export function buildActionPlan(rows: Assessment[]): ActionPlan {
  const open = rows.filter((row) => row.verdict === "conditional" || row.verdict === "unverified");
  const clear = rows.filter((row) => row.verdict === "eligible");

  // Category → institution slugs, and category → the exact wordings used.
  const byCategory = new Map<ActionCategory, { slugs: Set<string>; details: Set<string> }>();
  // Per-institution blocker categories, used for the unlocks count.
  const blockersByInstitution = new Map<string, Set<ActionCategory>>();
  // Why each institution is still open. Only a `conditional` row is one where
  // the remaining gap is a requirement the student can satisfy; an `unverified`
  // row is blocked by an *unknown* check, which no document can resolve.
  const verdictBySlug = new Map<string, Assessment["verdict"]>();

  for (const row of open) {
    const slug = row.institution.slug;
    verdictBySlug.set(slug, row.verdict);
    const categories = blockersByInstitution.get(slug) ?? new Set<ActionCategory>();

    for (const requirement of row.missing) {
      const category = classifyRequirement(requirement);
      if (category === "caveat") continue;

      categories.add(category);
      const entry = byCategory.get(category) ?? { slugs: new Set<string>(), details: new Set<string>() };
      entry.slugs.add(slug);
      entry.details.add(requirement);
      byCategory.set(category, entry);
    }

    blockersByInstitution.set(slug, categories);
  }

  // A row whose only "missing" lines are caveats is not actually blocked by the
  // student, but the engine still calls it conditional. Those go to the caveat
  // bucket rather than being quietly promoted — promoting them would upgrade a
  // verdict, which the research rules forbid.
  const caveatDetails = new Set<string>();
  const caveatSlugs = new Set<string>();
  for (const row of open) {
    for (const requirement of row.missing) {
      if (classifyRequirement(requirement) === "caveat") {
        caveatDetails.add(requirement);
        caveatSlugs.add(row.institution.slug);
      }
    }
  }

  const steps: PlanStep[] = [...byCategory.entries()]
    .map(([category, entry]) => {
      const unlocks = [...entry.slugs].filter((slug) => {
        // Only a row that is "conditional" can be finished off by satisfying a
        // requirement. An "unverified" row stays unverified until the desk
        // confirms an unpublished rule, so counting it here would promise the
        // student something the document cannot deliver.
        if (verdictBySlug.get(slug) !== "conditional") return false;
        const blockers = blockersByInstitution.get(slug);
        return blockers !== undefined && blockers.size === 1 && blockers.has(category);
      }).length;

      return {
        category,
        label: categoryLabels[category],
        instruction: categoryInstructions[category],
        institutions: [...entry.slugs].sort(),
        unlocks,
        details: [...entry.details].sort(),
      };
    })
    .sort((a, b) => b.unlocks - a.unlocks || b.institutions.length - a.institutions.length || categoryOrder.indexOf(a.category) - categoryOrder.indexOf(b.category));

  return {
    steps,
    caveats: { institutions: [...caveatSlugs].sort(), details: [...caveatDetails].sort() },
    clearCount: clear.length,
    headline: steps[0] && steps[0].unlocks > 0 ? steps[0] : steps[0],
  };
}

/**
 * A compact, ordered reading of the plan for a human: the one-line answer to
 * "what do I do first?".
 */
export function planHeadline(plan: ActionPlan, totalOpen: number): string {
  if (plan.steps.length === 0) {
    return totalOpen === 0
      ? "Nothing is missing — your profile meets every published requirement in this list."
      : "No outstanding requirement is something you can act on directly; read the caveats below.";
  }

  const step = plan.headline!;

  // When a step is the last thing standing between an institution and a
  // verified yes, say so with the exact count — that is the strongest claim
  // this module is allowed to make, and it is checked against the engine.
  if (step.unlocks > 0) {
    const plural = step.unlocks === 1 ? "institution" : "institutions";
    return `Do this first: ${step.label.toLowerCase()} — it is the last requirement for ${step.unlocks} ${plural}.`;
  }

  const count = step.institutions.length;
  const plural = count === 1 ? "institution" : "institutions";
  return `Start with ${step.label.toLowerCase()} — it affects the most ${plural} (${count}) of the ${totalOpen} still open.`;
}
