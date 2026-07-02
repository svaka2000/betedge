// Shapes mirror The Odds API v4 responses so live data drops in unchanged.
// https://the-odds-api.com/liveapi/guides/v4/

export interface Outcome {
  name: string; // "Over" | "Under" | team name
  price: number; // american odds
  point?: number; // spread / total / prop line
  description?: string; // player name for props
}

export interface BookMarket {
  key: string; // "h2h" | "spreads" | "totals" | "pitcher_strikeouts" | ...
  outcomes: Outcome[];
}

export type BookSource = "sportsbook" | "exchange" | "pickem";

export interface Bookmaker {
  key: string;
  title: string;
  source?: BookSource; // exchange = Kalshi, pickem = PrizePicks
  sharp?: boolean; // fair-value anchor (Pinnacle)
  last_update?: string;
  markets: BookMarket[];
}

export interface GameEvent {
  id: string;
  sport_key: string;
  sport_title: string;
  commence_time: string;
  home_team: string;
  away_team: string;
  bookmakers: Bookmaker[];
}

export interface OddsResponse {
  demo: boolean;
  fetched_at: string;
  events: GameEvent[];
}

export const MARKET_LABELS: Record<string, string> = {
  h2h: "Moneyline",
  spreads: "Spread",
  totals: "Total",
  pitcher_strikeouts: "Strikeouts",
  batter_total_bases: "Total Bases",
  player_points: "Points",
};

export function marketLabel(key: string): string {
  return MARKET_LABELS[key] ?? key.replace(/_/g, " ");
}
