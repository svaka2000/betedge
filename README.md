# ▲ BetEdge AI

**Every book. Every line. One edge.** — AI-powered sports-betting analytics: line shopping across every major sportsbook (plus Kalshi and PrizePicks), +EV screening against the devigged sharp line, arbitrage detection, and pick'em soft-line scanning. Claude explains every edge in plain English, grounded strictly in the computed numbers.

> **BetEdge is not a sportsbook.** It never accepts, places, or brokers wagers — it is an analytics and education tool. 21+ · Gambling problem? Call 1-800-GAMBLER.

## The five tools

| Tool | What it does |
|---|---|
| **Best Bets** | Every price graded vs the devigged Pinnacle fair line (worst-case devig — the most conservative method). EV%, fair win prob, ¼-Kelly stake, AI explanation. |
| **Line Shop** | Odds matrix across ~9 books incl. fee-adjusted Kalshi. Best price highlighted. |
| **Arb Radar** | 2-way arbitrage with exact stake splits and locked profit. |
| **Pick'em X-Ray** | PrizePicks lines vs book consensus; flags legs clearing the 54.3% 5-Flex breakeven. |
| **Bankroll** | Kelly calculator with quarter-Kelly defaults. |

## Run it

```bash
npm install
npm run dev            # works with ZERO keys — bundled demo snapshot
npx tsx scripts/verify-math.ts   # quant engine sanity checks
```

Add keys in `.env.local` (see `.env.example`) to go live:
- `ODDS_API_KEY` — The Odds API free tier (500 credits/mo; the route uses the 10-named-books trick = 3 credits/snapshot with a 5-min cache)
- `ANTHROPIC_API_KEY` — live Claude analysis

## Docs

- [PLAN.md](PLAN.md) — product plan, architecture, human gates, roadmap
- [RESEARCH.md](RESEARCH.md) — the full 8-topic deep-research corpus (BettingPros/PrizePicks/Kalshi teardowns, +EV tool landscape, odds APIs, betting math, legal/compliance, AI differentiation)

Built with Next.js 16 · Tailwind 4 · The Odds API · Claude.
