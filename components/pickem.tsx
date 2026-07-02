import type { PickemEdge } from "@/lib/engine";
import { EmptyState, Pill, SectionHead } from "./ui";

// 5-pick Flex breakeven — the easiest PrizePicks bar to clear.
const FLEX5_BREAKEVEN = 0.5425;

export function Pickem({ edges }: { edges: PickemEdge[] }) {
  return (
    <div>
      <SectionHead
        title="Pick'em X-Ray"
        sub="PrizePicks lines vs devigged sportsbook consensus. A 5-pick Flex breaks even at ~54.3% per leg — legs clearing that bar are +EV."
      />
      {edges.length === 0 ? (
        <EmptyState message="No pick'em props found in the current slate." />
      ) : (
        <div className="overflow-x-auto rounded-lg border border-edge bg-surface">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-edge text-left text-[11px] uppercase tracking-wider text-muted">
                <th className="px-3 py-2.5 font-medium">Player</th>
                <th className="px-3 py-2.5 font-medium">Stat</th>
                <th className="px-3 py-2.5 font-medium text-right">PP line</th>
                <th className="px-3 py-2.5 font-medium text-right">Book consensus</th>
                <th className="px-3 py-2.5 font-medium text-right">Gap</th>
                <th className="px-3 py-2.5 font-medium">Play</th>
                <th className="px-3 py-2.5 font-medium text-right">Est. win %</th>
              </tr>
            </thead>
            <tbody>
              {edges.map((e, i) => {
                const clears = e.estWinProb !== undefined && e.estWinProb >= FLEX5_BREAKEVEN;
                return (
                  <tr
                    key={`${e.eventId}-${e.player}-${i}`}
                    className="border-b border-edge/60 last:border-0 transition-colors hover:bg-surface-2"
                  >
                    <td className="px-3 py-2.5">
                      <div className="font-medium">{e.player}</div>
                      <div className="text-xs text-muted">{e.matchup}</div>
                    </td>
                    <td className="px-3 py-2.5">{e.statName}</td>
                    <td className="px-3 py-2.5 text-right font-mono">{e.ppLine}</td>
                    <td className="px-3 py-2.5 text-right font-mono text-muted">
                      {e.consensusLine}
                      <span className="ml-1 text-[10px]">({e.booksCounted} books)</span>
                    </td>
                    <td
                      className={`px-3 py-2.5 text-right font-mono ${
                        Math.abs(e.lineDelta) >= 1 ? "text-accent font-semibold" : "text-muted"
                      }`}
                    >
                      {e.lineDelta > 0 ? "+" : ""}
                      {e.lineDelta.toFixed(1)}
                    </td>
                    <td className="px-3 py-2.5">
                      {e.recommend === "PASS" ? (
                        <Pill tone="muted">PASS</Pill>
                      ) : (
                        <Pill tone={e.recommend === "MORE" ? "lime" : "amber"}>{e.recommend}</Pill>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono">
                      {e.estWinProb !== undefined ? (
                        <span className={clears ? "text-positive font-semibold" : "text-foreground"}>
                          {(e.estWinProb * 100).toFixed(0)}%
                          {clears && <span className="ml-1 text-[10px]">✓ 5-Flex</span>}
                        </span>
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <p className="mt-2 text-xs text-muted">
        Win % is an estimate from the sharp book&apos;s devigged probability at the book line, shifted
        for the line gap. Breakevens: 2-Power 57.7% · 3-Power 58.5% · 5-Flex 54.3% · 6-Flex 54.2% per leg.
      </p>
    </div>
  );
}
