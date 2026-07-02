import type { BookMarket, Bookmaker, GameEvent, Outcome } from "./types";
import { marketLabel } from "./types";
import {
  americanToDecimal,
  arbitrage,
  decimalToAmerican,
  devig,
  evPct,
  impliedFromAmerican,
  kellyFraction,
  type DevigMethod,
} from "./odds-math";

// ---------------------------------------------------------------------------
// Grouping: split a book's market into devig groups — sets of mutually
// exclusive outcomes that share one line (a moneyline, one total number,
// one spread magnitude, one player+line prop).
// ---------------------------------------------------------------------------

function groupKeyFor(marketKey: string, out: Outcome): string {
  if (marketKey === "h2h") return "ml";
  if (marketKey === "spreads") return `s:${Math.abs(out.point ?? 0)}`;
  if (marketKey === "totals") return `t:${out.point}`;
  return `p:${out.description ?? ""}:${out.point}`; // player props
}

function devigGroups(marketKey: string, market: BookMarket): Map<string, Outcome[]> {
  const groups = new Map<string, Outcome[]>();
  for (const out of market.outcomes) {
    const k = groupKeyFor(marketKey, out);
    const arr = groups.get(k) ?? [];
    arr.push(out);
    groups.set(k, arr);
  }
  return groups;
}

function outcomeLabel(marketKey: string, out: Outcome): string {
  if (marketKey === "h2h") return out.name;
  if (marketKey === "spreads") return `${out.name} ${out.point! > 0 ? "+" : ""}${out.point}`;
  if (marketKey === "totals") return `${out.name} ${out.point}`;
  return `${out.description} ${out.name} ${out.point}`;
}

function fairProbsFor(marketKey: string, group: Outcome[], method: DevigMethod): Map<string, number> {
  const implied = group.map((o) => impliedFromAmerican(o.price));
  const fair = devig(implied, method);
  const map = new Map<string, number>();
  group.forEach((o, i) => map.set(o.name + "|" + (o.description ?? ""), fair[i]));
  return map;
}

const isBettable = (b: Bookmaker) => b.source !== "pickem";

// ---------------------------------------------------------------------------
// +EV screener: devig the sharp book (Pinnacle) to get fair probabilities,
// then price every other book's offer against that fair line.
// ---------------------------------------------------------------------------

export interface EvBet {
  eventId: string;
  matchup: string;
  sportTitle: string;
  commenceTime: string;
  marketKey: string;
  marketName: string;
  outcomeName: string;
  bookKey: string;
  bookTitle: string;
  priceAmerican: number;
  fairProb: number;
  fairAmerican: number;
  evPct: number;
  kellyPct: number; // quarter-Kelly, % of bankroll
  sharpBook: string;
}

export function findEvBets(
  events: GameEvent[],
  opts: { method?: DevigMethod; minEvPct?: number } = {}
): EvBet[] {
  // worst-case devig by default: display the most conservative edge
  const method = opts.method ?? "worstcase";
  const minEv = opts.minEvPct ?? 0.005;
  const bets: EvBet[] = [];

  for (const ev of events) {
    const sharp = ev.bookmakers.find((b) => b.sharp);
    if (!sharp) continue;
    const matchup = `${ev.away_team} @ ${ev.home_team}`;

    for (const sharpMarket of sharp.markets) {
      const sharpGroups = devigGroups(sharpMarket.key, sharpMarket);
      const fairByGroup = new Map<string, Map<string, number>>();
      for (const [gk, group] of sharpGroups) {
        if (group.length < 2) continue; // need the full market to devig
        fairByGroup.set(gk, fairProbsFor(sharpMarket.key, group, method));
      }

      for (const bk of ev.bookmakers) {
        if (bk.sharp || !isBettable(bk)) continue;
        const market = bk.markets.find((mm) => mm.key === sharpMarket.key);
        if (!market) continue;
        for (const out of market.outcomes) {
          const fairMap = fairByGroup.get(groupKeyFor(sharpMarket.key, out));
          if (!fairMap) continue; // sharp book doesn't hang this exact line
          const fairProb = fairMap.get(out.name + "|" + (out.description ?? ""));
          if (fairProb === undefined) continue;
          const dec = americanToDecimal(out.price);
          const edge = evPct(fairProb, dec);
          if (edge < minEv) continue;
          bets.push({
            eventId: ev.id,
            matchup,
            sportTitle: ev.sport_title,
            commenceTime: ev.commence_time,
            marketKey: market.key,
            marketName: marketLabel(market.key),
            outcomeName: outcomeLabel(market.key, out),
            bookKey: bk.key,
            bookTitle: bk.title,
            priceAmerican: out.price,
            fairProb,
            fairAmerican: decimalToAmerican(1 / fairProb),
            evPct: edge,
            kellyPct: kellyFraction(fairProb, dec) * 0.25,
            sharpBook: sharp.title,
          });
        }
      }
    }
  }

  return bets.sort((a, b) => b.evPct - a.evPct);
}

// ---------------------------------------------------------------------------
// Arbitrage scanner: best price per side across all books; flag any market
// where the inverse-odds sum drops below 1.
// ---------------------------------------------------------------------------

export interface ArbLeg {
  outcomeName: string;
  bookTitle: string;
  priceAmerican: number;
  stakePct: number;
}

export interface ArbOpp {
  eventId: string;
  matchup: string;
  sportTitle: string;
  marketName: string;
  lineDescription: string;
  profitPct: number;
  legs: ArbLeg[];
}

export function findArbs(events: GameEvent[]): ArbOpp[] {
  const arbs: ArbOpp[] = [];

  for (const ev of events) {
    // group key -> outcome name -> best offer
    const best = new Map<string, Map<string, { out: Outcome; book: Bookmaker }>>();
    const marketOfGroup = new Map<string, string>();

    for (const bk of ev.bookmakers) {
      if (!isBettable(bk)) continue;
      for (const market of bk.markets) {
        for (const out of market.outcomes) {
          const gk = market.key + "::" + groupKeyFor(market.key, out);
          marketOfGroup.set(gk, market.key);
          const sides = best.get(gk) ?? new Map();
          const cur = sides.get(out.name + "|" + (out.description ?? ""));
          if (!cur || americanToDecimal(out.price) > americanToDecimal(cur.out.price)) {
            sides.set(out.name + "|" + (out.description ?? ""), { out, book: bk });
          }
          best.set(gk, sides);
        }
      }
    }

    for (const [gk, sides] of best) {
      if (sides.size !== 2) continue; // 2-way markets only for v1
      const legs = [...sides.values()];
      const res = arbitrage(legs.map((l) => americanToDecimal(l.out.price)));
      // 0.1% floor: filters float-borderline pairs and dust arbs that would
      // read as false signals (fees/slippage eat anything smaller anyway).
      if (!res.isArb || res.profitPct < 0.001) continue;
      const marketKey = marketOfGroup.get(gk)!;
      const first = legs[0].out;
      const lineDescription =
        marketKey === "h2h"
          ? "Moneyline"
          : marketKey === "totals"
            ? `Total ${first.point}`
            : marketKey === "spreads"
              ? `Spread ${Math.abs(first.point ?? 0)}`
              : `${first.description} ${first.point}`;
      arbs.push({
        eventId: ev.id,
        matchup: `${ev.away_team} @ ${ev.home_team}`,
        sportTitle: ev.sport_title,
        marketName: marketLabel(marketKey),
        lineDescription,
        profitPct: res.profitPct,
        legs: legs.map((l, i) => ({
          outcomeName: outcomeLabel(marketKey, l.out),
          bookTitle: l.book.title,
          priceAmerican: l.out.price,
          stakePct: res.stakesPct[i],
        })),
      });
    }
  }

  return arbs.sort((a, b) => b.profitPct - a.profitPct);
}

// ---------------------------------------------------------------------------
// Line shop: full odds matrix for one event+market, best price highlighted.
// ---------------------------------------------------------------------------

export interface LineShopRow {
  outcomeName: string;
  prices: Record<string, { american: number; point?: number } | undefined>;
  bestBooks: string[];
  bestAmerican: number;
}

export interface LineShopResult {
  books: { key: string; title: string; source: string }[];
  rows: LineShopRow[];
}

export function lineShop(event: GameEvent, marketKey: string): LineShopResult {
  const books = event.bookmakers
    .filter((b) => isBettable(b) && b.markets.some((mm) => mm.key === marketKey))
    .map((b) => ({ key: b.key, title: b.title, source: b.source ?? "sportsbook" }));

  const rowMap = new Map<string, LineShopRow>();
  for (const bk of event.bookmakers) {
    if (!isBettable(bk)) continue;
    const market = bk.markets.find((mm) => mm.key === marketKey);
    if (!market) continue;
    for (const out of market.outcomes) {
      const label = outcomeLabel(marketKey, out);
      const row =
        rowMap.get(label) ??
        ({ outcomeName: label, prices: {}, bestBooks: [], bestAmerican: -Infinity } as LineShopRow);
      row.prices[bk.key] = { american: out.price, point: out.point };
      rowMap.set(label, row);
    }
  }

  for (const row of rowMap.values()) {
    let bestDec = 0;
    for (const [bkKey, p] of Object.entries(row.prices)) {
      if (!p) continue;
      const dec = americanToDecimal(p.american);
      if (dec > bestDec + 1e-9) {
        bestDec = dec;
        row.bestBooks = [bkKey];
        row.bestAmerican = p.american;
      } else if (Math.abs(dec - bestDec) < 1e-9) {
        row.bestBooks.push(bkKey);
      }
    }
  }

  return { books, rows: [...rowMap.values()] };
}

// ---------------------------------------------------------------------------
// Pick'em scanner: compare PrizePicks lines to sportsbook consensus and flag
// soft lines. Win-prob estimate uses the sharp book's devigged probability at
// the book line, shifted ~5% per point of line advantage (rough heuristic,
// surfaced as an estimate).
// ---------------------------------------------------------------------------

export interface PickemEdge {
  eventId: string;
  matchup: string;
  player: string;
  statName: string;
  ppLine: number;
  consensusLine: number;
  lineDelta: number;
  recommend: "MORE" | "LESS" | "PASS";
  estWinProb?: number;
  booksCounted: number;
}

export function findPickemEdges(events: GameEvent[]): PickemEdge[] {
  const edges: PickemEdge[] = [];

  for (const ev of events) {
    const pp = ev.bookmakers.find((b) => b.source === "pickem");
    if (!pp) continue;
    const sharp = ev.bookmakers.find((b) => b.sharp);

    for (const ppMarket of pp.markets) {
      // one entry per player
      const players = new Map<string, Outcome>();
      for (const out of ppMarket.outcomes) {
        if (out.description && !players.has(out.description)) players.set(out.description, out);
      }

      for (const [player, ppOut] of players) {
        const bookLines: number[] = [];
        for (const bk of ev.bookmakers) {
          if (!isBettable(bk)) continue;
          const market = bk.markets.find((mm) => mm.key === ppMarket.key);
          if (!market) continue;
          const line = market.outcomes.find((o2) => o2.description === player && o2.point !== undefined);
          if (line) bookLines.push(line.point!);
        }
        if (bookLines.length === 0) continue;
        const sorted = [...bookLines].sort((a, b) => a - b);
        const consensus = sorted[Math.floor(sorted.length / 2)];
        const ppLine = ppOut.point!;
        const delta = consensus - ppLine; // positive → PP line is LOW → MORE is soft
        const recommend: PickemEdge["recommend"] =
          delta >= 0.5 ? "MORE" : delta <= -0.5 ? "LESS" : "PASS";

        let estWinProb: number | undefined;
        if (recommend !== "PASS" && sharp) {
          const sharpMarket = sharp.markets.find((mm) => mm.key === ppMarket.key);
          const group = sharpMarket?.outcomes.filter(
            (o2) => o2.description === player && o2.point === consensus
          );
          if (group && group.length === 2) {
            const fair = devig(group.map((g) => impliedFromAmerican(g.price)), "power");
            const overIdx = group.findIndex((g) => g.name === "Over");
            const fairSide = recommend === "MORE" ? fair[overIdx] : fair[1 - overIdx];
            estWinProb = Math.min(0.68, Math.max(0.5, fairSide + Math.abs(delta) * 0.05));
          }
        }

        edges.push({
          eventId: ev.id,
          matchup: `${ev.away_team} @ ${ev.home_team}`,
          player,
          statName: marketLabel(ppMarket.key),
          ppLine,
          consensusLine: consensus,
          lineDelta: delta,
          recommend,
          estWinProb,
          booksCounted: bookLines.length,
        });
      }
    }
  }

  return edges.sort(
    (a, b) => Math.abs(b.lineDelta) - Math.abs(a.lineDelta) || (b.estWinProb ?? 0) - (a.estWinProb ?? 0)
  );
}
