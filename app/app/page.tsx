"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { OddsResponse } from "@/lib/types";
import { findArbs, findEvBets, findPickemEdges } from "@/lib/engine";
import { EvTable } from "@/components/ev-table";
import { LineShop } from "@/components/line-shop";
import { ArbList } from "@/components/arb-list";
import { Pickem } from "@/components/pickem";
import { KellyCalc } from "@/components/kelly-calc";
import { Pill } from "@/components/ui";

type Tab = "best" | "shop" | "arb" | "pickem" | "bankroll";

const TABS: { id: Tab; label: string }[] = [
  { id: "best", label: "Best Bets" },
  { id: "shop", label: "Line Shop" },
  { id: "arb", label: "Arb Radar" },
  { id: "pickem", label: "Pick'em X-Ray" },
  { id: "bankroll", label: "Bankroll" },
];

export default function Dashboard() {
  const [data, setData] = useState<OddsResponse | null>(null);
  const [error, setError] = useState(false);
  const [tab, setTab] = useState<Tab>("best");

  useEffect(() => {
    fetch("/api/odds")
      .then((r) => r.json())
      .then(setData)
      .catch(() => setError(true));
  }, []);

  const events = useMemo(() => data?.events ?? [], [data]);
  const evBets = useMemo(() => findEvBets(events), [events]);
  const arbs = useMemo(() => findArbs(events), [events]);
  const pickemEdges = useMemo(() => findPickemEdges(events), [events]);

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-edge bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
          <Link href="/" className="flex items-center gap-2 font-mono text-lg font-bold tracking-tight">
            <span className="text-accent">▲</span> BetEdge <span className="text-accent">AI</span>
          </Link>
          <div className="flex items-center gap-2">
            {data?.demo && <Pill tone="amber">DEMO DATA</Pill>}
            {data && !data.demo && <Pill tone="lime">LIVE ODDS</Pill>}
            {data && (
              <span className="hidden font-mono text-xs text-muted sm:block">
                snapshot {new Date(data.fetched_at).toLocaleTimeString()}
              </span>
            )}
          </div>
        </div>
        <nav className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 pb-2" aria-label="Dashboard sections">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`cursor-pointer whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition-colors duration-200 ${
                tab === t.id
                  ? "bg-accent text-[#070b12]"
                  : "text-muted hover:bg-surface-2 hover:text-foreground"
              }`}
            >
              {t.label}
              {t.id === "best" && evBets.length > 0 && (
                <span className="ml-1.5 font-mono text-xs opacity-80">{evBets.length}</span>
              )}
              {t.id === "arb" && arbs.length > 0 && (
                <span className="ml-1.5 font-mono text-xs opacity-80">{arbs.length}</span>
              )}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6">
        {!data && !error && (
          <div className="space-y-3" aria-label="Loading odds">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-14 animate-pulse rounded-lg bg-surface" />
            ))}
          </div>
        )}
        {error && (
          <div className="rounded-lg border border-negative/30 bg-negative/10 p-6 text-sm">
            Couldn&apos;t load odds. Refresh to retry.
          </div>
        )}
        {data && (
          <>
            {tab === "best" && <EvTable bets={evBets} />}
            {tab === "shop" && <LineShop events={events} />}
            {tab === "arb" && <ArbList arbs={arbs} />}
            {tab === "pickem" && <Pickem edges={pickemEdges} />}
            {tab === "bankroll" && <KellyCalc />}
          </>
        )}
      </main>

      <footer className="border-t border-edge bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-4 text-center text-xs leading-relaxed text-muted">
          BetEdge AI is an analytics and education tool — not a sportsbook. We never accept, place, or
          broker wagers. Odds shown may be delayed; always verify at the book. 21+ only. Gambling
          problem? Call 1-800-GAMBLER.
        </div>
      </footer>
    </div>
  );
}
