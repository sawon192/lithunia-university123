/**
 * Germany 2027/28 — status chips and badges.
 *
 * Honesty protocol: "Not Published" / "Not Yet Published" /
 * "Needs University Confirmation" / "Rolling Admission" / "Unconfirmed"
 * ALWAYS render as visible chips — never hidden, never replaced with an
 * invented value.
 */
import { AlertTriangle, CalendarClock, ShieldCheck, XCircle } from "lucide-react";
import type { MatchStrength } from "@/lib/germany/eligibility";
import { isHonestyLabel } from "@/lib/germany/types";

/** Unified display mapping for honesty labels (owner-approved A26).
 *  Data values are untouched; "Rolling Admission" is a deadline type, not a
 *  verification status, so it stays verbatim. Suffixes are preserved. */
const DE_DISPLAY_MAP: [string, string][] = [
  ["Needs University Confirmation", "Awaiting confirmation"],
  ["Not Yet Published", "Not published"],
  ["Not Published", "Not published"],
  ["Unconfirmed", "Awaiting confirmation"],
];

export function deDisplayLabel(v: string): string {
  for (const [from, to] of DE_DISPLAY_MAP) {
    if (v === from) return to;
    if (v.startsWith(`${from} `) || v.startsWith(`${from} (`) || v.startsWith(`${from}:`)) {
      return to + v.slice(from.length);
    }
  }
  return v;
}

/** Render a published value; honesty labels become visible chips. */
export function GValue({ value, fallback = "Not Published" }: { value?: string; fallback?: string }) {
  const v = (value ?? "").trim();
  if (!v || isHonestyLabel(v)) {
    return <span className="de-chip de-chip-pending">{deDisplayLabel(!v ? fallback : v === "-" ? "Not Published" : v)}</span>;
  }
  return <span className="de-value">{v}</span>;
}

/** Chip for status-like strings that should always show as a badge. */
export function StatusChip({ value }: { value: string }) {
  const tone = /not eligible|not suitable/i.test(value)
    ? "de-chip-fail"
    : /conditional|partially/i.test(value)
      ? "de-chip-warn"
      : /confirmed(?!.*partially)/i.test(value)
        ? "de-chip-ok"
        : "de-chip-pending";
  return <span className={`de-chip ${tone}`}>{value}</span>;
}

export function StrengthBadge({ strength }: { strength: MatchStrength }) {
  const tone =
    strength === "STRONG MATCH" ? "de-strength-strong"
      : strength === "GOOD MATCH" ? "de-strength-good"
        : strength === "CONDITIONAL" ? "de-strength-cond"
          : "de-strength-fail";
  return <span className={`de-strength ${tone}`}>{strength}</span>;
}

export function UrgencyBadge({ urgency, label }: { urgency: string; label?: string }) {
  if (urgency === "not-published") {
    return <span className="de-urgency de-urgency-pending"><AlertTriangle size={11} /> Awaiting confirmation</span>;
  }
  if (urgency === "closed") {
    return <span className="de-urgency de-urgency-closed"><XCircle size={11} /> Passed — next cycle date shown</span>;
  }
  if (urgency === "within-60") {
    return <span className="de-urgency de-urgency-soon"><CalendarClock size={11} /> Within 60 days{label ? ` · ${label}` : ""}</span>;
  }
  return <span className="de-urgency de-urgency-cycle"><CalendarClock size={11} /> This cycle{label ? ` · ${label}` : ""}</span>;
}

export function BdStatusChip({ status }: { status: string }) {
  const tone = /not eligible/i.test(status)
    ? "de-chip-fail"
    : /conditional/i.test(status)
      ? "de-chip-warn"
      : /confirmed/i.test(status)
        ? "de-chip-ok"
        : "de-chip-pending";
  return <span className={`de-chip ${tone}`}>{status}</span>;
}

/** Small official-source link (opens in a new tab). */
export function SourceLink({ href, children }: { href: string; children: React.ReactNode }) {
  if (!href) return null;
  return (
    <a className="de-source-link" href={href} target="_blank" rel="noreferrer">
      <ShieldCheck size={12} strokeWidth={2} /> {children}
    </a>
  );
}
