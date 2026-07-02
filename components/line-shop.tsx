"use client";

import { useMemo, useState } from "react";
import type { GameEvent } from "@/lib/types";
import { marketLabel } from "@/lib/types";
import { lineShop } from "@/lib/engine";
import { EmptyState, Odds, SectionHead, timeLabel } from "./ui";

export function LineShop({ events }: { events: GameEvent[] }) {
  const [eventId, setEventId] = useState(events[0]?.id ?? "");
  const event = events.find((e) => e.id === eventId) ?? events[0];

  const marketKeys = useMemo(() => {
    if (!event) return [];
    const keys = new Set<string>();
    for (const b of event.bookmakers) {
      if (b.source === "pickem") continue;
      for (const mm of b.markets) keys.add(mm.key);
    }
    return [...keys];
  }, [event]);

  const [marketKey, setMarketKey] = useState<string>("h2h");
  const effectiveMarket = marketKeys.includes(marketKey) ? marketKey : (marketKeys[0] ?? "h2h");

  if (!event) return <EmptyState message="No games available." />;

  const { books, rows } = lineShop(event, effectiveMarket);

  return (
    <div>
      <SectionHead
        title="Line Shop"
        sub="Every book's price side by side. Lime = best available. Over a season, taking the best number is worth 1–2% of handle."
      />
      <div className="mb-4 flex flex-wrap gap-2">
        <select
          value={event.id}
          onChange={(e) => setEventId(e.target.value)}
          aria-label="Select game"
          className="cursor-pointer rounded-lg border border-edge bg-surface px-3 py-2 text-sm outline-none transition-colors focus:border-accent"
        >
          {events.map((ev) => (
            <option key={ev.id} value={ev.id}>
              {ev.away_team} @ {ev.home_team} ({ev.sport_title})
            </option>
          ))}
        </select>
        <select
          value={effectiveMarket}
          onChange={(e) => setMarketKey(e.target.value)}
          aria-label="Select market"
          className="cursor-pointer rounded-lg border border-edge bg-surface px-3 py-2 text-sm outline-none transition-colors focus:border-accent"
        >
          {marketKeys.map((k) => (
            <option key={k} value={k}>
              {marketLabel(k)}
            </option>
          ))}
        </select>
      </div>

      <div className="mb-2 text-xs text-muted">{timeLabel(event.commence_time)}</div>

      <div className="overflow-x-auto rounded-lg border border-edge bg-surface">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-edge text-left text-[11px] uppercase tracking-wider text-muted">
              <th className="sticky left-0 bg-surface px-3 py-2.5 font-medium">Outcome</th>
              {books.map((b) => (
                <th key={b.key} className="px-3 py-2.5 text-right font-medium whitespace-nowrap">
                  {b.title}
                  {b.source === "exchange" && <span className="ml-1 text-blue">◆</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.outcomeName} className="border-b border-edge/60 last:border-0 transition-colors hover:bg-surface-2">
                <td className="sticky left-0 bg-surface px-3 py-2.5 font-medium whitespace-nowrap">
                  {row.outcomeName}
                </td>
                {books.map((b) => {
                  const p = row.prices[b.key];
                  const best = row.bestBooks.includes(b.key);
                  return (
                    <td
                      key={b.key}
                      className={`px-3 py-2.5 text-right ${best ? "bg-accent/10" : ""}`}
                    >
                      {p ? <Odds value={p.american} best={best} /> : <span className="text-muted">—</span>}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-muted">◆ = exchange (Kalshi event contracts, converted to american odds)</p>
    </div>
  );
}
