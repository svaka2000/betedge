// Core betting math: conversions, devigging, EV, Kelly, arbitrage.

export function americanToDecimal(a: number): number {
  return a > 0 ? 1 + a / 100 : 1 + 100 / -a;
}

export function decimalToAmerican(d: number): number {
  return d >= 2 ? Math.round((d - 1) * 100) : Math.round(-100 / (d - 1));
}

export function impliedFromAmerican(a: number): number {
  return 1 / americanToDecimal(a);
}

export function formatAmerican(a: number): string {
  return a > 0 ? `+${a}` : `${a}`;
}

export type DevigMethod = "multiplicative" | "power" | "additive" | "worstcase";

function devigMultiplicative(implied: number[], sum: number): number[] {
  return implied.map((p) => p / sum);
}

function devigAdditive(implied: number[], sum: number): number[] {
  const overround = (sum - 1) / implied.length;
  return implied.map((p) => Math.max(0.001, p - overround));
}

// Power method: find k >= 1 such that sum(p_i^k) = 1. Shifts more of the vig
// onto favorites, matching how books shade longshots (favorite-longshot bias).
function devigPower(implied: number[], sum: number): number[] {
  if (sum <= 1) return devigMultiplicative(implied, sum);
  let lo = 1;
  let hi = 20;
  for (let i = 0; i < 60; i++) {
    const k = (lo + hi) / 2;
    const s = implied.reduce((acc, p) => acc + Math.pow(p, k), 0);
    if (s > 1) lo = k;
    else hi = k;
  }
  const k = (lo + hi) / 2;
  const powered = implied.map((p) => Math.pow(p, k));
  const pSum = powered.reduce((s, p) => s + p, 0);
  return powered.map((p) => p / pSum);
}

// Remove the bookmaker's margin (vig) from a set of implied probabilities
// covering all outcomes of one market, returning fair probabilities.
// "worstcase" takes the per-outcome minimum across methods — the most
// conservative fair probability, so displayed edges are never overpromised.
export function devig(implied: number[], method: DevigMethod = "worstcase"): number[] {
  const sum = implied.reduce((s, p) => s + p, 0);
  if (sum <= 0) return implied;

  if (method === "multiplicative") return devigMultiplicative(implied, sum);
  if (method === "additive") return devigAdditive(implied, sum);
  if (method === "power") return devigPower(implied, sum);

  const mult = devigMultiplicative(implied, sum);
  const add = devigAdditive(implied, sum);
  const pow = devigPower(implied, sum);
  return implied.map((_, i) => Math.min(mult[i], add[i], pow[i]));
}

// Kalshi effective cost per contract: ask price plus trading fee
// fee = 0.07 × C × (1 − C). Converts a cents price into fee-adjusted
// decimal odds so exchange prices compare honestly against sportsbooks.
export function kalshiFeeAdjustedDecimal(centsPrice: number): number {
  const c = centsPrice / 100;
  const effective = c + 0.07 * c * (1 - c);
  return 1 / effective;
}

// Pick'em breakeven win probability per leg: n legs paying m× on a Power play
// break even at (1/m)^(1/n). Flex plays (partial payouts) are computed from
// the binomial payout table; 5-pick Flex ≈ 54.3%, 6-pick Flex ≈ 54.2%.
export function pickemBreakeven(legs: number, multiplier: number): number {
  return Math.pow(1 / multiplier, 1 / legs);
}

export const FLEX_BREAKEVENS: Record<number, number> = {
  2: 0.5774, // 2-pick Power 3x
  3: 0.5848, // 3-pick Power 5x
  4: 0.5623, // 4-pick Flex
  5: 0.5425, // 5-pick Flex
  6: 0.5417, // 6-pick Flex
};

// Expected value of a bet, as a fraction of stake (0.037 = +3.7%).
export function evPct(fairProb: number, decimalOdds: number): number {
  return fairProb * decimalOdds - 1;
}

// Full Kelly stake as a fraction of bankroll. Use fractional Kelly (e.g. 0.25x)
// in practice — full Kelly assumes your fair prob is exactly right.
export function kellyFraction(fairProb: number, decimalOdds: number): number {
  const b = decimalOdds - 1;
  if (b <= 0) return 0;
  return Math.max(0, (fairProb * decimalOdds - 1) / b);
}

export interface ArbResult {
  isArb: boolean;
  sumInverse: number;
  profitPct: number; // guaranteed return on total stake
  stakesPct: number[]; // fraction of total stake per leg
}

// Given the best decimal odds for each mutually-exclusive outcome of a market,
// detect arbitrage and compute the optimal stake split.
export function arbitrage(decimals: number[]): ArbResult {
  const sumInverse = decimals.reduce((s, d) => s + 1 / d, 0);
  const isArb = sumInverse < 1;
  return {
    isArb,
    sumInverse,
    profitPct: 1 / sumInverse - 1,
    stakesPct: decimals.map((d) => 1 / d / sumInverse),
  };
}
