import type { PkVerificationStatus } from "@/lib/pakistan/types";

/** Unified display labels (owner-approved A26 mapping). Underlying data
 *  statuses are untouched; "Under Research" stays verbatim because it means
 *  WE have not finished checking — a different claim from "Not published". */
const PK_DISPLAY_LABELS: Record<string, string> = {
  "Officially Confirmed": "Officially confirmed",
  "University Confirmation Required": "Awaiting confirmation",
  "Not Published": "Not published",
  "Under Research": "Under Research",
};

export function pkBadgeClass(status: PkVerificationStatus | string): string {
  if (status === "Officially Confirmed") return "confirmed";
  if (status === "University Confirmation Required") return "confirm";
  if (status === "Not Published") return "none";
  return "research";
}

export function PkStatusBadge({ status }: { status: PkVerificationStatus | string }) {
  return <span className={`pk-badge pk-badge-${pkBadgeClass(status)}`}>{PK_DISPLAY_LABELS[status] ?? status}</span>;
}
