import { NextRequest, NextResponse } from "next/server";

// Per-IP rate limit (in-memory; swap for Upstash before real launch).
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 10;
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const arr = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (arr.length >= MAX_PER_WINDOW) return true;
  arr.push(now);
  hits.set(ip, arr);
  return false;
}

interface AnalyzeBody {
  matchup: string;
  marketName: string;
  outcomeName: string;
  bookTitle: string;
  priceAmerican: number;
  fairAmerican: number;
  evPct: number;
  fairProb: number;
  kellyPct: number;
  sharpBook: string;
}

function demoAnalysis(b: AnalyzeBody): string {
  const price = b.priceAmerican > 0 ? `+${b.priceAmerican}` : `${b.priceAmerican}`;
  const fair = b.fairAmerican > 0 ? `+${b.fairAmerican}` : `${b.fairAmerican}`;
  return (
    `${b.bookTitle} is hanging ${b.outcomeName} at ${price}, but after removing the vig from ` +
    `${b.sharpBook}'s market — the sharpest price on the board — the fair line is closer to ${fair} ` +
    `(a ${(b.fairProb * 100).toFixed(1)}% true win probability). That gap is worth about ` +
    `${(b.evPct * 100).toFixed(1)}% in expected value: for every $100 wagered at this price you'd ` +
    `expect to profit ~$${(b.evPct * 100).toFixed(2)} over the long run.\n\n` +
    `Discipline note: a quarter-Kelly stake here is ~${(b.kellyPct * 100).toFixed(1)}% of bankroll. ` +
    `Edges this size only pay off across hundreds of bets — variance on any single wager is enormous, ` +
    `and the number to track is closing line value, not tonight's result.\n\n` +
    `(Demo analysis — add an ANTHROPIC_API_KEY for live Claude reasoning about injuries, ` +
    `lineups, and market context.)`
  );
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (rateLimited(ip)) {
    return NextResponse.json({ error: "Rate limit exceeded. Try again in a minute." }, { status: 429 });
  }

  let body: AnalyzeBody;
  try {
    body = (await req.json()) as AnalyzeBody;
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ analysis: demoAnalysis(body), demo: true });
  }

  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: process.env.ANTHROPIC_MODEL ?? "claude-sonnet-5",
        max_tokens: 500,
        system:
          "You are BetEdge AI, a sharp, honest sports-betting analyst. Explain in plain English why " +
          "a bet is or isn't +EV, referencing the devigged fair line. Be concrete about the math, " +
          "candid about variance, and never guarantee outcomes. Always note that edges pay off over " +
          "volume, not single bets. 3 short paragraphs max.",
        messages: [
          {
            role: "user",
            content:
              `Analyze this bet:\n` +
              `Game: ${body.matchup}\nMarket: ${body.marketName}\nBet: ${body.outcomeName} at ` +
              `${body.priceAmerican > 0 ? "+" : ""}${body.priceAmerican} on ${body.bookTitle}\n` +
              `Devigged fair line (from ${body.sharpBook}): ${body.fairAmerican > 0 ? "+" : ""}${body.fairAmerican} ` +
              `(${(body.fairProb * 100).toFixed(1)}% fair win probability)\n` +
              `Expected value: ${(body.evPct * 100).toFixed(2)}%\n` +
              `Quarter-Kelly stake: ${(body.kellyPct * 100).toFixed(2)}% of bankroll`,
          },
        ],
      }),
    });

    if (!res.ok) {
      return NextResponse.json({ analysis: demoAnalysis(body), demo: true });
    }
    const data = await res.json();
    const text = data?.content?.[0]?.text ?? demoAnalysis(body);
    return NextResponse.json({ analysis: text, demo: false });
  } catch {
    return NextResponse.json({ analysis: demoAnalysis(body), demo: true });
  }
}
