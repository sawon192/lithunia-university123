import { assessProfile, verdictLabels } from "@/lib/eligibility";
import type { StudentProfile } from "@/lib/eligibility";
import { buildActionPlan, categoryLabels, planHeadline } from "@/lib/action-plan";
import { classifyRequirement } from "@/lib/action-plan";
import { aiConfigured, generateNarrative, verifyNarrative } from "@/lib/ai-narrative";
import type { NarrativeInput } from "@/lib/ai-narrative";
import { qualificationSummary, assessmentSummary } from "@/lib/student-profile";
import { clientIp, rateLimit } from "@/lib/rate-limit";

/**
 * Counsellor-style briefing for a finished assessment.
 *
 * The browser posts the student profile only. The server re-runs the engine, so
 * a client can never feed the model a verdict it did not compute, and the fact
 * sheet the model sees is always the same data the report shows.
 */
export const runtime = "nodejs";

function toFactSheet(profile: StudentProfile): { input: NarrativeInput; totalOpen: number } {
  const rows = assessProfile(profile);
  const plan = buildActionPlan(rows);

  const open = rows.filter((row) => row.verdict === "conditional" || row.verdict === "unverified");

  // qualificationSummary already renders "Name (Stream) · grade · passed year",
  // so the stream must not be appended here as well.
  const qualifications = (profile.qualifications ?? []).map((item) => qualificationSummary(item)).filter(Boolean);

  const profileLines = [
    `Intended level: ${profile.level === "Master" ? "Master's" : "Bachelor's"}`,
    `Country of education: ${profile.educationCountry}`,
    `Qualifications: ${qualifications.length ? qualifications.join("; ") : "none recorded"}`,
    `Assessments: ${(profile.assessments ?? []).map(assessmentSummary).join("; ") || "none recorded"}`,
    `English evidence: ${
      profile.englishTest === "none"
        ? "no test recorded"
        : profile.englishTest === "moi"
          ? "Medium of Instruction only"
          : `${profile.englishTest.toUpperCase()} ${profile.englishScore ?? "(score not recorded)"}`
    }`,
    `Subject interest: ${profile.subject || "not stated"}`,
  ];

  const counts = rows.reduce<Record<string, number>>((acc, row) => {
    acc[row.verdict] = (acc[row.verdict] ?? 0) + 1;
    return acc;
  }, {});

  const tallyLines = Object.entries(counts).map(
    ([verdict, count]) => `${count} ${verdictLabels[verdict as keyof typeof verdictLabels].toLowerCase()}`
  );

  const eligibleLines = rows
    .filter((row) => row.verdict === "eligible")
    .map((row) => `${row.institution.name} (${row.institution.category})`);

  const nameOf = new Map(rows.map((row) => [row.institution.slug, row.institution.name]));

  const planLines = plan.steps.slice(0, 6).map((step, index) => {
    const names = step.institutions.slice(0, 4).map((slug) => nameOf.get(slug) ?? slug).join(", ");
    const more = step.institutions.length > 4 ? ` and ${step.institutions.length - 4} more` : "";
    return `${index + 1}. ${categoryLabels[step.category]}: affects ${step.institutions.length} institutions (${names}${more})${step.unlocks > 0 ? ` — last requirement for ${step.unlocks}` : ""}`;
  });

  const caveatLines = plan.caveats.details.slice(0, 8);

  return {
    input: {
      eligibleCount: rows.filter((row) => row.verdict === "eligible").length,
      unverifiedCount: rows.filter((row) => row.verdict === "unverified").length,
      profileLines,
      tallyLines,
      planLines,
      eligibleLines,
      caveatLines,
      headline: planHeadline(plan, open.length),
    },
    totalOpen: open.length,
  };
}

export async function POST(request: Request) {
  const limit = rateLimit(`narrative:${clientIp(request)}`, 8, 60_000);
  if (!limit.allowed) {
    return Response.json(
      { ok: false, reason: "rate-limited" },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } }
    );
  }

  if (!aiConfigured()) {
    // Not an error: the deterministic report stands on its own.
    return Response.json({ ok: false, reason: "not-configured" }, { status: 200 });
  }

  let profile: StudentProfile;
  try {
    profile = (await request.json()) as StudentProfile;
  } catch {
    return Response.json({ ok: false, reason: "bad-request" }, { status: 400 });
  }

  const { input } = toFactSheet(profile);
  const narrative = await generateNarrative(input);

  if (!narrative) {
    return Response.json({ ok: false, reason: "unavailable" }, { status: 200 });
  }

  const check = verifyNarrative(narrative, input);
  if (!check.ok) {
    // Never show prose that contradicts the engine.
    console.warn("narrative rejected", { problems: check.problems });
    return Response.json({ ok: false, reason: "rejected" }, { status: 200 });
  }

  return Response.json({ ok: true, narrative }, { headers: { "Cache-Control": "no-store" } });
}

/** Lets the report decide whether to offer the AI briefing at all. */
export async function GET() {
  return Response.json(
    { configured: aiConfigured() },
    { headers: { "Cache-Control": "no-store" } }
  );
}

// Keep the classifier referenced so an unused-import lint never strips the
// taxonomy this route depends on for the caveat split.
void classifyRequirement;
