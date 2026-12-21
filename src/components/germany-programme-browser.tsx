"use client";

/**
 * Germany 2027/28 — all 118 programmes with Bachelor/Master toggle + filters.
 */
import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpRight, CalendarClock, Search, X } from "lucide-react";
import type { ProgrammeRow } from "@/lib/germany/data";
import type { EnglishClass } from "@/lib/germany/types";
import { UrgencyBadge } from "./de-badges";

const ENGLISH_CLASSES: EnglishClass[] = [
  "IELTS Mandatory",
  "IELTS or TOEFL Accepted",
  "MOI Accepted",
  "English Waiver Available",
  "Unconfirmed",
];

type LevelToggle = "Bachelor" | "Master";

export function GermanyProgrammeBrowser({ rows }: { rows: ProgrammeRow[] }) {
  const [level, setLevel] = useState<LevelToggle>("Bachelor");
  const [query, setQuery] = useState("");
  const [uni, setUni] = useState("all");
  const [english, setEnglish] = useState<EnglishClass | "all">("all");
  const [noExamOnly, setNoExamOnly] = useState(false);
  const [noEntranceOnly, setNoEntranceOnly] = useState(false);
  const [urgency, setUrgency] = useState<"all" | "within-60" | "this-cycle" | "not-published">("all");

  const unis = useMemo(
    () => Array.from(new Set(rows.map((r) => r.uniShort))).sort(),
    [rows],
  );

  const levelRows = rows.filter((r) => r.level === level);
  const filtered = levelRows.filter((r) => {
    const q = query.trim().toLowerCase();
    if (q && !`${r.name} ${r.subject} ${r.uniShort}`.toLowerCase().includes(q)) return false;
    if (uni !== "all" && r.uniShort !== uni) return false;
    if (english !== "all" && r.english.cls !== english) return false;
    if (noExamOnly && !r.noExam) return false;
    if (noEntranceOnly && r.entranceFlags.length > 0) return false;
    if (urgency !== "all" && r.urgency !== urgency) return false;
    return true;
  });

  const reset = () => {
    setQuery(""); setUni("all"); setEnglish("all"); setNoExamOnly(false); setNoEntranceOnly(false); setUrgency("all");
  };
  const active =
    (query ? 1 : 0) + (uni !== "all" ? 1 : 0) + (english !== "all" ? 1 : 0) +
    (noExamOnly ? 1 : 0) + (noEntranceOnly ? 1 : 0) + (urgency !== "all" ? 1 : 0);

  return (
    <div className="directory de-directory">
      <div className="directory-tabs" role="group" aria-label="Toggle degree level">
        <button type="button" className={level === "Bachelor" ? "active" : ""} onClick={() => setLevel("Bachelor")}>
          Bachelor&apos;s <span>{rows.filter((r) => r.level === "Bachelor").length}</span>
        </button>
        <button type="button" className={level === "Master" ? "active" : ""} onClick={() => setLevel("Master")}>
          Master&apos;s <span>{rows.filter((r) => r.level === "Master").length}</span>
        </button>
      </div>

      <div className="directory-toolbar">
        <label className="directory-search">
          <Search size={19} strokeWidth={1.8} />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search programme, subject or university..."
            aria-label="Search programmes"
          />
          {query && (
            <button type="button" aria-label="Clear search" onClick={() => setQuery("")}>
              <X size={16} />
            </button>
          )}
        </label>
        <label className="directory-city">
          <span className="sr-only">Filter by university</span>
          <select value={uni} onChange={(e) => setUni(e.target.value)}>
            <option value="all">All 14 institutions</option>
            {unis.map((name) => (
              <option key={name} value={name}>{name}</option>
            ))}
          </select>
        </label>
        <label className="directory-city">
          <span className="sr-only">English rule class</span>
          <select value={english} onChange={(e) => setEnglish(e.target.value as EnglishClass | "all")}>
            <option value="all">Any English rule</option>
            {ENGLISH_CLASSES.map((cls) => (
              <option key={cls} value={cls}>{cls}</option>
            ))}
          </select>
        </label>
        <label className="directory-city">
          <span className="sr-only">Deadline urgency</span>
          <select value={urgency} onChange={(e) => setUrgency(e.target.value as typeof urgency)}>
            <option value="all">Any deadline status</option>
            <option value="within-60">Within 60 days</option>
            <option value="this-cycle">This cycle</option>
            <option value="not-published">Not published</option>
          </select>
        </label>
      </div>

      <div className="de-filter-row">
        <label className={`de-toggle${noExamOnly ? " is-active" : ""}`}>
          <input type="checkbox" checked={noExamOnly} onChange={(e) => setNoExamOnly(e.target.checked)} />
          No written/technical exam
        </label>
        <label className={`de-toggle${noEntranceOnly ? " is-active" : ""}`}>
          <input type="checkbox" checked={noEntranceOnly} onChange={(e) => setNoEntranceOnly(e.target.checked)} />
          No extra entrance steps
        </label>
        {active > 0 && (
          <button type="button" className="de-reset" onClick={reset}>Reset {active} filter{active > 1 ? "s" : ""}</button>
        )}
      </div>

      <div className="directory-result-line" role="status">
        <span>
          Showing <strong>{filtered.length}</strong> of {levelRows.length} {level}&apos;s programmes
          {level === "Bachelor" ? " (39 total · 79 Master's on the other tab)" : " (79 total · 39 Bachelor's on the other tab)"}
        </span>
        <span>Verified 2026-12-08 · 118 rows in this register</span>
      </div>

      {filtered.length === 0 ? (
        <p className="de-empty">No programme matches these filters — widen the search. Nothing is hidden by default.</p>
      ) : (
        <div className="de-table-wrap">
          <table className="de-table">
            <thead>
              <tr>
                <th>Programme</th>
                <th>University</th>
                <th>English rule</th>
                <th>Entrance &amp; selection</th>
                <th>Next deadline</th>
                <th>Fees</th>
                <th>BD status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id}>
                  <td>
                    <strong className="de-cell-title">
                      <Link href={`/germany/universities/${r.uniSlug}#${encodeURIComponent(r.id)}`}>{r.name}</Link>
                    </strong>
                    <small>{r.subject || r.category || r.language}</small>
                  </td>
                  <td>
                    <Link className="de-cell-uni" href={`/germany/universities/${r.uniSlug}`}>{r.uniShort}</Link>
                  </td>
                  <td>
                    <span className={`eng-chip ${r.english.cls === "MOI Accepted" ? "eng-chip-ok" : r.english.cls === "English Waiver Available" ? "eng-chip-warn" : r.english.cls === "Unconfirmed" ? "is-unknown" : ""}`}>
                      {r.english.cls}
                    </span>
                    <small>{r.englishMin}</small>
                  </td>
                  <td>
                    <span className={`de-chip ${r.noExam ? "de-chip-ok" : "de-chip-pending"}`}>
                      {r.noExam ? "No written/technical exam" : "Check programme"}
                    </span>
                    {r.entranceFlags.length > 0 && <small>{r.entranceFlags.join(" · ")}</small>}
                    <small className="de-sel-class">{r.selClass}</small>
                  </td>
                  <td>
                    <strong>{r.deadlineLabel ?? "Not Published"}</strong>
                    <UrgencyBadge urgency={r.urgency} />
                    <small>{r.deadlineText}</small>
                  </td>
                  <td>
                    <strong>{r.tuitionShort}</strong>
                    <small>Sem. contribution: {r.contribShort}</small>
                  </td>
                  <td>
                    <span className={`de-chip ${/not eligible/i.test(r.bdStatus ?? "") ? "de-chip-fail" : /conditional/i.test(r.bdStatus ?? "") ? "de-chip-warn" : "de-chip-pending"}`}>
                      {(r.bdStatus ?? "Needs University Confirmation").replace("Bangladesh Eligibility ", "").replace("Bangladesh Applicants ", "")}
                    </span>
                    <a className="de-source-link" href={r.url1} target="_blank" rel="noreferrer">
                      Source <ArrowUpRight size={12} />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="de-footnote">
        <CalendarClock size={14} /> Deadlines are the published 2026/27-cycle patterns verified on 2026-12-08 — re-verify
        Winter 2027/28 dates when universities publish them (March–June 2027). Old dates are never shown as current.
      </p>
    </div>
  );
}
