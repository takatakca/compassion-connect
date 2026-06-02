import { ShieldCheck, ShieldAlert } from "lucide-react";

interface Props {
  organizerVerified?: boolean;
  beneficiaryVerified?: boolean;
  nonprofitVerified?: boolean;
  pending?: boolean;
}

export function VerificationBadges({ organizerVerified, beneficiaryVerified, nonprofitVerified, pending }: Props) {
  const items = [
    organizerVerified && { label: "Organizer verified", tone: "ok" as const },
    beneficiaryVerified && { label: "Beneficiary verified", tone: "ok" as const },
    nonprofitVerified && { label: "Nonprofit verified", tone: "ok" as const },
    pending && !organizerVerified && { label: "Verification pending", tone: "pending" as const },
  ].filter(Boolean) as { label: string; tone: "ok" | "pending" }[];

  if (items.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2">
      {items.map((b) => (
        <span key={b.label}
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${
            b.tone === "ok"
              ? "bg-emerald-100 text-emerald-900 dark:bg-emerald-900/30 dark:text-emerald-200"
              : "bg-amber-100 text-amber-900 dark:bg-amber-900/30 dark:text-amber-200"
          }`}
        >
          {b.tone === "ok" ? <ShieldCheck className="h-3 w-3" /> : <ShieldAlert className="h-3 w-3" />}
          {b.label}
        </span>
      ))}
    </div>
  );
}
