import { formatAmerican } from "@/lib/odds-math";

export function Odds({ value, best = false }: { value: number; best?: boolean }) {
  return (
    <span
      className={`font-mono tabular-nums ${
        best ? "text-accent font-semibold" : "text-foreground"
      }`}
    >
      {formatAmerican(value)}
    </span>
  );
}

export function EvBadge({ ev }: { ev: number }) {
  const pct = (ev * 100).toFixed(1);
  const strong = ev >= 0.03;
  return (
    <span
      className={`inline-flex items-center rounded px-1.5 py-0.5 font-mono text-xs font-semibold ${
        strong
          ? "bg-accent text-[#070b12]"
          : "bg-accent/15 text-accent border border-accent/30"
      }`}
    >
      +{pct}% EV
    </span>
  );
}

export function Pill({ children, tone = "muted" }: { children: React.ReactNode; tone?: "muted" | "lime" | "amber" | "red" | "blue" }) {
  const tones: Record<string, string> = {
    muted: "bg-surface-2 text-muted border-edge",
    lime: "bg-accent/10 text-accent border-accent/30",
    amber: "bg-amber/10 text-amber border-amber/30",
    red: "bg-negative/10 text-negative border-negative/30",
    blue: "bg-blue/10 text-blue border-blue/30",
  };
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function SectionHead({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="mb-4">
      <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
      {sub && <p className="mt-0.5 text-sm text-muted">{sub}</p>}
    </div>
  );
}

export function EmptyState({ message }: { message: string }) {
  return (
    <div className="rounded-lg border border-edge bg-surface p-8 text-center text-sm text-muted">
      {message}
    </div>
  );
}

export function timeLabel(iso: string): string {
  return new Date(iso).toLocaleString("en-US", {
    weekday: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}
