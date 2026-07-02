# BetEdge AI — Product Plan

*2026-07-01 · Built from an 8-agent deep-research workflow (full findings in [RESEARCH.md](RESEARCH.md))*

## Positioning

**"The AI analyst, not AI picks."** A web-first casual-quant terminal in the wide-open $20–35/mo gap between BettingPros (slick but mathematically shallow, unaudited 55–60% win claims) and OddsJam ($199/mo, powerful but can't explain anything). One unified odds screen treats sportsbooks, PrizePicks, and Kalshi as first-class "books"; a deterministic devig engine computes every edge; Claude's ONLY job is explaining the math in plain English with receipts.

**Launch wedge: the PrizePicks soft-line detector.** PP lines average ~1.5 pts off market consensus and lag news; PP pays the same multiplier on both sides; a 5-pick Flex breaks even at ~54.3% per leg. Devigged sharp consensus systematically manufactures +EV entries for PP's ~2M paying users — and no incumbent serves them with a devig-based scanner at consumer UX quality.

**Trust moat:** worst-case devig as the display default, published methodology, and (P2) an immutable pick ledger graded on closing line value — the auditability attack BettingPros can't copy.

## What shipped in v1 (today)

- **Best Bets** — every price graded vs the devigged Pinnacle fair line (worst-case method), EV%, fair win prob, ¼-Kelly stake, "Ask AI" explanation per bet
- **Line Shop** — full odds matrix per game/market across ~9 books incl. Kalshi (fee-adjusted: cost = ask + 0.07·C·(1−C)), best price highlighted
- **Arb Radar** — 2-way arbitrage scan across best prices, stake split + locked profit for any bankroll
- **Pick'em X-Ray** — PrizePicks line vs book consensus, MORE/LESS calls, est. win % vs the 54.3% 5-Flex breakeven
- **Bankroll** — Kelly calculator with quarter-Kelly default and "no bet is also a decision" honesty
- **AI Analyst** — `/api/analyze`: Claude explains the computed numbers only (never invents probabilities); template fallback + per-IP rate limit when keyless
- **Data layer** — `/api/odds`: The Odds API v4 with the `bookmakers=` quota hack (10 named books = 1 region-equivalent = 3 credits/snapshot), 5-min cache; bundled demo snapshot when keyless
- **Compliance chrome** — persistent "not a sportsbook / 21+ / 1-800-GAMBLER" footer, no locks/guaranteed language, FTC affiliate disclosure line, methodology page

## Architecture

```
app/
  page.tsx          landing (stats computed live from the real engine)
  app/page.tsx      dashboard (5 tabs, client-side engine over /api/odds)
  api/odds/         The Odds API proxy + cache + demo fallback
  api/analyze/      Claude explanation route + rate limit + demo fallback
lib/
  types.ts          mirrors The Odds API v4 shapes (live data drops in unchanged)
  odds-math.ts      conversions · devig (mult/add/power/worst-case) · EV · Kelly · arb · Kalshi fees · pick'em breakevens
  demo-data.ts      hand-tuned snapshot: 6 events, 9 books, planted edges of every type
  engine.ts         findEvBets · findArbs · lineShop · findPickemEdges
```

## Human gates (Samarth)

1. **ODDS_API_KEY** — free signup at the-odds-api.com (500 credits/mo). Add in Vercel → live game lines replace demo.
2. **ANTHROPIC_API_KEY** — live Claude analysis (route already rate-limited; move to Upstash before promoting).
3. **Business structure before any affiliate revenue** — sportsbook affiliate programs require 21+ account holders and state registrations background-check 10%+ owners → parent-owned LLC (same gate as Infuse/FlipCheck). DFS (PrizePicks/Underdog) referral programs are the lowest-friction start; no state licensing.
4. **Payments** — Stripe prohibits "sports forecasting/odds-making": underwrite as sports-data-analytics SaaS, get written pre-approval, keep "picks" out of descriptors.

## Roadmap

**P2 — Trust + retention:** pick ledger (log every surfaced bet, grade CLV vs devigged close — start archiving snapshots to a DB *now*, the corpus is the moat) · player props via event-odds endpoints (lazy-load per event; props cost 10–50× game lines) · Underdog lines (us_dfs region) · staleness labels + signal suppression on old quotes · natural-language screener ("NBA unders with 3%+ edge").

**P3 — Monetize:** free tier = odds screen + 3 AI bets/day + PP soft line of the day (shareable) · Premium ~$24.99/mo = full feed, unlimited slip grading, Flex optimizer, alerts · DFS affiliate first, then sportsbook CPA in free-registration states (NY/NJ/IL/IA/CT) · `includeLinks=true` deep links wrapped with affiliate tags.

## Key risks (full list in RESEARCH.md)

- **Free-tier staleness = false signals** — timestamp every quote, suppress stale edges (OddsShopper's ~75% false-arb complaint is the cautionary tale)
- **Kalshi regulatory volatility** (June 2026 CFTC proposal on prop-type contracts) — module stays decoupled, degrades gracefully
- **Data sourcing** — licensed feeds only (Swish v. OddsJam, $100M, makes scraping litigable)
- **Users get limited** by books when they win — coach on limit risk, spread across platforms, set honest expectations
