"use client";

import { useState } from "react";
import type { ArbOpp } from "@/lib/engine";
import { EmptyState, Odds, Pill, SectionHead } from "./ui";

export function ArbList({ arbs }: { arbs: ArbOpp[] }) {
  const [stake, setStake] = useState(100);

  return (
    <div>
      <SectionHead
        title="Arb Radar"
        sub="Markets where the best prices across books guarantee profit on both sides. Rare, small, and gone fast — verify prices before betting."
      />
      <label className="mb-4 flex items-center gap-2 text-sm text-muted">
        Total stake
        <input
          type="number"
          min={10}
          value={stake}
          onChange={(e) => setStake(Math.max(0, Number(e.target.value)))}
          className="w-28 rounded-lg border border-edge bg-surface px-3 py-1.5 font-mono text-sm text-foreground outline-none transition-colors focus:border-accent"
        />
      </label>

      {arbs.length === 0 ? (
        <EmptyState message="No arbitrage above 0% right now. Arbs appear when books disagree — usually around injury news and line moves." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {arbs.map((arb, i) => (
            <div key={i} className="rounded-lg border border-accent/40 bg-surface p-4">
              <div className="mb-2 flex items-center justify-between">
                <div>
                  <div className="font-medium">{arb.matchup}</div>
                  <div className="text-xs text-muted">
                    {arb.sportTitle} · {arb.lineDescription}
                  </div>
                </div>
                <Pill tone="lime">+{(arb.profitPct * 100).toFixed(2)}% locked</Pill>
              </div>
              <div className="space-y-2">
                {arb.legs.map((leg, j) => (
                  <div
                    key={j}
                    className="flex items-center justify-between rounded bg-surface-2 px-3 py-2 text-sm"
                  >
                    <div>
                      <span className="font-medium">{leg.outcomeName}</span>
                      <span className="ml-2 text-xs text-muted">{leg.bookTitle}</span>
                    </div>
                    <div className="text-right">
                      <Odds value={leg.priceAmerican} best />
                      <div className="font-mono text-xs text-muted">
                        stake ${(leg.stakePct * stake).toFixed(2)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-2 text-right font-mono text-xs text-accent">
                guaranteed profit ≈ ${(arb.profitPct * stake).toFixed(2)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
