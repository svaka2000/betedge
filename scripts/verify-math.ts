// Sanity checks for the quant engine against known worked examples.
// Run: npx tsx scripts/verify-math.ts
import {
  americanToDecimal,
  arbitrage,
  decimalToAmerican,
  devig,
  evPct,
  impliedFromAmerican,
  kalshiFeeAdjustedDecimal,
  kellyFraction,
  pickemBreakeven,
} from "../lib/odds-math";
import { DEMO_EVENTS } from "../lib/demo-data";
import { findArbs, findEvBets, findPickemEdges } from "../lib/engine";

let failures = 0;
function check(name: string, actual: number, expected: number, tol = 0.005) {
  const ok = Math.abs(actual - expected) <= tol;
  if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}: got ${actual.toFixed(4)}, expected ~${expected}`);
}

// Conversions
check("+150 → decimal", americanToDecimal(150), 2.5, 1e-9);
check("-120 → decimal", americanToDecimal(-120), 1.8333, 0.001);
check("decimal 2.5 → american", decimalToAmerican(2.5), 150, 0.5);

// Devig: -108/-112 two-way → fair ≈ +102/-102 (research worked example)
const fair = devig([impliedFromAmerican(-108), impliedFromAmerican(-112)], "multiplicative");
check("devig -108/-112 fair prob side A", fair[0], 0.4957, 0.002);
const fairAm = decimalToAmerican(1 / fair[0]);
console.log(`      fair american for -108 side: ${fairAm} (expect ≈ +102)`);

// EV: +105 offer vs that fair prob → +1.61% (research worked example)
check("EV +105 vs 49.57% fair", evPct(fair[0], americanToDecimal(105)), 0.0161, 0.002);

// Worst-case devig is never more generous than multiplicative
const wc = devig([impliedFromAmerican(-145), impliedFromAmerican(135)], "worstcase");
const mult = devig([impliedFromAmerican(-145), impliedFromAmerican(135)], "multiplicative");
if (wc[1] <= mult[1] + 1e-9) console.log("PASS  worst-case ≤ multiplicative for the dog");
else { failures++; console.log("FAIL  worst-case exceeded multiplicative"); }

// Kelly: p=0.55, +100 → f = (0.55*2-1)/1 = 0.10
check("Kelly p=.55 @ +100", kellyFraction(0.55, 2.0), 0.1, 1e-6);

// Arb: 2.05 / 2.00 → 1.234% profit
const arb = arbitrage([2.05, 2.0]);
check("arb 2.05/2.00 profit", arb.profitPct, 0.01235, 0.001);
if (!arb.isArb) { failures++; console.log("FAIL  arb not detected"); }

// Kalshi fees: 59¢ ask → effective ~60.7¢ → decimal ~1.648 (≈ -154)
check("Kalshi 59¢ fee-adj decimal", kalshiFeeAdjustedDecimal(59), 1.6478, 0.005);

// Pick'em: 2-pick power 3x → 57.74%
check("2-pick 3x breakeven", pickemBreakeven(2, 3), 0.5774, 0.001);

// Engine over demo data
const bets = findEvBets(DEMO_EVENTS);
const arbs = findArbs(DEMO_EVENTS);
const pickem = findPickemEdges(DEMO_EVENTS);
console.log(`\nengine: ${bets.length} +EV bets | ${arbs.length} arbs | ${pickem.length} pick'em rows`);
console.log("top EV:", bets.slice(0, 5).map((b) => `${b.outcomeName} ${b.bookTitle} +${(b.evPct * 100).toFixed(1)}%`));
console.log("arbs:", arbs.map((a) => `${a.matchup} ${a.lineDescription} +${(a.profitPct * 100).toFixed(2)}%`));
console.log("pickem calls:", pickem.filter((p) => p.recommend !== "PASS").map((p) => `${p.player} ${p.recommend} (Δ${p.lineDelta})`));

if (bets.length === 0) { failures++; console.log("FAIL  no +EV bets found in demo data"); }
if (arbs.length === 0) { failures++; console.log("FAIL  no arbs found in demo data"); }
if (pickem.filter((p) => p.recommend !== "PASS").length === 0) { failures++; console.log("FAIL  no pick'em edges"); }

console.log(failures === 0 ? "\nALL CHECKS PASSED" : `\n${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
