"use client";

import { PkStatusBadge } from "@/components/pk-status-badge";
import { ArrowUpRight, BadgeCheck, Download, Printer, Sparkles, TriangleAlert } from "lucide-react";
import { useMemo, useState } from "react";
import { AQSA_HAQ, AQSA_TARGETS, assessPkProfile } from "@/lib/pakistan/eligibility";
import type { PkAssessment, PkStudentProfile, PkVerdict } from "@/lib/pakistan/types";

const VERDICT_LABEL: Record<PkVerdict, string> = {
  Eligible: "Eligible",
  "Conditionally Eligible": "Conditionally Eligible",
  "Not Eligible": "Not Eligible",
  "Pending University Confirmation": "Pending University Confirmation",
};

const VERDICT_CLASS: Record<PkVerdict, string> = {
  Eligible: "pk-verdict-eligible",
  "Conditionally Eligible": "pk-verdict-conditional",
  "Not Eligible": "pk-verdict-failed",
  "Pending University Confirmation": "pk-verdict-pending",
};

interface FormState {
  name: string;
  nationality: string;
  sscPercent: string;
  hsscPercent: string;
  hsscGroup: string;
  sscPassYear: string;
  hsscPassYear: string;
  bachelorCgpa: string;
  bachelorPercent: string;
  degreeSubject: string;
  englishTest: string;
  englishScore: string;
  level: "Bachelor" | "Master";
  subject: string;
  gapYears: string;
}

const EMPTY_FORM: FormState = {
  name: "",
  nationality: "Pakistan",
  sscPercent: "",
  hsscPercent: "",
  hsscGroup: "",
  sscPassYear: "",
  hsscPassYear: "",
  bachelorCgpa: "",
  bachelorPercent: "",
  degreeSubject: "",
  englishTest: "",
  englishScore: "",
  level: "Bachelor",
  subject: "",
  gapYears: "",
};

function num(value: string): number | undefined {
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function toProfile(form: FormState): PkStudentProfile {
  return {
    name: form.name.trim() || "Unnamed applicant",
    nationality: form.nationality.trim() || "Pakistan",
    sscPercent: num(form.sscPercent),
    hsscPercent: num(form.hsscPercent),
    hsscGroup: form.hsscGroup.trim() || undefined,
    sscPassYear: num(form.sscPassYear),
    hsscPassYear: num(form.hsscPassYear),
    bachelorCgpa: num(form.bachelorCgpa),
    bachelorPercent: num(form.bachelorPercent),
    degreeSubject: form.degreeSubject.trim() || undefined,
    englishTest: form.englishTest.trim() || undefined,
    englishScore: num(form.englishScore),
    level: form.level,
    subject: form.subject.trim() || undefined,
    gapYears: num(form.gapYears),
  };
}

function csvCell(value: string): string {
  let text = value.replace(/"/g, '""');
  if (/^[=\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text}"`;
}

function Field({
  label,
  name,
  value,
  onChange,
  type = "text",
  placeholder,
  note,
  options,
}: {
  label: string;
  name: keyof FormState;
  value: string;
  onChange: (name: keyof FormState, value: string) => void;
  type?: string;
  placeholder?: string;
  note?: string;
  options?: { value: string; label: string }[];
}) {
  return (
    <label className="pk-field">
      <span>{label}</span>
      {options ? (
        <select name={name} value={value} onChange={(e) => onChange(name, e.target.value)}>
          {options.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      ) : (
        <input
          name={name}
          type={type}
          inputMode={type === "number" ? "decimal" : undefined}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(name, e.target.value)}
        />
      )}
      {note && <small>{note}</small>}
    </label>
  );
}

export function PkEligibilityTool() {
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [profile, setProfile] = useState<PkStudentProfile | null>(null);
  const [showReport, setShowReport] = useState(false);

  const assessments = useMemo(() => (profile ? assessPkProfile(profile) : []), [profile]);

  const summary = useMemo(() => {
    const counts: Record<PkVerdict, number> = {
      Eligible: 0,
      "Conditionally Eligible": 0,
      "Not Eligible": 0,
      "Pending University Confirmation": 0,
    };
    assessments.forEach((a) => (counts[a.verdict] += 1));
    return counts;
  }, [assessments]);

  const ordered = useMemo(() => {
    const rank: Record<PkVerdict, number> = {
      Eligible: 0,
      "Conditionally Eligible": 1,
      "Pending University Confirmation": 2,
      "Not Eligible": 3,
    };
    return assessments
      .slice()
      .sort((a, b) => (b.priority ? 1 : 0) - (a.priority ? 1 : 0) || rank[a.verdict] - rank[b.verdict]);
  }, [assessments]);

  function update(name: keyof FormState, value: string) {
    setForm((prev) => ({ ...prev, [name]: value } as FormState));
  }

  function run(next: FormState) {
    setForm(next);
    setProfile(toProfile(next));
    setShowReport(true);
    setTimeout(() => document.getElementById("pk-report")?.scrollIntoView({ behavior: "smooth" }), 60);
  }

  function loadAqsa() {
    run({
      ...EMPTY_FORM,
      name: AQSA_HAQ.name,
      nationality: AQSA_HAQ.nationality,
      hsscPercent: String(AQSA_HAQ.hsscPercent),
      hsscGroup: AQSA_HAQ.hsscGroup ?? "",
      level: AQSA_HAQ.level,
      subject: AQSA_HAQ.subject ?? "",
    });
  }

  const csv = useMemo(() => {
    if (!profile) return "";
    const head = ["institution", "verdict", "met", "failed_or_missing"];
    const rows = assessments.map((a) =>
      [a.name, a.verdict, a.met.join(" // "), [...a.failed, ...a.missing].join(" // ")].map(csvCell).join(","),
    );
    return [head.map(csvCell).join(","), ...rows].join("\r\n");
  }, [profile, assessments]);

  const isAqsa = profile?.name === AQSA_HAQ.name;

  return (
    <div className="pk-tool">
      <div className="pk-tool-intro">
        <span className="pk-tool-kicker"><Sparkles size={13} /> INDEPENDENT PAKISTAN ENGINE</span>
        <p>
          This checker reads only the Pakistan database: published grade floors, each university&apos;s own English list, its maths-test
          rule and its document chain. Unknown requirements return <strong>Pending University Confirmation</strong> — never an invented
          verdict. It shares nothing with the Bangladesh assessment.
        </p>
        <button type="button" className="button button-navy" onClick={loadAqsa}>
          <BadgeCheck size={16} /> Load Aqsa Haq&apos;s test profile (HSSC 600/1100)
        </button>
      </div>

      <form
        className="pk-form"
        onSubmit={(e) => {
          e.preventDefault();
          run(form);
        }}
      >
        <div className="pk-form-grid">
          <Field label="Full name" name="name" value={form.name} onChange={update} placeholder="e.g. Aqsa Haq" />
          <Field
            label="Nationality"
            name="nationality"
            value={form.nationality}
            onChange={update}
            options={[{ value: "Pakistan", label: "Pakistan" }]}
          />
          <Field
            label="Level"
            name="level"
            value={form.level}
            onChange={(n, v) => setForm((p) => ({ ...p, level: v as "Bachelor" | "Master" }))}
            options={[
              { value: "Bachelor", label: "Bachelor" },
              { value: "Master", label: "Master" },
            ]}
          />
          <Field label="Subject / programme of interest" name="subject" value={form.subject} onChange={update} placeholder="e.g. Humanities" />
          <Field label="SSC / Matric — % of maximum" name="sscPercent" value={form.sscPercent} onChange={update} type="number" placeholder="e.g. 80" />
          <Field label="HSSC / Intermediate — % of maximum" name="hsscPercent" value={form.hsscPercent} onChange={update} type="number" placeholder="e.g. 54.55" note="Percentage of maximum — e.g. 600/1100 = 54.55" />
          <Field label="HSSC group / stream" name="hsscGroup" value={form.hsscGroup} onChange={update} placeholder="e.g. Humanities, Pre-Engineering, Commerce, ICS" />
          <Field label="SSC passing year" name="sscPassYear" value={form.sscPassYear} onChange={update} type="number" placeholder="e.g. 2020" />
          <Field label="HSSC passing year" name="hsscPassYear" value={form.hsscPassYear} onChange={update} type="number" placeholder="e.g. 2022" />
          <Field label="Bachelor's CGPA" name="bachelorCgpa" value={form.bachelorCgpa} onChange={update} type="number" placeholder="e.g. 3.2" />
          <Field label="Bachelor's %" name="bachelorPercent" value={form.bachelorPercent} onChange={update} type="number" placeholder="e.g. 70" />
          <Field label="Degree subject / title" name="degreeSubject" value={form.degreeSubject} onChange={update} placeholder="e.g. BS Computer Science, BA (Pass)" />
          <Field
            label="English test"
            name="englishTest"
            value={form.englishTest}
            onChange={update}
            options={[
              { value: "", label: "— not taken / not recorded —" },
              { value: "IELTS", label: "IELTS" },
              { value: "TOEFL", label: "TOEFL" },
              { value: "PTE", label: "PTE" },
              { value: "Duolingo", label: "Duolingo" },
              { value: "EnglishScore", label: "British Council EnglishScore" },
              { value: "MOI", label: "Medium of instruction (MOI)" },
              { value: "other", label: "Other test" },
            ]}
          />
          <Field label="English score" name="englishScore" value={form.englishScore} onChange={update} type="number" placeholder="e.g. 6.5 / 72 / 430" note="As the university publishes it (IELTS band, iBT score, EnglishScore points…)" />
          <Field label="Study gap (years)" name="gapYears" value={form.gapYears} onChange={update} type="number" placeholder="e.g. 2" />
        </div>
        <div className="pk-form-actions">
          <button type="submit" className="button button-gold">Assess against all 26 institutions</button>
          <button type="button" className="button button-outline" onClick={() => { setForm(EMPTY_FORM); setProfile(null); setShowReport(false); }}>
            Reset
          </button>
        </div>
      </form>

      {showReport && profile && (
        <div className="pk-report" id="pk-report">
          <div className="pk-report-head">
            <div className="section-kicker"><span>REPORT</span> PAKISTAN ELIGIBILITY ASSESSMENT</div>
            <h2>{profile.name}&apos;s <em>assessment.</em></h2>
            <p className="pk-report-sub">
              Generated from the verified Pakistan database ({new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}).
              {isAqsa && " Test profile from the research brief: Humanities, HSSC 600/1100 = 54.55% — no SSC, English or degree figures were supplied, so they are flagged as missing, never assumed."}
            </p>
            <div className="pk-report-counts">
              <span className="pk-count-eligible">{summary.Eligible} eligible</span>
              <span className="pk-count-conditional">{summary["Conditionally Eligible"]} conditional</span>
              <span className="pk-count-pending">{summary["Pending University Confirmation"]} pending</span>
              <span className="pk-count-failed">{summary["Not Eligible"]} not eligible</span>
            </div>
            <div className="pk-report-actions">
              <button type="button" className="button button-navy" onClick={() => window.print()}><Printer size={15} /> Download PDF (print)</button>
              <a className="button button-outline" href={`data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`} download={`pk-eligibility-${profile.name.toLowerCase().replace(/\s+/g, "-")}.csv`}>
                <Download size={15} /> Export combined CSV
              </a>
            </div>
          </div>

          <div className="pk-assessment-list">
            {ordered.map((a) => (
              <AssessmentCard key={a.slug} a={a} highlight={isAqsa && AQSA_TARGETS.includes(a.slug)} />
            ))}
          </div>

          <div className="pk-report-foot">
            <TriangleAlert size={14} />
            <span>
              Verdicts are computed from published rules only. &ldquo;Pending University Confirmation&rdquo; means the institution has not
              published the requirement — the canonical line applies: <em>&ldquo;Pakistan-specific requirement not officially confirmed.
              Contact the university.&rdquo;</em> No verdict here replaces an admissions decision.
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

function AssessmentCard({ a, highlight }: { a: PkAssessment; highlight: boolean }) {
  return (
    <div className={`pk-assessment ${VERDICT_CLASS[a.verdict]} ${highlight ? "pk-assessment-highlight" : ""}`}>
      <div className="pk-assessment-head">
        <div>
          {a.priority && <span className="pk-card-flag"><Sparkles size={11} /> PRIORITY</span>}
          {highlight && <span className="pk-card-flag pk-flag-aqsa">BRIEF TARGET</span>}
          <h3>{a.name}</h3>
        </div>
        <span className={`pk-verdict ${VERDICT_CLASS[a.verdict]}`}>{VERDICT_LABEL[a.verdict]}</span>
      </div>
      {a.met.length > 0 && (
        <ul className="pk-assessment-met">
          {a.met.map((m) => (<li key={m}>✓ {m}</li>))}
        </ul>
      )}
      {a.failed.length > 0 && (
        <ul className="pk-assessment-failed">
          {a.failed.map((m) => (<li key={m}>✗ {m}</li>))}
        </ul>
      )}
      {a.missing.length > 0 && (
        <ul className="pk-assessment-missing">
          {a.missing.map((m) => (<li key={m}>! {m}</li>))}
        </ul>
      )}
      <a className="pk-assessment-link" href={`/pakistan/universities/${a.slug}`}>
        Open the 16-field row <ArrowUpRight size={13} />
      </a>
    </div>
  );
}
