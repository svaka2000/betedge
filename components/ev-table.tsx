"use client";

import { useState } from "react";
import type { EvBet } from "@/lib/engine";
import { EvBadge, EmptyState, Odds, Pill, SectionHead, timeLabel } from "./ui";
import { formatAmerican } from "@/lib/odds-math";

export function EvTable({ bets }: { bets: EvBet[] }) {
  const [active, setActive] = useState<EvBet | null>(null);
  const [analysis, setAnalysis] = useState<string>("");
  const [loading, setLoading] = useState(false);

  async function explain(bet: EvBet) {
    setActive(bet);
    setAnalysis("");
    setLoading(true);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(bet),
      });
      const data = await res.json();
      setAnalysis(data.analysis ?? data.error ?? "Analysis unavailable.");
    } catch {
      setAnalysis("Analysis unavailable right now.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <SectionHead
        title="Best Bets — +EV Screener"
        sub="Every price on the board vs the devigged Pinnacle fair line (worst-case method — the most conservative). Sorted by expected value."
      />
      {bets.length === 0 ? (
        <EmptyState message="No +EV bets above threshold right now. Lines move — check back soon." />
      ) : (
        <div className="overflow-x-auto rounded-lg border border-edge bg-surface">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-edge text-left text-[11px] uppercase tracking-wider text-muted">
                <th className="px-3 py-2.5 font-medium">Game</th>
                <th className="px-3 py-2.5 font-medium">Bet</th>
                <th className="px-3 py-2.5 font-medium">Book</th>
                <th className="px-3 py-2.5 font-medium text-right">Price</th>
                <th className="px-3 py-2.5 font-medium text-right">Fair</th>
                <th className="px-3 py-2.5 font-medium text-right">Edge</th>
                <th className="px-3 py-2.5 font-medium text-right">¼ Kelly</th>
                <th className="px-3 py-2.5 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {bets.map((b, i) => (
                <tr
                  key={`${b.eventId}-${b.bookKey}-${b.outcomeName}-${i}`}
                  className="border-b border-edge/60 last:border-0 transition-colors hover:bg-surface-2"
                >
                  <td className="px-3 py-2.5">
                    <div className="font-medium">{b.matchup}</div>
                    <div className="text-xs text-muted">
                      {b.sportTitle} · {timeLabel(b.commenceTime)}
                    </div>
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="font-medium">{b.outcomeName}</div>
                    <div className="text-xs text-muted">{b.marketName}</div>
                  </td>
                  <td className="px-3 py-2.5">
                    <Pill tone={b.bookKey === "kalshi" ? "blue" : "muted"}>{b.bookTitle}</Pill>
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <Odds value={b.priceAmerican} best />
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono text-muted">
                    {formatAmerican(b.fairAmerican)}
                    <div className="text-[10px]">{(b.fairProb * 100).toFixed(1)}% win</div>
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <EvBadge ev={b.evPct} />
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono text-muted">
                    {(b.kellyPct * 100).toFixed(1)}%
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <button
                      onClick={() => explain(b)}
                      className="cursor-pointer rounded border border-accent/40 px-2.5 py-1 text-xs font-medium text-accent transition-colors duration-200 hover:bg-accent hover:text-[#070b12]"
                      aria-label={`AI analysis for ${b.outcomeName}`}
                    >
                      Ask AI
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {active && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          onClick={() => setActive(null)}
        >
          <div
            className="w-full max-w-lg rounded-xl border border-edge bg-surface p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-1 flex items-center justify-between">
              <h3 className="font-semibold">AI Analysis</h3>
              <button
                onClick={() => setActive(null)}
                className="cursor-pointer rounded p-1 text-muted transition-colors hover:text-foreground"
                aria-label="Close"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
            <p className="mb-3 text-sm text-muted">
              {active.outcomeName} · {active.bookTitle} {formatAmerican(active.priceAmerican)}
            </p>
            {loading ? (
              <div className="flex items-center gap-2 py-6 text-sm text-muted">
                <span className="h-2 w-2 animate-pulse rounded-full bg-accent" />
                Running the numbers…
              </div>
            ) : (
              <div className="whitespace-pre-wrap text-sm leading-relaxed">{analysis}</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
