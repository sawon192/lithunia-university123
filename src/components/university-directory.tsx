"use client";

import type { Institution } from "@/lib/research";
import { collegeCount, diplomaRouteLabels, institutions, statusLabels, universityCount } from "@/lib/research";
import { ArrowRight, ArrowUpDown, ArrowUpRight, Calculator, CalendarClock, Check, Globe2, Languages, MapPin, Search, SlidersHorizontal, Sparkles, Wallet, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { CSSProperties } from "react";
import { BookmarkButton } from "./bookmark-button";
import { englishAlternativeLabels, hasEnglishAlternative } from "@/lib/english-alternatives";
import type { EnglishAlternativeKey } from "@/lib/english-alternatives";
import { getOmpt, requiresOmpt } from "@/lib/ompt";
import type { OmptStatus } from "@/lib/ompt";

export function InstitutionCard({ institution, saved, onSavedChange, compareSelected = false, compareDisabled = false, onCompareToggle }: { institution: Institution; saved: boolean; onSavedChange?: (saved: boolean) => void; compareSelected?: boolean; compareDisabled?: boolean; onCompareToggle?: (slug: string) => void }) {
  const ompt = getOmpt(institution.slug);
  const englishChips = englishChipList(institution);
  return (
    <article className="university-card" style={{ "--card-accent": institution.accent } as CSSProperties}>
      <div className={`university-card-media${institution.photo ? "" : " is-plain"}`}>
        {institution.photo ? (
          <>
            <Image
              src={institution.photo.src}
              alt={institution.photo.alt}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 420px"
              className="university-card-photo-img"
            />
            <span className="university-card-photo-veil" aria-hidden="true" />
          </>
        ) : (
          <span className="university-card-monogram" aria-hidden="true">{institution.initial}</span>
        )}
        <span className="university-card-badge">{institution.category === "college" ? "College" : "University"}</span>
        {onCompareToggle && (
          <label className={`compare-check${compareSelected ? " is-selected" : ""}`}>
            <input type="checkbox" checked={compareSelected} disabled={compareDisabled} onChange={() => onCompareToggle(institution.slug)} aria-label={`Compare ${institution.name}`} /> Compare
          </label>
        )}
        <span className="university-card-save">
          <BookmarkButton slug={institution.slug} initialSaved={saved} onChange={onSavedChange} />
        </span>
      </div>

      <div className="university-card-body">
        <div className="card-identity">
          <span className="card-location"><MapPin size={12} strokeWidth={2.4} /> {institution.city}</span>
          <span className="card-identity-sep" aria-hidden="true" />
          <span className="card-area">{institution.area}</span>
          <span className={`research-status status-${institution.status}`}><span className="status-light" />{statusLabels[institution.status]}</span>
        </div>

        <h3><Link href={`/universities/${institution.slug}`}>{institution.name}</Link></h3>
        <p className="card-description">{institution.description}</p>

        <div className="card-facts">
          <div className="card-fact">
            <span className="card-fact-label"><Wallet size={12} strokeWidth={2.2} /> Application fee</span>
            <strong>{institution.feeSummary}</strong>
          </div>
          <div className="card-fact">
            <span className="card-fact-label"><CalendarClock size={12} strokeWidth={2.2} /> BD deadline</span>
            <strong>{institution.deadlineSummary}</strong>
          </div>
        </div>

        <div className="card-fit">
          <span className="card-fit-label"><Languages size={12} strokeWidth={2.2} /> English</span>
          <div className="card-fit-chips">{englishChips}</div>
        </div>
      </div>

      <div className={`card-footer card-footer-${ompt.status}`}>
        <span className="card-footer-summary"><span className="card-footer-dot" />{institution.omptSummary}</span>
        <Link href={`/universities/${institution.slug}`}>View research <ArrowUpRight size={16} /></Link>
      </div>
    </article>
  );
}

/**
 * The English-evidence line on a card.
 * An institution that has published none of the three alternatives shows one
 * plain "not confirmed" chip instead of three absences, so the card never reads
 * as a list of missing data.
 */
function englishChipList(institution: Institution) {
  const chips: { key: string; label: string; tone: string }[] = [];
  const { english } = institution;
  if (english.moiAccepted === "accepted") chips.push({ key: "moi-a", label: "MOI accepted", tone: "is-accepted" });
  if (english.moiAccepted === "conditional") chips.push({ key: "moi-c", label: "MOI conditional", tone: "is-conditional" });
  if (english.moiAccepted === "not_accepted") chips.push({ key: "moi-n", label: "No MOI waiver", tone: "is-no" });
  if (english.internalEnglishTest.available) chips.push({ key: "internal", label: "Own English test", tone: "is-internal" });
  if (english.alternativeEnglishCertificates.length > 0) {
    const count = english.alternativeEnglishCertificates.length;
    chips.push({ key: "alt", label: `${count} alternative certificate${count === 1 ? "" : "s"}`, tone: "is-alternative" });
  }
  if (chips.length === 0) {
    return <span className="eng-chip is-unknown">No English alternative published</span>;
  }
  return chips.map((chip) => <span key={chip.key} className={`eng-chip ${chip.tone}`}>{chip.label}</span>);
}

/** Tuition shown in compare: the range across the profile's featured
 *  programmes (derived from their published figures only). */
function featuredTuitionText(institution: Institution): string {
  const amounts: number[] = [];
  for (const programme of institution.featuredProgrammes) {
    for (const m of programme.tuition.matchAll(/€\s*([\d][\d.,]*)/g)) {
      const v = Number.parseFloat(m[1].replace(/,/g, ""));
      if (Number.isFinite(v)) amounts.push(v);
    }
  }
  if (!amounts.length) return "See programme table";
  const fmt = (n: number) => `€${n.toLocaleString("en-US")}`;
  const min = Math.min(...amounts);
  const max = Math.max(...amounts);
  return min === max ? fmt(min) : `${fmt(min)} – ${fmt(max)} (featured)`;
}

function englishText(institution: Institution): string {
  const parts: string[] = [];
  const { english } = institution;
  if (english.moiAccepted === "accepted") parts.push("MOI accepted");
  else if (english.moiAccepted === "conditional") parts.push("MOI conditional");
  else if (english.moiAccepted === "not_accepted") parts.push("No MOI waiver");
  if (english.internalEnglishTest.available) parts.push("Own English test");
  if (english.alternativeEnglishCertificates.length) {
    const n = english.alternativeEnglishCertificates.length;
    parts.push(`${n} alternative certificate${n === 1 ? "" : "s"}`);
  }
  return parts.length ? parts.join(" · ") : "No English alternative published";
}

const STORAGE_KEY = "go-abroad-bd-shortlist";
const CHANGE_EVENT = "go-abroad-bd-shortlist-updated";

function readShortlist(): string[] {
  try {
    const value = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

type Filter = "all" | "university" | "college" | "dates" | "ompt" | "saved";
type SortKey = "az" | "deadline" | "fee";

/** Sort key for a free-text deadline summary. Uses the LAST full date in the
 *  string (the closing date of a range); anything without a full date sorts
 *  last — an unpublished deadline is never given an invented date. */
const MONTH_INDEX: Record<string, number> = {
  january: 0, february: 1, march: 2, april: 3, may: 4, june: 5,
  july: 6, august: 7, september: 8, october: 9, november: 10, december: 11,
};

function deadlineSortKey(summary: string): number {
  const full: number[] = [];
  for (const m of summary.matchAll(/(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})/g)) {
    const mo = MONTH_INDEX[m[2].toLowerCase()];
    if (mo !== undefined) full.push(new Date(Number(m[3]), mo, Number(m[1])).getTime());
  }
  if (full.length) return Math.max(...full);
  const monthYear: number[] = [];
  for (const m of summary.matchAll(/([A-Za-z]+)\s+(\d{4})/g)) {
    const mo = MONTH_INDEX[m[1].toLowerCase()];
    if (mo !== undefined) monthYear.push(new Date(Number(m[2]), mo, 1).getTime());
  }
  if (monthYear.length) return Math.max(...monthYear);
  return Number.POSITIVE_INFINITY;
}

/** Sort key for a free-text fee summary: first € amount, else last. */
function feeSortKey(summary: string): number {
  const m = summary.match(/€\s*([\d][\d.,]*)/);
  if (!m) return Number.POSITIVE_INFINITY;
  const v = Number.parseFloat(m[1].replace(/,/g, ""));
  return Number.isFinite(v) ? v : Number.POSITIVE_INFINITY;
}
/** OMPT with/without filter. "with" = the institution publishes an obligation. */
type OmptFilter = "all" | "with" | "without";
export function UniversityDirectory({ initialSavedSlugs = [], shortlistOnly = false }: { initialSavedSlugs?: string[]; shortlistOnly?: boolean }) {
  const [savedSlugs, setSavedSlugs] = useState(initialSavedSlugs);

  useEffect(() => {
    const sync = () => setSavedSlugs(readShortlist());
    sync();
    window.addEventListener(CHANGE_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(CHANGE_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const param = (key: string) => (shortlistOnly ? "" : searchParams?.get(key) ?? "");
  const [query, setQuery] = useState(() => param("q"));
  const [filter, setFilter] = useState<Filter>(() => {
    const t = param("type");
    return (["all", "university", "college", "dates", "ompt", "saved"] as Filter[]).includes(t as Filter)
      ? (t as Filter)
      : shortlistOnly ? "saved" : "all";
  });
  const [city, setCity] = useState(() => param("city") || "all");
  const [englishFilters, setEnglishFilters] = useState<EnglishAlternativeKey[]>(() =>
    param("english").split(",").filter((k): k is EnglishAlternativeKey => (["moi", "internal", "certificate"] as string[]).includes(k)));
  const [omptFilter, setOmptFilter] = useState<OmptFilter>(() => {
    const o = param("ompt");
    return o === "with" || o === "without" ? o : "all";
  });
  const [sortKey, setSortKey] = useState<SortKey>(() => {
    const v = param("sort");
    return v === "deadline" || v === "fee" ? v : "az";
  });
  const [visibleState, setVisibleState] = useState<{ sig: string; count: number }>({ sig: "", count: 12 });
  const filterSig = [query, filter, city, englishFilters.join(","), omptFilter, sortKey].join("|");
  const visibleCount = visibleState.sig === filterSig ? visibleState.count : 12;
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [compareSlugs, setCompareSlugs] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [diffOnly, setDiffOnly] = useState(false);
  function toggleCompare(slug: string) {
    setCompareSlugs((current) =>
      current.includes(slug) ? current.filter((s) => s !== slug) : current.length >= 3 ? current : [...current, slug]);
  }
  const cities = ["Vilnius", "Kaunas", "Klaipėda", "Panevėžys", "Šiauliai", "Utena"];

  // Keep filters/search/sort in the URL so the browser Back button works and
  // a filtered view can be shared. Skipped on first render (state was parsed
  // FROM the URL) and on the shortlist page.
  const urlSyncedOnce = useRef(false);
  useEffect(() => {
    if (shortlistOnly) return;
    if (!urlSyncedOnce.current) { urlSyncedOnce.current = true; return; }
    const sp = new URLSearchParams();
    if (query) sp.set("q", query);
    if (filter !== "all") sp.set("type", filter);
    if (city !== "all") sp.set("city", city);
    if (englishFilters.length) sp.set("english", englishFilters.join(","));
    if (omptFilter !== "all") sp.set("ompt", omptFilter);
    if (sortKey !== "az") sp.set("sort", sortKey);
    const qs = sp.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }, [query, filter, city, englishFilters, omptFilter, sortKey, shortlistOnly, pathname, router]);


  // Pre-compute how many institutions each English option matches, so the
  // counsellor can see the size of a choice before applying it.
  const englishCounts = useMemo(() => {
    const counts: Record<EnglishAlternativeKey, number> = { moi: 0, internal: 0, certificate: 0 };
    for (const institution of institutions) {
      for (const key of Object.keys(counts) as EnglishAlternativeKey[]) {
        if (hasEnglishAlternative(institution.english, key)) counts[key] += 1;
      }
    }
    return counts;
  }, []);

  // OMPT counts come from the same shared table the filter uses, so the
  // numbers on the buttons can never disagree with the result set.
  const omptCounts = useMemo(() => {
    let withOmpt = 0;
    let without = 0;
    for (const institution of institutions) {
      if (requiresOmpt(getOmpt(institution.slug))) withOmpt += 1;
      else without += 1;
    }
    return { with: withOmpt, without };
  }, []);

  const filtered = useMemo(() => institutions.filter((institution) => {
    const term = query.trim().toLocaleLowerCase();
    const matchesSearch = !term || `${institution.name} ${institution.abbreviation} ${institution.city} ${institution.area}`.toLocaleLowerCase().includes(term);
    const matchesCity = city === "all" || institution.city.includes(city);
    const matchesFilter = shortlistOnly || filter === "saved"
      ? savedSlugs.includes(institution.slug)
      : filter === "university"
        ? institution.category === "university"
        : filter === "college"
          ? institution.category === "college"
          : filter === "dates"
            ? institution.status === "dates"
            : filter === "ompt"
              ? requiresOmpt(getOmpt(institution.slug))
              : true;
    // OR within the English Test Alternatives group: selecting two options
    // widens the result set, and the option set is combined with every other filter (AND).
    const matchesEnglish =
      englishFilters.length === 0 || englishFilters.some((key) => hasEnglishAlternative(institution.english, key));
    const matchesOmpt =
      omptFilter === "all" || (omptFilter === "with") === requiresOmpt(getOmpt(institution.slug));
    return matchesSearch && matchesCity && matchesFilter && matchesEnglish && matchesOmpt;
  }), [query, filter, city, savedSlugs, shortlistOnly, englishFilters, omptFilter]);

  function handleSaved(slug: string, saved: boolean) {
    setSavedSlugs((current) => saved ? [...new Set([...current, slug])] : current.filter((item) => item !== slug));
  }

  function reset() { setQuery(""); setFilter(shortlistOnly ? "saved" : "all"); setCity("all"); setEnglishFilters([]); setOmptFilter("all"); setSortKey("az"); }

  function toggleEnglish(key: EnglishAlternativeKey) {
    setEnglishFilters((current) => (current.includes(key) ? current.filter((item) => item !== key) : [...current, key]));
  }
  const sorted = useMemo(() => {
    const list = [...filtered];
    if (sortKey === "deadline") list.sort((a, b) => deadlineSortKey(a.deadlineSummary) - deadlineSortKey(b.deadlineSummary) || a.name.localeCompare(b.name));
    else if (sortKey === "fee") list.sort((a, b) => feeSortKey(a.feeSummary) - feeSortKey(b.feeSummary) || a.name.localeCompare(b.name));
    else list.sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [filtered, sortKey]);
  const visible = shortlistOnly ? sorted : sorted.slice(0, visibleCount);

  const filterTabLabels: Record<Filter, string> = {
    all: "All institutions", university: "Universities", college: "Colleges",
    dates: "2027 dates live", ompt: "Entrance test noted", saved: "Saved",
  };
  const activeChips: { label: string; clear: () => void }[] = [];
  if (query) activeChips.push({ label: `Search: ${query}`, clear: () => setQuery("") });
  if (!shortlistOnly && filter !== "all") activeChips.push({ label: filterTabLabels[filter], clear: () => setFilter("all") });
  if (city !== "all") activeChips.push({ label: `City: ${city}`, clear: () => setCity("all") });
  for (const key of englishFilters) activeChips.push({ label: englishAlternativeLabels[key], clear: () => toggleEnglish(key) });
  if (omptFilter !== "all") activeChips.push({ label: omptFilter === "with" ? "With OMPT" : "Without OMPT", clear: () => setOmptFilter("all") });
  const activeFilterCount = (city !== "all" ? 1 : 0) + (!shortlistOnly && filter !== "all" ? 1 : 0) + englishFilters.length + (omptFilter !== "all" ? 1 : 0);

  const total = institutions.length;

  return (
    <div className="directory">
      {!shortlistOnly && <div className="directory-tabs" role="group" aria-label="Filter universities">
        <button type="button" className={filter === "all" ? "active" : ""} onClick={() => setFilter("all")}>All institutions <span>{total.toString().padStart(2, "0")}</span></button>
        <button type="button" className={filter === "university" ? "active" : ""} onClick={() => setFilter("university")}>Universities <span>{universityCount}</span></button>
        <button type="button" className={filter === "college" ? "active" : ""} onClick={() => setFilter("college")}>Colleges <span>{collegeCount}</span></button>
        <button type="button" className={filter === "dates" ? "active" : ""} onClick={() => setFilter("dates")}>2027 dates live</button>
        <button type="button" className={filter === "ompt" ? "active" : ""} onClick={() => setFilter("ompt")}>Entrance test noted</button>
        <button type="button" className={filter === "saved" ? "active" : ""} onClick={() => setFilter("saved")}>Saved <span>{savedSlugs.length}</span></button>
      </div>}
      <div className="directory-toolbar">
        <label className="directory-search"><Search size={19} strokeWidth={1.8} /><input type="search" id="institution-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search university, city or subject..." aria-label="Search universities" />{query && <button type="button" aria-label="Clear search" onClick={() => setQuery("")}><X size={16} /></button>}</label>
        <label className="directory-city"><SlidersHorizontal size={17} strokeWidth={1.8} /><span className="sr-only">Filter by city</span><select value={city} onChange={(event) => setCity(event.target.value)}><option value="all">All cities</option>{cities.map((name) => <option key={name} value={name}>{name}</option>)}</select></label>
        <label className="directory-sort"><ArrowUpDown size={16} strokeWidth={1.9} /><span className="sr-only">Sort institutions</span><select value={sortKey} onChange={(event) => setSortKey(event.target.value as SortKey)} aria-label="Sort institutions"><option value="az">Sort: A–Z</option><option value="deadline">Nearest deadline</option><option value="fee">Lowest fee</option></select></label>
        <button type="button" className="mobile-filters-btn" onClick={() => setFiltersOpen(true)} aria-expanded={filtersOpen}><SlidersHorizontal size={16} strokeWidth={1.9} /> Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}</button>
      </div>
      {activeChips.length > 0 && (
        <div className="directory-active-chips" aria-label="Active filters">
          {activeChips.map((chip) => (
            <button key={chip.label} type="button" className="active-chip" onClick={chip.clear} aria-label={`Remove filter ${chip.label}`}>{chip.label} <X size={13} /></button>
          ))}
          <button type="button" className="active-chip-clear" onClick={reset}>Clear all</button>
        </div>
      )}
      <div className={`directory-filter-groups${filtersOpen ? " is-open" : ""}`}>
        <button type="button" className="mobile-filters-close" onClick={() => setFiltersOpen(false)}>Close filters <X size={16} /></button>
      <fieldset className="english-filter">
        <legend className="english-filter-legend"><Globe2 size={15} strokeWidth={1.9} /> English Test Alternatives</legend>
        <p className="english-filter-intro">
          Institutions where you may not need IELTS, PTE Academic or TOEFL. MOI means a Medium of Instruction certificate.
        </p>
        <div className="english-filter-options">
          {(Object.keys(englishAlternativeLabels) as EnglishAlternativeKey[]).map((key) => {
            const checked = englishFilters.includes(key);
            return (
              <label key={key} className={`english-option ${checked ? "is-checked" : ""}`}>
                <input type="checkbox" checked={checked} onChange={() => toggleEnglish(key)} />
                <span className="english-option-box" aria-hidden="true">{checked && <Check size={12} strokeWidth={3} />}</span>
                <span className="english-option-copy">
                  <strong>{englishAlternativeLabels[key]}</strong>
                  <small>
                    {key === "moi" && "Medium of Instruction certificate accepted, sometimes with conditions"}
                    {key === "internal" && "University runs its own English test — free or paid"}
                    {key === "certificate" && "Duolingo, LanguageCert, Cambridge, EF SET and similar"}
                  </small>
                </span>
                <span className="english-option-count">{englishCounts[key]}</span>
              </label>
            );
          })}
        </div>
        <div className="english-filter-foot">
          {englishFilters.length > 0 ? (
            <>
              <span className="english-active">{englishFilters.length} of 3 selected</span>
              <button type="button" className="english-clear" onClick={() => setEnglishFilters([])}>
                <X size={13} /> Clear all filters
              </button>
            </>
          ) : (
            <span className="english-hint"><Sparkles size={13} /> Select one or more options — results update instantly.</span>
          )}
        </div>
      </fieldset>

      <fieldset className="ompt-filter">
        <legend className="ompt-filter-legend"><Calculator size={15} strokeWidth={1.9} /> OMPT requirement</legend>
        <p className="ompt-filter-intro">
          The Online Mathematics Placement Test. Counts come from the same verified OMPT table the eligibility report uses.
          &ldquo;Not mentioned&rdquo; means the institution publishes nothing — it is never counted as an exemption.
        </p>
        <div className="ompt-filter-options" role="group" aria-label="Filter by OMPT requirement">
          {([
            { key: "all", label: "All institutions", count: institutions.length, hint: "No OMPT filter" },
            { key: "with", label: "With OMPT", count: omptCounts.with, hint: "OMPT required or required per programme" },
            { key: "without", label: "Without OMPT", count: omptCounts.without, hint: "No published OMPT obligation" },
          ] as { key: OmptFilter; label: string; count: number; hint: string }[]).map((option) => (
            <button
              key={option.key}
              type="button"
              className={`ompt-option ${omptFilter === option.key ? "is-active" : ""}`}
              aria-pressed={omptFilter === option.key}
              onClick={() => setOmptFilter(option.key)}
            >
              <span className="ompt-option-copy"><strong>{option.label}</strong><small>{option.hint}</small></span>
              <span className="ompt-option-count">{option.count.toString().padStart(2, "0")}</span>
            </button>
          ))}
        </div>
        <div className="ompt-filter-foot">
          {omptFilter === "all"
            ? <span className="ompt-hint">Select With OMPT to see only institutions that publish an OMPT obligation.</span>
            : <>
                <span className="ompt-active">{omptFilter === "with" ? "OMPT institutions only" : "Institutions with no published OMPT obligation"}</span>
                <button type="button" className="ompt-clear" onClick={() => setOmptFilter("all")}><X size={13} /> Clear OMPT filter</button>
              </>}
        </div>
      </fieldset>
      </div>

      <div className="directory-result-line"><span>{shortlistOnly ? <><strong>{filtered.length}</strong> saved institutions</> : <>Showing <strong>{filtered.length}</strong> of {total} institutions</>}{" "}{englishFilters.length > 0 ? " · English alternatives" : ""}{omptFilter !== "all" ? ` · ${omptFilter === "with" ? "with" : "without"} OMPT` : ""}</span><span>Official-source research · {institutions.length} institutions</span></div>
      {shortlistOnly && savedSlugs.length > 0 && (
        <div className="compare-bar">
          <span>Tick <strong>Compare</strong> on up to 3 saved institutions, then compare them side by side.</span>
          <button type="button" className="button button-navy" disabled={compareSlugs.length < 2} onClick={() => setCompareOpen((open) => !open)}>
            {compareOpen ? "Hide comparison" : "Compare"} ({compareSlugs.length}/3)
          </button>
        </div>
      )}
      {shortlistOnly && compareOpen && compareSlugs.length >= 2 && (() => {
        const selected = compareSlugs.map((slug) => institutions.find((i) => i.slug === slug)).filter((i): i is Institution => Boolean(i));
        const rowsData: { label: string; values: string[] }[] = [
          { label: "Application fee", values: selected.map((i) => i.feeSummary) },
          { label: "BD deadline", values: selected.map((i) => i.deadlineSummary) },
          { label: "Tuition (featured)", values: selected.map((i) => featuredTuitionText(i)) },
          { label: "English rules", values: selected.map((i) => englishText(i)) },
          { label: "OMPT / entrance test", values: selected.map((i) => i.omptSummary) },
          { label: "Minimum CGPA / grade", values: selected.map((i) => i.diplomaCgpa.cgpaSummary) },
          { label: "Diploma route", values: selected.map((i) => diplomaRouteLabels[i.diplomaCgpa.diploma]) },
          { label: "Research status", values: selected.map((i) => statusLabels[i.status]) },
        ];
        const visibleRows = rowsData.filter((row) => !diffOnly || new Set(row.values).size > 1);
        return (
          <div className="compare-panel">
            <div className="compare-panel-head">
              <h3>Side-by-side <em>comparison.</em></h3>
              <label className="compare-diff">
                <input type="checkbox" checked={diffOnly} onChange={(event) => setDiffOnly(event.target.checked)} /> Show differences only
              </label>
              <button type="button" className="compare-close" onClick={() => setCompareOpen(false)}>Close</button>
            </div>
            <div className="compare-scroll">
              <table className="compare-table">
                <thead>
                  <tr>
                    <th className="compare-label-col" scope="col"><span className="sr-only">Requirement</span></th>
                    {selected.map((i) => (
                      <th key={i.slug} scope="col"><Link href={`/universities/${i.slug}`}>{i.name}</Link><small>{i.city} · {i.category === "college" ? "College" : "University"}</small></th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {visibleRows.map((row) => (
                    <tr key={row.label}>
                      <th scope="row">{row.label}</th>
                      {row.values.map((value, idx) => <td key={idx}>{value}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {visibleRows.length === 0 && <p className="compare-note">No differences between the selected institutions on the compared fields.</p>}
          </div>
        );
      })()}
      {filtered.length ? <><div className="university-grid">{visible.map((institution) => <InstitutionCard key={institution.slug} institution={institution} saved={savedSlugs.includes(institution.slug)} onSavedChange={(saved) => handleSaved(institution.slug, saved)} compareSelected={compareSlugs.includes(institution.slug)} compareDisabled={!compareSlugs.includes(institution.slug) && compareSlugs.length >= 3} onCompareToggle={shortlistOnly ? toggleCompare : undefined} />)}</div>{!shortlistOnly && visible.length < sorted.length && <div className="directory-showmore"><button type="button" className="button button-navy" onClick={() => setVisibleState({ sig: filterSig, count: visibleCount + 12 })}>Show more ({sorted.length - visible.length})</button></div>}</> : <div className="directory-empty"><div className="empty-symbol">✦</div><h3>{shortlistOnly || filter === "saved" ? "Your shortlist is waiting." : "No institutions match those filters."}</h3><p>{shortlistOnly || filter === "saved" ? "Explore universities and colleges, then tap the heart to keep your research in one place." : "Try another search term or clear your filters to see all institutions."}</p>{shortlistOnly || filter === "saved" ? <Link href="/#universities" className="button button-navy">Browse all institutions <ArrowRight size={17} /></Link> : <button type="button" className="button button-navy" onClick={reset}>Clear filters <ArrowRight size={17} /></button>}</div>}
    </div>
  );
}
