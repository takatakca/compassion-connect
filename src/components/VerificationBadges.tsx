import { ShieldCheck, ShieldAlert, ShieldX, Shield } from "lucide-react";

type Status = "approved" | "pending" | "rejected" | null | undefined;

export interface CampaignVerificationStatus {
  organizer_identity?: Status;
  beneficiary?: Status;
  nonprofit?: Status;
  business?: Status;
}

interface Props {
  status?: CampaignVerificationStatus;
  /** When true, omit categories with no record */
  hideEmpty?: boolean;
}

const styles = {
  approved: "bg-emerald-100 text-emerald-900 dark:bg-emerald-900/30 dark:text-emerald-200",
  pending: "bg-amber-100 text-amber-900 dark:bg-amber-900/30 dark:text-amber-200",
  rejected: "bg-red-100 text-red-900 dark:bg-red-900/30 dark:text-red-200",
  none: "bg-muted text-muted-foreground",
} as const;

function Badge({ label, status }: { label: string; status: Status }) {
  const tone: keyof typeof styles =
    status === "approved" ? "approved" :
    status === "pending" ? "pending" :
    status === "rejected" ? "rejected" : "none";
  const Icon =
    tone === "approved" ? ShieldCheck :
    tone === "pending" ? ShieldAlert :
    tone === "rejected" ? ShieldX : Shield;
  const suffix =
    tone === "approved" ? "verified" :
    tone === "pending" ? "verification pending" :
    tone === "rejected" ? "not verified" : "not verified";
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${styles[tone]}`}>
      <Icon className="h-3 w-3" />
      {label} {suffix}
    </span>
  );
}

export function VerificationBadges({ status, hideEmpty = true }: Props) {
  const s = status ?? {};
  const items: { label: string; value: Status }[] = [
    { label: "Organizer", value: s.organizer_identity },
    { label: "Beneficiary", value: s.beneficiary },
    { label: "Nonprofit", value: s.nonprofit },
    { label: "Business", value: s.business },
  ];
  const visible = hideEmpty ? items.filter((i) => i.value) : items;
  if (visible.length === 0) {
    return (
      <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${styles.none}`}>
        <Shield className="h-3 w-3" /> Not verified
      </span>
    );
  }
  return (
    <div className="flex flex-wrap gap-2">
      {visible.map((i) => <Badge key={i.label} label={i.label} status={i.value} />)}
    </div>
  );
}
