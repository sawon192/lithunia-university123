/**
 * AI narrative layer for the eligibility report.
 *
 * Scope, decided with the user: the AI **explains** the deterministic result.
 * It never decides eligibility, never introduces a threshold, and never sees a
 * number it could contradict. The server builds a fact sheet from the engine's
 * own output, the model writes prose about it, and the prose is discarded
 * unless it survives the checks in `verifyNarrative`.
 *
 * Why the split matters: the whole site rests on "sourced facts only, unknown
 * never upgrades". A model that chose verdicts would invent thresholds and
 * quietly break that promise. A model that only *writes up* a verdict cannot.
 */

export type NarrativeInput = {
  /** Counts straight from the engine, so the guard rails can check claims. */
  eligibleCount: number;
  unverifiedCount: number;
  /** Who the student is, in the engine's own words. */
  profileLines: string[];
  /** One line per verdict bucket, counts included. */
  tallyLines: string[];
  /** The deterministic action plan, already ordered. */
  planLines: string[];
  /** Institutions that are already a verified yes. */
  eligibleLines: string[];
  /** Caveats the student cannot act on. */
  caveatLines: string[];
  /** The headline computed without AI, so the model can riff on it verbatim. */
  headline: string;
};

export const NARRATIVE_SYSTEM_PROMPT = `You are a senior Lithuania admissions counsellor at Go Abroad BD, writing a short briefing for a Bangladeshi student.

You will be given a FACT SHEET produced by a deterministic eligibility engine that checks the student against officially published admission rules. Your job is ONLY to explain that result clearly and motivate the next actions.

ABSOLUTE RULES — breaking any of these makes the output useless:
1. Never invent a number, threshold, deadline, fee, or requirement that is not in the fact sheet.
2. Never change a verdict. An institution the fact sheet calls "unverified" must never be described as eligible, likely, or safe. An "unverified" institution means the official rule could not be confirmed — say that plainly.
3. Never present OMPT silence as an exemption. If an institution is silent on OMPT, that is NOT a waiver.
4. Never convert a Bangladesh GPA/CGPA into a percentage or another country's scale.
5. Never promise admission. Final decisions belong to the institution.
6. Use only institutions named in the fact sheet.

STYLE:
- Write directly to the student as "you". Warm, concrete, no hype, no exclamation marks.
- Short paragraphs. No markdown headings, no bullet lists, no bold. Plain prose only.
- 180 to 260 words. This is a briefing, not an essay.
- Open with the single most useful true sentence about their situation.
- Then explain what actually stands between them and a yes, in the order of the action plan.
- Close with what to do in the next seven days.
- If the honest answer is "most of your options are unverified rather than blocked", say exactly that instead of pretending there is a clear yes.`;

/** Build the user message: the fact sheet, fenced so the model cannot mistake it for instructions. */
export function buildNarrativePrompt(input: NarrativeInput): string {
  const section = (title: string, lines: string[]) =>
    lines.length === 0 ? `${title}:\n(none)` : `${title}:\n${lines.map((line) => `- ${line}`).join("\n")}`;

  return [
    "FACT SHEET — the only facts you may use:",
    "",
    section("STUDENT PROFILE", input.profileLines),
    "",
    section("VERDICT COUNTS", input.tallyLines),
    "",
    section("READY TO APPLY (verified yes)", input.eligibleLines),
    "",
    section("ACTION PLAN, in priority order", input.planLines),
    "",
    section("CAVEATS (cannot be changed by the student)", input.caveatLines),
    "",
    `ENGINE HEADLINE (restate its substance in your own words): ${input.headline}`,
    "",
    "Write the briefing now. Plain prose, 180-260 words, addressed to the student.",
  ].join("\n");
}

/* ── Guard rails ─────────────────────────────────────────────────────── */

/**
 * Numbers the narrative is allowed to contain.
 *
 * Any other number in the prose is either a hallucinated threshold or a real
 * one the fact sheet did not authorise, and both are unacceptable in a
 * document a student will act on. Years, counts and euro amounts from the fact
 * sheet are allowed because they are quoted, not invented.
 */
export function extractNumbers(text: string): string[] {
  return (text.match(/\d+(?:[.,]\d+)?/g) ?? []).map((value) => value.replace(",", "."));
}

export type NarrativeCheck = { ok: boolean; problems: string[] };

/**
 * Refuse a narrative that contradicts the engine.
 *
 * Deliberately conservative: it is better to show the deterministic report than
 * a fluent paragraph that quietly upgrades a "unverified" institution.
 */
export function verifyNarrative(narrative: string, input: NarrativeInput): NarrativeCheck {
  const problems: string[] = [];
  const text = narrative.trim();
  const lower = text.toLowerCase();

  if (text.length < 120) problems.push("too short to be a briefing");

  // Every number must already appear in the fact sheet.
  const allowed = new Set<string>();
  for (const line of [...input.profileLines, ...input.tallyLines, ...input.planLines, ...input.eligibleLines, ...input.caveatLines, input.headline]) {
    for (const value of extractNumbers(line)) allowed.add(value);
  }
  for (const value of extractNumbers(text)) {
    if (!allowed.has(value) && value.length > 1) problems.push(`unsourced figure "${value}"`);
  }

  // An unverified institution must never be sold as a yes.
  const upgradeWords = /\b(eligible|guaranteed|you will get in|you can definitely|sure to be accepted|safe bet|no risk)\b/;
  for (const line of input.caveatLines) {
    const name = line.split("—")[0].trim().toLowerCase();
    if (name.length > 4 && lower.includes(name) && upgradeWords.test(lower)) {
      problems.push(`caveat institution described as eligible: ${name}`);
    }
  }

  // When the engine found no verified yes, the prose must not manufacture one.
  // "You are eligible" is a verdict, and only the engine may issue a verdict.
  if (input.eligibleCount === 0) {
    const selfAssurance =
      /\b(you are|you're|you will be|you'll be)\b[^.]{0,40}\b(eligible|guaranteed|accepted|admitted)\b|\bguaranteed (a )?(place|offer|admission)\b|\bwill (be )?(definitely )?(accepted|admitted)\b/;
    if (selfAssurance.test(lower)) {
      problems.push("claims eligibility the engine did not find");
    }
  }

  // And it must not describe a list with unverified rows as settled.
  if (input.unverifiedCount > 0 && /\b(all|every)\b[^.]{0,30}\b(confirmed|verified|settled|safe)\b/.test(lower)) {
    problems.push("describes unverified options as confirmed");
  }

  // The model must not treat OMPT silence as a waiver.
  if (/\bompt\b/.test(lower) && /(not required|waived|exempt|no need)/.test(lower)) {
    problems.push("OMPT described as waived or not required");
  }

  return { ok: problems.length === 0, problems: [...new Set(problems)] };
}

/* ── OpenAI call ─────────────────────────────────────────────────────── */

export function aiConfigured(): boolean {
  return Boolean(process.env.OPENAI_API_KEY);
}

type OpenAiChat = {
  choices?: { message?: { content?: string } }[];
  error?: { message?: string };
};

/**
 * Ask OpenAI for the briefing. Returns `null` on any failure so the caller can
 * fall back to the deterministic report — an AI outage must never take the
 * eligibility check down with it.
 */
export async function generateNarrative(input: NarrativeInput, timeoutMs = 20_000): Promise<string | null> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    // OPENAI_BASE_URL exists so a proxy or a regional endpoint can be used
    // without a code change; it defaults to OpenAI's own API.
    const base = (process.env.OPENAI_BASE_URL ?? "https://api.openai.com/v1").replace(/\/$/, "");
    const response = await fetch(`${base}/chat/completions`, {
      method: "POST",
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
        temperature: 0.4,
        max_tokens: 600,
        messages: [
          { role: "system", content: NARRATIVE_SYSTEM_PROMPT },
          { role: "user", content: buildNarrativePrompt(input) },
        ],
      }),
    });

    if (!response.ok) return null;

    const data = (await response.json()) as OpenAiChat;
    const content = data.choices?.[0]?.message?.content?.trim();
    return content && content.length > 0 ? content : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
