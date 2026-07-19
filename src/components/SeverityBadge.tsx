const STYLES: Record<string, string> = {
  high: "bg-sev-high/10 text-sev-high border-sev-high/30",
  medium: "bg-sev-medium/10 text-sev-medium border-sev-medium/30",
  low: "bg-sev-low/10 text-sev-low border-sev-low/30",
};

export default function SeverityBadge({ severity }: { severity: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-display uppercase tracking-wide ${
        STYLES[severity] ?? STYLES.low
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {severity}
    </span>
  );
}
