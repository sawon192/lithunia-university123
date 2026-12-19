import type { PkVerificationStatus } from "@/lib/pakistan/types";

export function pkBadgeClass(status: PkVerificationStatus | string): string {
  if (status === "Officially Confirmed") return "confirmed";
  if (status === "University Confirmation Required") return "confirm";
  if (status === "Not Published") return "none";
  return "research";
}

export function PkStatusBadge({ status }: { status: PkVerificationStatus | string }) {
  return <span className={`pk-badge pk-badge-${pkBadgeClass(status)}`}>{status}</span>;
}
