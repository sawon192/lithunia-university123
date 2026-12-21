"use client";

/**
 * Germany 2027/28 — institution card grid with filters (landing #universities).
 * Card layout mirrors the Lithuania directory; no campus photos were supplied,
 * so cards use the typographic monogram band instead of imagery.
 */
import Link from "next/link";
import Image from "next/image";
import { CSSProperties, useMemo, useState } from "react";
import { ArrowUpRight, CalendarClock, GraduationCap, MapPin, Search, SlidersHorizontal, Wallet, X } from "lucide-react";
import type { GermanyUniversity, UniversityFacets } from "@/lib/germany/types";

export interface GermanyCardData {
  uni: GermanyUniversity;
  facets: UniversityFacets;
  tuitionShort: string;
  contributionShort: string;
  accent: string;
  /** Campus photo path (credited on /credits); falls back to the monogram band. */
  photoSrc?: string;
}

const ACCENTS = ["#123c5f", "#27506b", "#1d4a44", "#3c4a68", "#59422f", "#31556b", "#423b5f"];

function initials(name: string): string {
  const words = name.replace(/\(.*?\)/g, "").split(/[^A-Za-zÀ-ÿ]+/).filter((w) => w.length > 1);
  return words.slice(0, 2).map((w) => w[0].toUpperCase()).join("");
}

type LevelFilter = "all" | "Bachelor" | "Master";
type UrgencyFilter = "all" | "within-60" | "this-cycle" | "not-published";

const ENGLISH_OPTIONS = [
  { key: "moi", label: "MOI accepted" },
  { key: "waiver", label: "English waiver" },
  { key: "test", label: "IELTS / TOEFL route" },
] as const;

const ENTRANCE_OPTIONS = [
  { key: "noExam", label: "No written exam" },
  { key: "aptitude", label: "Aptitude / TestAS / GRE" },
  { key: "interview", label: "Interview possible" },
] as const;

export function GermanyDirectory({ cards }: { cards: GermanyCardData[] }) {
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("all");
  const [level, setLevel] = useState<LevelFilter>("all");
  const [english, setEnglish] = useState<string[]>([]);
  const [entrance, setEntrance] = useState<string[]>([]);
  const [tuitionFree, setTuitionFree] = useState(false);
  const [urgency, setUrgency] = useState<UrgencyFilter>("all");

  const cities = useMemo(
    () => Array.from(new Set(cards.map((c) => c.uni.city.split(" / ")[0]))).sort(),
    [cards],
  );

  const filtered = cards.filter((c) => {
    const q = query.trim().toLowerCase();
    if (q && !`${c.uni.name} ${c.uni.shortName} ${c.uni.city} ${c.uni.state ?? ""}`.toLowerCase().includes(q)) return false;
    if (city !== "all" && !c.uni.city.split(" / ").includes(city)) return false;
    if (level === "Bachelor" && !c.facets.hasBachelor) return false;
    if (level === "Master" && !c.facets.hasMaster) return false;
    if (english.includes("moi") && !c.facets.moiAccepted) return false;
    if (english.includes("waiver") && !c.facets.waiverAvailable) return false;
    if (english.includes("test") && !c.facets.ieltsOrToefl) return false;
    if (entrance.includes("noExam") && !c.facets.noExam) return false;
    if (entrance.includes("aptitude") && !c.facets.aptitude) return false;
    if (entrance.includes("interview") && !c.facets.interview) return false;
    if (tuitionFree && !c.facets.tuitionFree) return false;
    if (urgency !== "all" && c.facets.urgency !== urgency) return false;
    return true;
  });

  const toggle = (list: string[], key: string, set: (v: string[]) => void) =>
    set(list.includes(key) ? list.filter((k) => k !== key) : [...list, key]);

  const reset = () => {
    setQuery(""); setCity("all"); setLevel("all"); setEnglish([]); setEntrance([]);
    setTuitionFree(false); setUrgency("all");
  };

  const activeCount =
    (query ? 1 : 0) + (city !== "all" ? 1 : 0) + (level !== "all" ? 1 : 0) + english.length +
    entrance.length + (tuitionFree ? 1 : 0) + (urgency !== "all" ? 1 : 0);

  return (
    <div className="directory de-directory">
      <div className="directory-tabs" role="group" aria-label="Filter by level">
        {(["all", "Bachelor", "Master"] as LevelFilter[]).map((key) => (
          <button key={key} type="button" className={level === key ? "active" : ""} onClick={() => setLevel(key)}>
            {key === "all" ? "All levels" : `${key}'s`}{" "}
            <span>
              {(key === "all" ? cards : cards.filter((c) => (key === "Bachelor" ? c.facets.hasBachelor : c.facets.hasMaster))).length}
            </span>
          </button>
        ))}
      </div>

      <div className="directory-toolbar">
        <label className="directory-search">
          <Search size={19} strokeWidth={1.8} />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search university, city or state..."
            aria-label="Search German institutions"
          />
          {query && (
            <button type="button" aria-label="Clear search" onClick={() => setQuery("")}>
              <X size={16} />
            </button>
          )}
        </label>
        <label className="directory-city">
          <SlidersHorizontal size={17} strokeWidth={1.8} />
          <span className="sr-only">Filter by city</span>
          <select value={city} onChange={(e) => setCity(e.target.value)}>
            <option value="all">All cities</option>
            {cities.map((name) => (
              <option key={name} value={name}>{name}</option>
            ))}
          </select>
        </label>
      </div>

      <fieldset className="de-filter-block">
        <legend>English alternatives</legend>
        <div className="de-filter-chips">
          {ENGLISH_OPTIONS.map((o) => (
            <button
              key={o.key}
              type="button"
              className={`de-filter-chip${english.includes(o.key) ? " is-active" : ""}`}
              aria-pressed={english.includes(o.key)}
              onClick={() => toggle(english, o.key, setEnglish)}
            >
              {o.label}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="de-filter-block">
        <legend>Entrance &amp; selection</legend>
        <div className="de-filter-chips">
          {ENTRANCE_OPTIONS.map((o) => (
            <button
              key={o.key}
              type="button"
              className={`de-filter-chip${entrance.includes(o.key) ? " is-active" : ""}`}
              aria-pressed={entrance.includes(o.key)}
              onClick={() => toggle(entrance, o.key, setEntrance)}
            >
              {o.label}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="de-filter-row">
        <label className={`de-toggle${tuitionFree ? " is-active" : ""}`}>
          <input type="checkbox" checked={tuitionFree} onChange={(e) => setTuitionFree(e.target.checked)} />
          Tuition-free only
        </label>
        <label className="directory-city de-urgency-select">
          <CalendarClock size={16} strokeWidth={1.9} />
          <span className="sr-only">Deadline urgency</span>
          <select value={urgency} onChange={(e) => setUrgency(e.target.value as UrgencyFilter)}>
            <option value="all">Any deadline status</option>
            <option value="within-60">Within 60 days</option>
            <option value="this-cycle">This cycle</option>
            <option value="not-published">Not published</option>
          </select>
        </label>
        {activeCount > 0 && (
          <button type="button" className="de-reset" onClick={reset}>Reset {activeCount} filter{activeCount > 1 ? "s" : ""}</button>
        )}
      </div>

      <div className="directory-result-line" role="status">
        <span>
          Showing <strong>{filtered.length}</strong> of {cards.length} institutions
        </span>
        <span>Every card links to a full source-verified profile</span>
      </div>

      {filtered.length === 0 ? (
        <p className="de-empty">No institution matches these filters. Reset a filter or widen the search — nothing is hidden by default.</p>
      ) : (
        <div className="university-grid">
          {filtered.map((c, i) => (
            <article
              key={c.uni.id}
              className="university-card de-card"
              style={{ "--card-accent": c.accent ?? ACCENTS[i % ACCENTS.length] } as CSSProperties}
            >
              <div className={`university-card-media${c.photoSrc ? "" : " is-plain"}`}>
                {c.photoSrc ? (
                  <>
                    <Image
                      src={c.photoSrc}
                      alt={`${c.uni.shortName} campus`}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 420px"
                      className="university-card-photo-img"
                    />
                    <span className="university-card-photo-veil" aria-hidden="true" />
                  </>
                ) : (
                  <span className="university-card-monogram" aria-hidden="true">{initials(c.uni.shortName)}</span>
                )}
                <span className="university-card-badge">{c.uni.type || (c.uni.set === "top5" ? "Top-5 pick" : "Public university")}</span>
                <span className="de-card-band" aria-hidden="true">{c.uni.state ?? c.uni.city}</span>
              </div>
              <div className="university-card-body">
                <div className="card-identity">
                  <span className="card-location"><MapPin size={12} strokeWidth={2.4} /> {c.uni.city}</span>
                  <span className="card-identity-sep" aria-hidden="true" />
                  <span className={`research-status status-${c.uni.status.startsWith("Confirmed") && !c.uni.status.startsWith("Partially") ? "confirmed" : "review"}`}>
                    <span className="status-light" />
                    {c.uni.status.startsWith("Partially") ? "Partially confirmed" : "Source confirmed"}
                  </span>
                </div>
                <h3>
                  <Link href={`/germany/universities/${c.uni.slug}`}>{c.uni.shortName}</Link>
                </h3>
                <p className="card-description">
                  {c.uni.name}
                  {c.uni.state ? ` · ${c.uni.state}` : ""}
                </p>
                <div className="card-facts">
                  <div className="card-fact">
                    <span className="card-fact-label"><GraduationCap size={12} strokeWidth={2.2} /> Programmes</span>
                    <strong>
                      {c.facets.programmeCount} total
                      {c.facets.hasBachelor ? " · B" : ""}
                      {c.facets.hasMaster ? " · M" : ""}
                    </strong>
                  </div>
                  <div className="card-fact">
                    <span className="card-fact-label"><CalendarClock size={12} strokeWidth={2.2} /> Next deadline</span>
                    <strong className={c.facets.urgency === "within-60" ? "de-fact-soon" : ""}>
                      {c.facets.nextDeadline ? c.facets.nextDeadline.label : "Not Published"}
                    </strong>
                  </div>
                  <div className="card-fact">
                    <span className="card-fact-label"><Wallet size={12} strokeWidth={2.2} /> Tuition</span>
                    <strong>{c.tuitionShort}</strong>
                  </div>
                  <div className="card-fact">
                    <span className="card-fact-label"><Wallet size={12} strokeWidth={2.2} /> Semester contribution</span>
                    <strong>{c.contributionShort}</strong>
                  </div>
                </div>
                <div className="card-fit">
                  <span className="card-fit-label">English</span>
                  <div className="card-fit-chips">
                    {c.facets.moiAccepted && <span className="eng-chip eng-chip-ok">MOI accepted</span>}
                    {c.facets.waiverAvailable && <span className="eng-chip eng-chip-warn">Waiver available</span>}
                    {c.facets.ieltsOrToefl && <span className="eng-chip">IELTS / TOEFL</span>}
                    {!c.facets.moiAccepted && !c.facets.waiverAvailable && !c.facets.ieltsOrToefl && (
                      <span className="eng-chip is-unknown">Needs University Confirmation</span>
                    )}
                    {c.facets.noExam && <span className="eng-chip eng-chip-ok">No written exam</span>}
                  </div>
                </div>
              </div>
              <div className={`card-footer${c.facets.urgency === "within-60" ? " card-footer-programme" : c.facets.urgency === "not-published" ? " card-footer-unconfirmed" : ""}`}>
                <span className="card-footer-summary">
                  <span className="card-footer-dot" />
                  {c.facets.nextDeadline
                    ? `Next closing ${c.facets.nextDeadline.label}`
                    : "Deadline not published — confirm per programme"}
                </span>
                <Link className="card-footer-link" href={`/germany/universities/${c.uni.slug}`}>
                  Profile <ArrowUpRight size={14} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
