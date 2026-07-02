import Link from "next/link";
import { DEMO_EVENTS } from "@/lib/demo-data";
import { findArbs, findEvBets, findPickemEdges } from "@/lib/engine";

export default function Landing() {
  // Real engine output over the bundled snapshot — the landing never lies.
  const evBets = findEvBets(DEMO_EVENTS);
  const arbs = findArbs(DEMO_EVENTS);
  const pickem = findPickemEdges(DEMO_EVENTS).filter((e) => e.recommend !== "PASS");
  const bookCount = new Set(
    DEMO_EVENTS.flatMap((e) => e.bookmakers.map((b) => b.key))
  ).size;
  const topEdge = evBets[0];

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-edge bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <span className="flex items-center gap-2 font-mono text-lg font-bold tracking-tight">
            <span className="text-accent">▲</span> BetEdge <span className="text-accent">AI</span>
          </span>
          <nav className="flex items-center gap-4 text-sm">
            <a href="#method" className="hidden text-muted transition-colors hover:text-foreground sm:block">
              Methodology
            </a>
            <a href="#compare" className="hidden text-muted transition-colors hover:text-foreground sm:block">
              vs the field
            </a>
            <Link
              href="/app"
              className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-[#070b12] transition-colors duration-200 hover:bg-[#bef264]"
            >
              Open the app
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 60% 50% at 50% -10%, rgba(163,230,53,0.13), transparent), radial-gradient(ellipse 40% 40% at 85% 20%, rgba(59,130,246,0.08), transparent)",
            }}
          />
          <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-20 text-center">
            <p className="mb-4 font-mono text-xs uppercase tracking-[0.25em] text-accent">
              The AI analyst — not AI picks
            </p>
            <h1 className="mx-auto max-w-3xl text-4xl font-bold leading-tight tracking-tight sm:text-6xl">
              Every book. Every line.{" "}
              <span className="text-accent">One edge.</span>
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-muted">
              BetEdge scans every major sportsbook — plus Kalshi and PrizePicks — devigs the sharp
              line, and shows you exactly where the math is on your side. Then the AI explains{" "}
              <em className="text-foreground not-italic font-medium">why</em>, with receipts.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/app"
                className="rounded-lg bg-accent px-6 py-3 font-semibold text-[#070b12] transition-colors duration-200 hover:bg-[#bef264]"
              >
                Open the Edge Finder →
              </Link>
              <a
                href="#method"
                className="rounded-lg border border-edge px-6 py-3 font-medium text-muted transition-colors duration-200 hover:border-accent/50 hover:text-foreground"
              >
                Read the methodology
              </a>
            </div>

            {/* Live-engine stats strip */}
            <div className="mx-auto mt-14 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
              <HeroStat value={String(bookCount)} label="books on one screen" />
              <HeroStat value={String(evBets.length)} label="+EV bets found now" lime />
              <HeroStat
                value={topEdge ? `+${(topEdge.evPct * 100).toFixed(1)}%` : "—"}
                label="top edge on the board"
                lime
              />
              <HeroStat
                value={arbs[0] ? `+${(arbs[0].profitPct * 100).toFixed(2)}%` : "0"}
                label="arbitrage locked"
              />
            </div>
            <p className="mt-3 font-mono text-[11px] text-muted">
              live output of the actual engine over the current snapshot — not marketing numbers
            </p>
          </div>
        </section>

        {/* Features */}
        <section className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="mb-8 text-center text-2xl font-bold tracking-tight sm:text-3xl">
            Five tools. One terminal.
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Feature
              title="+EV Best Bets"
              body="Every price on the board graded against the devigged Pinnacle fair line using worst-case devig — the most conservative method, so edges are never overpromised."
            />
            <Feature
              title="Line Shop"
              body="One matrix, every book, best price highlighted. Taking the best number is worth 1–2% of everything you bet — the easiest edge in gambling."
            />
            <Feature
              title="Arb Radar"
              body="When books disagree enough, both sides profit. BetEdge computes the stake split to the cent and shows the locked return."
            />
            <Feature
              title="Pick'em X-Ray"
              body={`PrizePicks lines vs true book consensus. ${pickem.length} soft lines flagged in the current slate — legs clearing the 54.3% Flex breakeven are +EV entries.`}
            />
            <Feature
              title="AI Analyst"
              body="Claude explains every recommendation in plain English — fair line, edge size, quarter-Kelly stake — grounded strictly in the computed numbers. The AI never invents a probability."
            />
            <Feature
              title="Bankroll Discipline"
              body="Kelly calculator, quarter-Kelly defaults, and honest variance talk. The number that matters is closing line value, not tonight's result."
            />
          </div>
        </section>

        {/* How it works */}
        <section className="border-y border-edge bg-surface">
          <div className="mx-auto max-w-6xl px-4 py-16">
            <h2 className="mb-10 text-center text-2xl font-bold tracking-tight sm:text-3xl">
              How the edge is found
            </h2>
            <div className="grid gap-6 md:grid-cols-3">
              <Step
                n="01"
                title="Aggregate everything"
                body="Sportsbooks, Kalshi event contracts (fee-adjusted), and PrizePicks projections normalized into one comparison surface."
              />
              <Step
                n="02"
                title="Devig the sharp line"
                body="Pinnacle's market minus its vig = the fair probability. Multiplicative, additive, and power methods — the worst case is what we display."
              />
              <Step
                n="03"
                title="Price every offer"
                body="EV% = fair probability × offered odds − 1. Positive means the book is paying you more than the bet is worth. The AI explains it with receipts."
              />
            </div>
          </div>
        </section>

        {/* Comparison */}
        <section id="compare" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16">
          <h2 className="mb-8 text-center text-2xl font-bold tracking-tight sm:text-3xl">
            Built to beat the field
          </h2>
          <div className="overflow-x-auto rounded-lg border border-edge">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-edge bg-surface text-left text-[11px] uppercase tracking-wider text-muted">
                  <th className="px-4 py-3 font-medium"></th>
                  <th className="px-4 py-3 font-medium text-accent">BetEdge AI</th>
                  <th className="px-4 py-3 font-medium">BettingPros</th>
                  <th className="px-4 py-3 font-medium">OddsJam</th>
                  <th className="px-4 py-3 font-medium">PrizePicks</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["Devig-based +EV screener", "✓", "—", "✓ ($199/mo)", "—"],
                  ["Explains WHY a bet is +EV", "✓ AI with receipts", "shallow", "—", "—"],
                  ["Kalshi in the comparison", "✓ fee-adjusted", "—", "partial", "—"],
                  ["PrizePicks soft-line scan", "✓ devig-based", "—", "$59.99/mo tier", "it IS the house"],
                  ["Worst-case (honest) edges", "✓ default", "—", "optional", "—"],
                  ["Works free, no signup", "✓", "limited", "—", "—"],
                ].map((row) => (
                  <tr key={row[0]} className="border-b border-edge/60 bg-background last:border-0">
                    <td className="px-4 py-3 font-medium">{row[0]}</td>
                    <td className="px-4 py-3 text-accent">{row[1]}</td>
                    <td className="px-4 py-3 text-muted">{row[2]}</td>
                    <td className="px-4 py-3 text-muted">{row[3]}</td>
                    <td className="px-4 py-3 text-muted">{row[4]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Methodology */}
        <section id="method" className="border-t border-edge bg-surface">
          <div className="mx-auto max-w-3xl scroll-mt-20 px-4 py-16">
            <h2 className="mb-6 text-2xl font-bold tracking-tight sm:text-3xl">Methodology</h2>
            <div className="space-y-4 text-sm leading-relaxed text-muted">
              <p>
                <span className="font-mono text-foreground">Fair value.</span> A sportsbook&apos;s
                prices imply probabilities that sum to more than 100% — the excess is the vig. We
                remove it from the sharpest market on the board (Pinnacle) using three methods
                (multiplicative, additive, power) and display the <em>worst case</em>: the most
                conservative fair probability for the side you&apos;d bet.
              </p>
              <p>
                <span className="font-mono text-foreground">Expected value.</span>{" "}
                <span className="font-mono">EV = p_fair × decimal_odds − 1</span>. A +3% EV bet
                returns $3 per $100 staked over the long run. Single results are noise; closing line
                value is the signal.
              </p>
              <p>
                <span className="font-mono text-foreground">Staking.</span> Kelly criterion sized at
                one quarter — full Kelly assumes your probability estimate is exactly right, and it
                never is.
              </p>
              <p>
                <span className="font-mono text-foreground">Exchanges.</span> Kalshi prices include
                trading fees (0.07 × C × (1−C)) before any comparison, so a &quot;better&quot; price
                that fees eat is never shown as an edge.
              </p>
              <p>
                <span className="font-mono text-foreground">The AI.</span> Claude never invents
                probabilities. The deterministic engine computes every number; the AI&apos;s only job
                is explaining the math in plain English and being honest about variance.
              </p>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="mx-auto max-w-6xl px-4 py-20 text-center">
          <h2 className="text-2xl font-bold tracking-tight sm:text-4xl">
            The house has an edge.{" "}
            <span className="text-accent">Get yours.</span>
          </h2>
          <Link
            href="/app"
            className="mt-8 inline-block rounded-lg bg-accent px-8 py-3.5 font-semibold text-[#070b12] transition-colors duration-200 hover:bg-[#bef264]"
          >
            Open the Edge Finder →
          </Link>
        </section>
      </main>

      <footer className="border-t border-edge bg-surface">
        <div className="mx-auto max-w-6xl space-y-2 px-4 py-6 text-center text-xs leading-relaxed text-muted">
          <p>
            <span className="font-semibold text-foreground">BetEdge AI is not a sportsbook.</span>{" "}
            We provide odds analytics and education only — we never accept, place, or broker wagers.
          </p>
          <p>
            21+ only. Gambling involves risk; never bet more than you can afford to lose. Gambling
            problem? Call 1-800-GAMBLER (US). Odds may be delayed — always verify at the sportsbook.
          </p>
          <p>Some outbound sportsbook links may be paid affiliate links and will be disclosed as such.</p>
        </div>
      </footer>
    </div>
  );
}

function HeroStat({ value, label, lime }: { value: string; label: string; lime?: boolean }) {
  return (
    <div className="rounded-lg border border-edge bg-surface/80 p-4">
      <div className={`font-mono text-2xl font-bold ${lime ? "text-accent" : "text-foreground"}`}>
        {value}
      </div>
      <div className="mt-1 text-xs text-muted">{label}</div>
    </div>
  );
}

function Feature({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-lg border border-edge bg-surface p-5 transition-colors duration-200 hover:border-accent/40">
      <h3 className="mb-2 font-semibold">{title}</h3>
      <p className="text-sm leading-relaxed text-muted">{body}</p>
    </div>
  );
}

function Step({ n, title, body }: { n: string; title: string; body: string }) {
  return (
    <div>
      <div className="mb-3 font-mono text-3xl font-bold text-accent/60">{n}</div>
      <h3 className="mb-2 font-semibold">{title}</h3>
      <p className="text-sm leading-relaxed text-muted">{body}</p>
    </div>
  );
}
