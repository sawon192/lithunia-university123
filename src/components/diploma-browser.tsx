"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ExternalLink, Search } from "lucide-react";

export type DiplomaBrowserRow = {
  slug: string;
  name: string;
  city: string;
  area: string;
  category: "university" | "college";
  diploma: "accepted" | "conditional" | "excluded" | "unconfirmed" | "na";
  diplomaSummary: string;
  cgpaSummary: string;
  statusLabel: string;
  statusClass: string;
  sources: { label: string; url: string }[];
};

type RouteFilter = "all" | DiplomaBrowserRow["diploma"];
type TypeFilter = "all" | "university" | "college";

/**
 * Filterable card view of the Diploma & CGPA guide. The server page passes
 * one serialisable row per institution (route, summaries, worst verification
 * status, deduped official sources) — every value restates what the profile
 * already publishes; nothing is recomputed or invented here.
 */
export function DiplomaBrowser({
  rows,
  routeLabels,
}: {
  rows: DiplomaBrowserRow[];
  routeLabels: Record<DiplomaBrowserRow["diploma"], string>;
}) {
  const [query, setQuery] = useState("");
  const [type, setType] = useState<TypeFilter>("all");
  const [route, setRoute] = useState<RouteFilter>("all");

  const counts = useMemo(() => {
    const byRoute = new Map<string, number>();
    for (const row of rows) byRoute.set(row.diploma, (byRoute.get(row.diploma) ?? 0) + 1);
    return {
      universities: rows.filter((r) => r.category === "university").length,
      colleges: rows.filter((r) => r.category === "college").length,
      byRoute,
    };
  }, [rows]);

  const filtered = useMemo(() => {
    const term = query.trim().toLocaleLowerCase();
    return rows.filter((row) => {
      if (type !== "all" && row.category !== type) return false;
      if (route !== "all" && row.diploma !== route) return false;
      if (term && !`${row.name} ${row.city} ${row.area} ${row.diplomaSummary} ${row.cgpaSummary}`.toLocaleLowerCase().includes(term)) return false;
      return true;
    });
  }, [rows, query, type, route]);

  const routeKeys = (Object.keys(routeLabels) as DiplomaBrowserRow["diploma"][]).filter(
    (key) => (counts.byRoute.get(key) ?? 0) > 0,
  );

  return (
    <div className="diploma-browser">
      <div className="directory-toolbar diploma-toolbar">
        <label className="directory-search">
          <Search size={19} strokeWidth={1.8} />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search institution, city or programme area..."
            aria-label="Search the diploma guide"
          />
        </label>
      </div>
      <div className="diploma-filter-row" role="group" aria-label="Filter by institution type">
        <button type="button" className={type === "all" ? "active" : ""} onClick={() => setType("all")}>All institutions <span>{rows.length}</span></button>
        <button type="button" className={type === "university" ? "active" : ""} onClick={() => setType("university")}>Universities <span>{counts.universities}</span></button>
        <button type="button" className={type === "college" ? "active" : ""} onClick={() => setType("college")}>Colleges <span>{counts.colleges}</span></button>
      </div>
      <div className="diploma-filter-row" role="group" aria-label="Filter by diploma route">
        <button type="button" className={route === "all" ? "active" : ""} onClick={() => setRoute("all")}>All routes</button>
        {routeKeys.map((key) => (
          <button key={key} type="button" className={route === key ? "active" : ""} onClick={() => setRoute(key)}>
            {routeLabels[key]} <span>{counts.byRoute.get(key)}</span>
          </button>
        ))}
      </div>
      <p className="directory-result-line" aria-live="polite">
        <span>Showing <strong>{filtered.length}</strong> of {rows.length} institutions</span>
      </p>
      {filtered.length ? (
        <div className="diploma-cards">
          {filtered.map((row) => (
            <article className="diploma-card" key={row.slug}>
              <div className="diploma-card-head">
                <div>
                  <h3><Link href={`/universities/${row.slug}`}>{row.name} <ArrowUpRight size={15} /></Link></h3>
                  <small>{row.city} · {row.area}</small>
                </div>
                <span className={row.statusClass}>{row.statusLabel}</span>
              </div>
              <div className="diploma-card-body">
                <div>
                  <span className="mini-heading">DIPLOMA BACKGROUND</span>
                  <span className={`route-badge route-${row.diploma}`}>{routeLabels[row.diploma]}</span>
                  <p>{row.diplomaSummary}</p>
                </div>
                <div>
                  <span className="mini-heading">MINIMUM CGPA / GRADE</span>
                  <p className="diploma-cgpa">{row.cgpaSummary}</p>
                </div>
              </div>
              <details className="diploma-card-sources">
                <summary>Sources ({row.sources.length})</summary>
                <div className="fact-sources">
                  {row.sources.map((source) => (
                    <a key={source.url} href={source.url} target="_blank" rel="noopener noreferrer" title={source.label}>
                      <ExternalLink size={12} /> {source.label}
                    </a>
                  ))}
                </div>
              </details>
            </article>
          ))}
        </div>
      ) : (
        <div className="directory-empty">
          <h3>No institutions match those filters.</h3>
          <p>Try another search term, or clear the type and route filters to see every institution.</p>
          <button
            type="button"
            className="button button-navy"
            onClick={() => { setQuery(""); setType("all"); setRoute("all"); }}
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}
