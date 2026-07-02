"use client";

import { useState } from "react";
import { americanToDecimal, evPct, kellyFraction } from "@/lib/odds-math";
import { SectionHead } from "./ui";

export function KellyCalc() {
  const [bankroll, setBankroll] = useState(1000);
  const [odds, setOdds] = useState(148);
  const [winProb, setWinProb] = useState(42);

  const dec = americanToDecimal(odds || 100);
  const p = Math.min(99.9, Math.max(0.1, winProb)) / 100;
  const ev = evPct(p, dec);
  const fullKelly = kellyFraction(p, dec);

  const field =
    "w-full rounded-lg border border-edge bg-surface px-3 py-2 font-mono text-sm text-foreground outline-none transition-colors focus:border-accent";

  return (
    <div className="max-w-xl">
      <SectionHead
        title="Bankroll — Kelly Calculator"
        sub="How much to stake when you have an edge. Quarter-Kelly is the practical default — full Kelly assumes your win probability is exactly right."
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="text-sm text-muted">
          Bankroll ($)
          <input type="number" min={1} value={bankroll} onChange={(e) => setBankroll(Number(e.target.value))} className={`mt-1 ${field}`} />
        </label>
        <label className="text-sm text-muted">
          American odds
          <input type="number" value={odds} onChange={(e) => setOdds(Number(e.target.value))} className={`mt-1 ${field}`} />
        </label>
        <label className="text-sm text-muted">
          Your fair win %
          <input type="number" min={1} max={99} value={winProb} onChange={(e) => setWinProb(Number(e.target.value))} className={`mt-1 ${field}`} />
        </label>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <Stat label="Expected value" value={`${ev >= 0 ? "+" : ""}${(ev * 100).toFixed(2)}%`} tone={ev > 0 ? "lime" : "red"} />
        <Stat label="Full Kelly" value={`${(fullKelly * 100).toFixed(1)}% · $${(fullKelly * bankroll).toFixed(0)}`} />
        <Stat
          label="¼ Kelly (recommended)"
          value={`${((fullKelly / 4) * 100).toFixed(1)}% · $${((fullKelly / 4) * bankroll).toFixed(0)}`}
          tone="lime"
        />
      </div>
      {ev <= 0 && (
        <p className="mt-4 rounded-lg border border-negative/30 bg-negative/10 px-4 py-3 text-sm text-negative">
          Negative EV at these numbers — the correct stake is $0. No bet is also a decision.
        </p>
      )}
    </div>
  );
}

function Stat({ label, value, tone }: { label: string; value: string; tone?: "lime" | "red" }) {
  return (
    <div className="rounded-lg border border-edge bg-surface p-4">
      <div className="text-[11px] uppercase tracking-wider text-muted">{label}</div>
      <div
        className={`mt-1 font-mono text-lg font-semibold ${
          tone === "lime" ? "text-accent" : tone === "red" ? "text-negative" : "text-foreground"
        }`}
      >
        {value}
      </div>
    </div>
  );
}
