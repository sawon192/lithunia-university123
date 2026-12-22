"use client";

/**
 * Germany 2027/28 — eligibility engine UI.
 * Report structure (§4 of the spec): ordered ACTION PLAN first →
 * STRONG / GOOD / CONDITIONAL / NOT SUITABLE groups →
 * "Conditions you cannot change" → analyst disclaimer.
 */
import Link from "next/link";
import { useMemo, useState } from "react";
import { AlertTriangle, ArrowUpRight, Calculator, FileText, ListChecks, ShieldCheck } from "lucide-react";
import {
  PASS_GRADE_DEFAULT,
  PASS_GRADE_MAX,
  PASS_GRADE_MIN,
  assessGermany,
  gradeAssumption,
} from "@/lib/germany/eligibility";
import type { GermanyAssessment, GermanyMatch, GermanyProfile, GermanLevel, EnglishTest } from "@/lib/germany/eligibility";
import { BdStatusChip, StrengthBadge, UrgencyBadge } from "./de-badges";

const ENGLISH_TESTS: EnglishTest[] = ["IELTS", "TOEFL", "PTE", "Cambridge", "Duolingo", "None"];
const GERMAN_LEVELS: GermanLevel[] = ["None", "A1", "A2", "B1", "B2", "C1"];
const GROUPS = ["STRONG MATCH", "GOOD MATCH", "CONDITIONAL", "NOT SUITABLE"] as const;

export function GermanyEligibilityTool() {
  const [level, setLevel] = useState<"Bachelor" | "Master">("Bachelor");
  const [hscGpa, setHscGpa] = useState("");
  const [hscGroup, setHscGroup] = useState("");
  const [sscGpa, setSscGpa] = useState("");
  const [studyDegree, setStudyDegree] = useState("");
  const [discipline, setDiscipline] = useState("");
  const [cgpa, setCgpa] = useState("");
  const [scale, setScale] = useState<"4" | "5">("4");
  const [degreeLength, setDegreeLength] = useState<"3-year" | "4-year">("4-year");
  const [englishTest, setEnglishTest] = useState<EnglishTest>("IELTS");
  const [englishScore, setEnglishScore] = useState("");
  const [germanLevel, setGermanLevel] = useState<GermanLevel>("None");
  const [workYears, setWorkYears] = useState("0");
  const [moiTaught, setMoiTaught] = useState(false);
  const [subjectInterest, setSubjectInterest] = useState("");
  const [passGrade, setPassGrade] = useState(PASS_GRADE_DEFAULT);
  const [report, setReport] = useState<GermanyAssessment | null>(null);

  const assumption = useMemo(
    () =>
      gradeAssumption({
        level,
        englishTest,
        germanLevel,
        workYears: Number(workYears) || 0,
        passGrade,
        bdStudy: cgpa ? { degree: studyDegree || "BSc", discipline, cgpa: Number(cgpa), scale: scale === "4" ? 4 : 5, length: degreeLength } : undefined,
      }),
    [level, englishTest, germanLevel, workYears, passGrade, cgpa, studyDegree, discipline, scale, degreeLength],
  );

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const profile: GermanyProfile = {
      level,
      hscGpa: hscGpa ? Number(hscGpa) : undefined,
      hscGroup: hscGroup || undefined,
      sscGpa: sscGpa ? Number(sscGpa) : undefined,
      bdStudy: cgpa
        ? {
            degree: studyDegree || "Bachelor's degree",
            discipline: discipline || "",
            cgpa: Number(cgpa),
            scale: scale === "4" ? 4 : 5,
            length: degreeLength,
          }
        : undefined,
      englishTest,
      englishScore: englishScore ? Number(englishScore) : undefined,
      germanLevel,
      workYears: Number(workYears) || 0,
      moiTaught,
      subjectInterest: subjectInterest || undefined,
      passGrade,
    };
    setReport(assessGermany(profile));
    setTimeout(() => document.getElementById("de-report")?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  }

  return (
    <div className="pk-tool de-tool">
      <div className="pk-tool-intro de-tool-intro">
        <span className="pk-tool-kicker"><ListChecks size={13} /> Eligibility engine · Germany 2027/28</span>
        <p>
          Four hard gates, all cited: the <strong>HZB pathway gate</strong> (HSC alone is never direct HZB — Studienkolleg
          or qualifying university study), the <strong>Master grade gate</strong> (Modified Bavarian Formula with a visible
          pass-grade assumption), the <strong>English gate</strong> (per-programme minimums, MOI country lists that exclude
          Bangladesh, Duolingo only where published), and the <strong>selection gate</strong> (class A–F with exam,
          aptitude and interview badges). Every verdict is an analyst assessment — no admission or visa guarantee.
        </p>
      </div>

      <form className="pk-form" onSubmit={handleSubmit}>
        <div className="de-form-section">
          <h3><FileText size={15} /> Your profile</h3>
          <div className="pk-form-grid">
            <label className="pk-field">
              <span>Target level *</span>
              <select value={level} onChange={(e) => setLevel(e.target.value as "Bachelor" | "Master")}>
                <option value="Bachelor">Bachelor&apos;s (39 programmes)</option>
                <option value="Master">Master&apos;s (79 programmes)</option>
              </select>
            </label>
            <label className="pk-field">
              <span>SSC GPA (0–5 scale)</span>
              <input type="number" step="0.01" min="0" max="5" value={sscGpa} onChange={(e) => setSscGpa(e.target.value)} placeholder="e.g. 5.00" />
            </label>
            <label className="pk-field">
              <span>HSC GPA (0–5 scale)</span>
              <input type="number" step="0.01" min="0" max="5" value={hscGpa} onChange={(e) => setHscGpa(e.target.value)} placeholder="e.g. 4.80" />
            </label>
            <label className="pk-field">
              <span>HSC group / stream</span>
              <select value={hscGroup} onChange={(e) => setHscGroup(e.target.value)}>
                <option value="">Not specified</option>
                <option value="Science">Science</option>
                <option value="Commerce">Commerce / Business</option>
                <option value="Humanities">Humanities</option>
                <option value="Medical">Medical</option>
              </select>
              <small>Decides the Studienkolleg Kurs recommendation (T/W/M/G).</small>
            </label>
          </div>
        </div>

        <div className="de-form-section">
          <h3><Calculator size={15} /> Bangladeshi university study <em>(for Master&apos;s or subject-restricted HZB)</em></h3>
          <div className="pk-form-grid">
            <label className="pk-field">
              <span>Degree title</span>
              <input value={studyDegree} onChange={(e) => setStudyDegree(e.target.value)} placeholder="e.g. BSc in Computer Science" />
            </label>
            <label className="pk-field">
              <span>Discipline</span>
              <input value={discipline} onChange={(e) => setDiscipline(e.target.value)} placeholder="e.g. Computer Science" />
            </label>
            <label className="pk-field">
              <span>CGPA</span>
              <input type="number" step="0.01" min="0" max={scale} value={cgpa} onChange={(e) => setCgpa(e.target.value)} placeholder="e.g. 3.70" />
            </label>
            <label className="pk-field">
              <span>CGPA scale</span>
              <select value={scale} onChange={(e) => setScale(e.target.value as "4" | "5")}>
                <option value="4">4.00 maximum (BUP-style)</option>
                <option value="5">5.00 maximum (DU-style)</option>
              </select>
            </label>
            <label className="pk-field">
              <span>Degree length</span>
              <select value={degreeLength} onChange={(e) => setDegreeLength(e.target.value as "3-year" | "4-year")}>
                <option value="4-year">4-year (240 ECTS-equivalent)</option>
                <option value="3-year">3-year (180 ECTS-equivalent)</option>
              </select>
              <small>Checked against published 180 vs 240 ECTS rules.</small>
            </label>
          </div>
        </div>

        <div className="de-form-section">
          <h3><ShieldCheck size={15} /> English, German, experience</h3>
          <div className="pk-form-grid">
            <label className="pk-field">
              <span>English test</span>
              <select value={englishTest} onChange={(e) => setEnglishTest(e.target.value as EnglishTest)}>
                {ENGLISH_TESTS.map((t) => (
                  <option key={t} value={t}>{t === "None" ? "No test yet" : t}</option>
                ))}
              </select>
            </label>
            <label className="pk-field">
              <span>Overall score</span>
              <input
                type="number"
                step="0.5"
                value={englishScore}
                onChange={(e) => setEnglishScore(e.target.value)}
                disabled={englishTest === "None"}
                placeholder={englishTest === "IELTS" ? "e.g. 6.5" : englishTest === "TOEFL" ? "e.g. 80" : "score"}
              />
            </label>
            <label className="pk-field">
              <span>German level</span>
              <select value={germanLevel} onChange={(e) => setGermanLevel(e.target.value as GermanLevel)}>
                {GERMAN_LEVELS.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </label>
            <label className="pk-field">
              <span>Work experience (years)</span>
              <input type="number" step="1" min="0" max="15" value={workYears} onChange={(e) => setWorkYears(e.target.value)} />
            </label>
            <label className="pk-field">
              <span>Subject interest (optional)</span>
              <input value={subjectInterest} onChange={(e) => setSubjectInterest(e.target.value)} placeholder="e.g. computer science, business" />
              <small>Filters the report to relevant programmes; falls back to all.</small>
            </label>
            <label className="de-check">
              <input type="checkbox" checked={moiTaught} onChange={(e) => setMoiTaught(e.target.checked)} />
              My previous qualification was taught in English (MOI)
              <small>Counted only where the programme publishes MOI acceptance — country lists excluding Bangladesh are flagged.</small>
            </label>
          </div>
        </div>

        <div className="de-form-section">
          <h3><Calculator size={15} /> Grade conversion assumption</h3>
          <div className="de-pass-grade">
            <label className="pk-field">
              <span>Pass-grade assumption: {passGrade.toFixed(2)}</span>
              <input
                type="range"
                min={PASS_GRADE_MIN}
                max={PASS_GRADE_MAX}
                step={0.05}
                value={passGrade}
                onChange={(e) => setPassGrade(Number(e.target.value))}
              />
              <small>
                Modified Bavarian Formula: German = 1 + 3 × (max − obtained) ÷ (max − pass). Range{" "}
                {PASS_GRADE_MIN.toFixed(2)}–{PASS_GRADE_MAX.toFixed(2)}, default {PASS_GRADE_DEFAULT.toFixed(2)} — never converted silently.
              </small>
            </label>
            <div className="de-pass-preview">
              {cgpa ? (
                <>
                  <strong>
                    CGPA {Number(cgpa).toFixed(2)}/{scale}.00 → German ≈{" "}
                    {(1 + (3 * (Number(scale) - Number(cgpa))) / (Number(scale) - passGrade)).toFixed(1)}
                  </strong>
                  <small>{assumption}</small>
                </>
              ) : (
                <small>Enter your CGPA to preview the conversion — the assumption stays visible in the report.</small>
              )}
            </div>
          </div>
        </div>

        <div className="pk-form-actions">
          <button type="submit" className="button button-primary">Generate my assessment</button>
          <span className="de-form-note">Assessment only — no admission or visa guarantee.</span>
        </div>
      </form>

      {report && <GermanyReport report={report} level={level} />}
    </div>
  );
}

function GermanyReport({ report, level }: { report: GermanyAssessment; level: "Bachelor" | "Master" }) {
  const counts = Object.fromEntries(
    GROUPS.map((g) => [g, report.groups.find((x) => x.strength === g)?.matches.length ?? 0]),
  ) as Record<(typeof GROUPS)[number], number>;

  return (
    <section className="pk-report de-report" id="de-report" aria-live="polite">
      <div className="pk-report-head">
        <span className="section-kicker"><span>04</span> Your analyst report</span>
        <h2>Your path to <em>Germany</em> {level === "Bachelor" ? "Bachelor's" : "Master&apos;s"} programmes</h2>
        <p className="pk-report-sub">{report.disclaimer}</p>
        <div className="pk-report-counts">
          <span className="de-count-strong">{counts["STRONG MATCH"]} strong</span>
          <span className="de-count-good">{counts["GOOD MATCH"]} good</span>
          <span className="de-count-conditional">{counts["CONDITIONAL"]} conditional</span>
          <span className="de-count-fail">{counts["NOT SUITABLE"]} not suitable</span>
        </div>
      </div>

      <div className="de-action-plan">
        <h3><ListChecks size={16} /> Ordered action plan</h3>
        <ol>
          {report.actionPlan.map((step) => (
            <li key={step.step}>
              <strong>
                {step.step}. {step.title}
              </strong>
              <p>{step.detail}</p>
            </li>
          ))}
        </ol>
      </div>

      <div className="de-groups">
        {report.groups.map((group, gi) => (
          <details className="de-group" key={group.strength} open={gi < 3 && group.matches.length > 0}>
            <summary>
              <StrengthBadge strength={group.strength} />
              <span>
                {group.matches.length} programme{group.matches.length === 1 ? "" : "s"}
              </span>
            </summary>
            {group.matches.length === 0 ? (
              <p className="de-empty">No programmes in this group for your profile.</p>
            ) : (
              <div className="de-match-list">
                {group.matches.map((m) => (
                  <MatchCard key={m.programme.id} match={m} />
                ))}
              </div>
            )}
          </details>
        ))}
      </div>

      <div className="de-cannot-change">
        <h3><AlertTriangle size={16} /> Conditions you cannot change</h3>
        <ul>
          {report.conditionsYouCannotChange.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
        <p className="de-assumption-line">{report.gradeAssumptionText}</p>
      </div>

      <p className="pk-report-foot">
        <ShieldCheck size={16} />
        <span>
          <em>Analyst assessment only — no admission or visa guarantee.</em> Every requirement above links to an official
          university or public source. Re-verify before you pay or apply. Verified 2026-11-17.
        </span>
      </p>
    </section>
  );
}

function MatchCard({ match }: { match: GermanyMatch }) {
  const p = match.programme;
  return (
    <article className={`de-match de-match-${match.strength === "STRONG MATCH" ? "strong" : match.strength === "GOOD MATCH" ? "good" : match.strength === "CONDITIONAL" ? "cond" : "fail"}`}>
      <div className="de-match-head">
        <div>
          <h4>
            <Link href={`/germany/universities/${p.id.split("--")[0]}`}>{p.name}</Link>
          </h4>
          <small>
            {p.uniShort} · {p.degree || p.level} {p.subject ? `· ${p.subject}` : ""}
          </small>
        </div>
        <StrengthBadge strength={match.strength} />
      </div>

      <div className="de-match-meta">
        <BdStatusChip status={match.bdStatus} />
        {match.selection.noExamBadge && <span className="de-chip de-chip-ok">No written/technical entrance exam</span>}
        {match.selection.flags.map((f) => (
          <span key={f} className="de-chip de-chip-info">{f}</span>
        ))}
        <span className="de-chip de-chip-pending">{match.selection.selClass}</span>
      </div>

      <div className="de-match-grid">
        <div>
          <span className="de-match-label">English</span>
          <p className={match.english.met ? "is-met" : "is-short"}>{match.english.detail}</p>
        </div>
        <div>
          <span className="de-match-label">Grade conversion</span>
          <p>{match.grade.detail}</p>
        </div>
        {match.pathway && (
          <div className="de-match-pathway">
            <span className="de-match-label">HZB pathway</span>
            <p>{match.pathway}</p>
          </div>
        )}
        <div>
          <span className="de-match-label">Next deadline</span>
          <p>
            {match.nextDeadline ? (
              <>
                <strong>{match.nextDeadline.label}</strong>{" "}
                <UrgencyBadge urgency={match.nextDeadline.urgency} />
                <br />
                <small>{p.deadlineWinter ?? p.intlDeadline ?? p.deadlineSummer}</small>
              </>
            ) : (
              <span className="de-chip de-chip-pending">Not Published</span>
            )}
          </p>
        </div>
        <div>
          <span className="de-match-label">Fees</span>
          <p>
            <strong>{p.tuition.split(/[(;]/)[0]}</strong>
            <br />
            <small>Contribution: {(p.semContrib ?? "Not Published").split(/[(;]/)[0]} · {p.appFee}</small>
          </p>
        </div>
      </div>

      {match.conditions.length > 0 && (
        <ul className="de-match-conditions">
          {match.conditions.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      )}
      {match.blockers.length > 0 && (
        <ul className="de-match-blockers">
          {match.blockers.map((b) => (
            <li key={b}>{b}</li>
          ))}
        </ul>
      )}

      <a className="de-source-link" href={p.url1} target="_blank" rel="noreferrer">
        Official source <ArrowUpRight size={12} />
      </a>
    </article>
  );
}
