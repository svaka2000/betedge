import { NextResponse } from "next/server";
import { DEMO_EVENTS } from "@/lib/demo-data";
import type { Bookmaker, GameEvent } from "@/lib/types";

// The Odds API free tier = 500 credits/month; one regions×markets request
// costs (#markets × #regions) credits. We cache for 5 minutes per sport to
// stay well inside quota (~2 sports × 3 markets × 288 fetches/day worst case
// would blow it — the cache brings it to ~few hundred credits/month).
export const revalidate = 300;

const SPORTS = ["baseball_mlb", "basketball_wnba"];
const SHARP_BOOKS = new Set(["pinnacle"]);
const EXCHANGES = new Set(["kalshi", "polymarket"]);

// Naming books explicitly costs 1 region-equivalent per 10 books instead of
// paying per region — 10 curated books incl. Pinnacle for 3 credits/snapshot.
const BOOKMAKERS = [
  "pinnacle",
  "draftkings",
  "fanduel",
  "betmgm",
  "williamhill_us",
  "espnbet",
  "betrivers",
  "fanatics",
  "bovada",
  "lowvig",
].join(",");

async function fetchLiveOdds(apiKey: string): Promise<GameEvent[]> {
  const events: GameEvent[] = [];
  for (const sport of SPORTS) {
    const url =
      `https://api.the-odds-api.com/v4/sports/${sport}/odds` +
      `?apiKey=${apiKey}&bookmakers=${BOOKMAKERS}&markets=h2h,spreads,totals&oddsFormat=american`;
    const res = await fetch(url, { next: { revalidate: 300 } });
    if (!res.ok) continue;
    const data = (await res.json()) as GameEvent[];
    for (const ev of data) {
      ev.bookmakers = ev.bookmakers.map((b: Bookmaker) => ({
        ...b,
        sharp: SHARP_BOOKS.has(b.key),
        source: EXCHANGES.has(b.key) ? "exchange" : "sportsbook",
      }));
      events.push(ev);
    }
  }
  return events;
}

export async function GET() {
  const apiKey = process.env.ODDS_API_KEY;

  if (apiKey) {
    try {
      const events = await fetchLiveOdds(apiKey);
      if (events.length > 0) {
        return NextResponse.json({
          demo: false,
          fetched_at: new Date().toISOString(),
          events,
        });
      }
    } catch {
      // fall through to demo snapshot
    }
  }

  return NextResponse.json({
    demo: true,
    fetched_at: new Date().toISOString(),
    events: DEMO_EVENTS,
  });
}
