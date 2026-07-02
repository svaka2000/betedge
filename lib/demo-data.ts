import type { Bookmaker, BookMarket, GameEvent, Outcome } from "./types";

// Realistic demo snapshot used when no ODDS_API_KEY is configured.
// Numbers are hand-tuned so the engine surfaces genuine examples of every
// edge type: +EV vs the devigged sharp line, a live 2-way arbitrage, wide
// line-shop deltas, and PrizePicks lines that sit off book consensus.

const o = (name: string, price: number, point?: number, description?: string): Outcome => ({
  name,
  price,
  ...(point !== undefined ? { point } : {}),
  ...(description ? { description } : {}),
});

const m = (key: string, outcomes: Outcome[]): BookMarket => ({ key, outcomes });

const book = (
  key: string,
  title: string,
  markets: BookMarket[],
  extra?: Partial<Bookmaker>
): Bookmaker => ({
  key,
  title,
  source: "sportsbook",
  last_update: "2026-07-01T16:45:00Z",
  markets,
  ...extra,
});

export const DEMO_EVENTS: GameEvent[] = [
  {
    id: "mlb-lad-sd",
    sport_key: "baseball_mlb",
    sport_title: "MLB",
    commence_time: "2026-07-02T02:10:00Z",
    home_team: "San Diego Padres",
    away_team: "Los Angeles Dodgers",
    bookmakers: [
      book(
        "pinnacle",
        "Pinnacle",
        [
          m("h2h", [o("Los Angeles Dodgers", -145), o("San Diego Padres", 135)]),
          m("totals", [o("Over", -108, 8.5), o("Under", -102, 8.5)]),
          m("spreads", [o("Los Angeles Dodgers", 122, -1.5), o("San Diego Padres", -135, 1.5)]),
        ],
        { sharp: true }
      ),
      book("draftkings", "DraftKings", [
        m("h2h", [o("Los Angeles Dodgers", -150), o("San Diego Padres", 130)]),
        m("totals", [o("Over", 105, 8.5), o("Under", -125, 8.5)]),
        m("spreads", [o("Los Angeles Dodgers", 130, -1.5), o("San Diego Padres", -140, 1.5)]),
      ]),
      book("fanduel", "FanDuel", [
        m("h2h", [o("Los Angeles Dodgers", -155), o("San Diego Padres", 148)]),
        m("totals", [o("Over", -105, 8.5), o("Under", -110, 8.5)]),
        m("spreads", [o("Los Angeles Dodgers", 125, -1.5), o("San Diego Padres", -138, 1.5)]),
      ]),
      book("betmgm", "BetMGM", [
        m("h2h", [o("Los Angeles Dodgers", -148), o("San Diego Padres", 132)]),
        m("totals", [o("Over", -110, 8.5), o("Under", -105, 8.5)]),
        m("spreads", [o("Los Angeles Dodgers", 118, -1.5), o("San Diego Padres", -130, 1.5)]),
      ]),
      book("williamhill_us", "Caesars", [
        m("h2h", [o("Los Angeles Dodgers", -148), o("San Diego Padres", 128)]),
        m("totals", [o("Over", -115, 8.5), o("Under", 100, 8.5)]),
      ]),
      book("espnbet", "ESPN BET", [
        m("h2h", [o("Los Angeles Dodgers", -150), o("San Diego Padres", 135)]),
      ]),
      book("betrivers", "BetRivers", [
        m("h2h", [o("Los Angeles Dodgers", -146), o("San Diego Padres", 133)]),
      ]),
      // Kalshi prices are fee-adjusted: cost = ask + 0.07×C×(1−C).
      // LAD ask 59¢ → -154 effective; SD ask 43¢ → +124 effective.
      book(
        "kalshi",
        "Kalshi",
        [m("h2h", [o("Los Angeles Dodgers", -154), o("San Diego Padres", 124)])],
        { source: "exchange" }
      ),
    ],
  },
  {
    id: "mlb-nyy-bos",
    sport_key: "baseball_mlb",
    sport_title: "MLB",
    commence_time: "2026-07-01T23:05:00Z",
    home_team: "Boston Red Sox",
    away_team: "New York Yankees",
    bookmakers: [
      book(
        "pinnacle",
        "Pinnacle",
        [
          m("h2h", [o("New York Yankees", -170), o("Boston Red Sox", 155)]),
          m("totals", [o("Over", -115, 9.5), o("Under", -105, 9.5)]),
          m("batter_total_bases", [
            o("Over", -140, 1.5, "Aaron Judge"),
            o("Under", 120, 1.5, "Aaron Judge"),
          ]),
        ],
        { sharp: true }
      ),
      book("draftkings", "DraftKings", [
        m("h2h", [o("New York Yankees", -175), o("Boston Red Sox", 150)]),
        m("totals", [o("Over", -118, 9.5), o("Under", -108, 9.5)]),
        m("batter_total_bases", [
          o("Over", -138, 1.5, "Aaron Judge"),
          o("Under", 118, 1.5, "Aaron Judge"),
        ]),
      ]),
      book("fanduel", "FanDuel", [
        m("h2h", [o("New York Yankees", -172), o("Boston Red Sox", 152)]),
        m("totals", [o("Over", -112, 9.5), o("Under", -112, 9.5)]),
        m("batter_total_bases", [
          o("Over", -142, 1.5, "Aaron Judge"),
          o("Under", 122, 1.5, "Aaron Judge"),
        ]),
      ]),
      book("betmgm", "BetMGM", [
        m("h2h", [o("New York Yankees", -175), o("Boston Red Sox", 170)]),
        m("totals", [o("Over", -115, 9.5), o("Under", -110, 9.5)]),
      ]),
      book("williamhill_us", "Caesars", [
        m("h2h", [o("New York Yankees", -170), o("Boston Red Sox", 158)]),
        m("totals", [o("Over", -120, 9.5), o("Under", -102, 9.5)]),
      ]),
      book("espnbet", "ESPN BET", [
        m("h2h", [o("New York Yankees", -168), o("Boston Red Sox", 156)]),
      ]),
      // Fee-adjusted: NYY ask 62¢ → -175; BOS ask 40¢ → +140.
      book(
        "kalshi",
        "Kalshi",
        [m("h2h", [o("New York Yankees", -175), o("Boston Red Sox", 140)])],
        { source: "exchange" }
      ),
      book(
        "prizepicks",
        "PrizePicks",
        [
          m("batter_total_bases", [
            o("Over", -119, 1.5, "Aaron Judge"),
            o("Under", -119, 1.5, "Aaron Judge"),
          ]),
        ],
        { source: "pickem" }
      ),
    ],
  },
  {
    id: "mlb-hou-tex",
    sport_key: "baseball_mlb",
    sport_title: "MLB",
    commence_time: "2026-07-02T00:35:00Z",
    home_team: "Texas Rangers",
    away_team: "Houston Astros",
    bookmakers: [
      book(
        "pinnacle",
        "Pinnacle",
        [
          m("h2h", [o("Houston Astros", -128), o("Texas Rangers", 118)]),
          m("totals", [o("Over", -105, 8), o("Under", -115, 8)]),
          m("spreads", [o("Houston Astros", 138, -1.5), o("Texas Rangers", -152, 1.5)]),
        ],
        { sharp: true }
      ),
      book("draftkings", "DraftKings", [
        m("h2h", [o("Houston Astros", -130), o("Texas Rangers", 120)]),
        m("totals", [o("Over", -102, 8), o("Under", -118, 8)]),
        m("spreads", [o("Houston Astros", 142, -1.5), o("Texas Rangers", -155, 1.5)]),
      ]),
      book("fanduel", "FanDuel", [
        m("h2h", [o("Houston Astros", -132), o("Texas Rangers", 124)]),
        m("totals", [o("Over", 100, 8), o("Under", -120, 8)]),
        m("spreads", [o("Houston Astros", 145, -1.5), o("Texas Rangers", -158, 1.5)]),
      ]),
      book("betmgm", "BetMGM", [
        m("h2h", [o("Houston Astros", -125), o("Texas Rangers", 115)]),
      ]),
      book("williamhill_us", "Caesars", [
        m("h2h", [o("Houston Astros", -126), o("Texas Rangers", 116)]),
        m("totals", [o("Over", -108, 8), o("Under", -112, 8)]),
      ]),
      book("betrivers", "BetRivers", [
        m("h2h", [o("Houston Astros", -128), o("Texas Rangers", 118)]),
      ]),
    ],
  },
  {
    id: "wnba-lva-nyl",
    sport_key: "basketball_wnba",
    sport_title: "WNBA",
    commence_time: "2026-07-02T00:00:00Z",
    home_team: "New York Liberty",
    away_team: "Las Vegas Aces",
    bookmakers: [
      book(
        "pinnacle",
        "Pinnacle",
        [
          m("h2h", [o("New York Liberty", -135), o("Las Vegas Aces", 125)]),
          m("totals", [o("Over", -110, 165.5), o("Under", -110, 165.5)]),
          m("player_points", [
            o("Over", -115, 22.5, "A'ja Wilson"),
            o("Under", -105, 22.5, "A'ja Wilson"),
            o("Over", -111, 18.5, "Breanna Stewart"),
            o("Under", -109, 18.5, "Breanna Stewart"),
            o("Over", -110, 17.5, "Kelsey Plum"),
            o("Under", -110, 17.5, "Kelsey Plum"),
          ]),
        ],
        { sharp: true }
      ),
      book("draftkings", "DraftKings", [
        m("h2h", [o("New York Liberty", -138), o("Las Vegas Aces", 128)]),
        m("totals", [o("Over", -108, 165.5), o("Under", -112, 165.5)]),
        m("player_points", [
          o("Over", -110, 22.5, "A'ja Wilson"),
          o("Under", -110, 22.5, "A'ja Wilson"),
          o("Over", -112, 18.5, "Breanna Stewart"),
          o("Under", -108, 18.5, "Breanna Stewart"),
          o("Over", -113, 17.5, "Kelsey Plum"),
          o("Under", -107, 17.5, "Kelsey Plum"),
        ]),
      ]),
      book("fanduel", "FanDuel", [
        m("h2h", [o("New York Liberty", -140), o("Las Vegas Aces", 130)]),
        m("totals", [o("Over", -112, 165.5), o("Under", -108, 165.5)]),
        m("player_points", [
          o("Over", -114, 22.5, "A'ja Wilson"),
          o("Under", -106, 22.5, "A'ja Wilson"),
          o("Over", -110, 18.5, "Breanna Stewart"),
          o("Under", -110, 18.5, "Breanna Stewart"),
        ]),
      ]),
      book("betmgm", "BetMGM", [
        m("h2h", [o("New York Liberty", -132), o("Las Vegas Aces", 122)]),
      ]),
      book(
        "prizepicks",
        "PrizePicks",
        [
          m("player_points", [
            o("Over", -119, 20.5, "A'ja Wilson"),
            o("Under", -119, 20.5, "A'ja Wilson"),
            o("Over", -119, 19.5, "Breanna Stewart"),
            o("Under", -119, 19.5, "Breanna Stewart"),
            o("Over", -119, 17.5, "Kelsey Plum"),
            o("Under", -119, 17.5, "Kelsey Plum"),
          ]),
        ],
        { source: "pickem" }
      ),
    ],
  },
  {
    id: "mlb-pit-chc",
    sport_key: "baseball_mlb",
    sport_title: "MLB",
    commence_time: "2026-07-01T18:20:00Z",
    home_team: "Chicago Cubs",
    away_team: "Pittsburgh Pirates",
    bookmakers: [
      book(
        "pinnacle",
        "Pinnacle",
        [
          m("h2h", [o("Pittsburgh Pirates", -115), o("Chicago Cubs", 105)]),
          m("pitcher_strikeouts", [
            o("Over", -125, 6.5, "Paul Skenes"),
            o("Under", 105, 6.5, "Paul Skenes"),
          ]),
        ],
        { sharp: true }
      ),
      book("draftkings", "DraftKings", [
        m("h2h", [o("Pittsburgh Pirates", -118), o("Chicago Cubs", 108)]),
        m("pitcher_strikeouts", [
          o("Over", -110, 6.5, "Paul Skenes"),
          o("Under", -110, 6.5, "Paul Skenes"),
        ]),
      ]),
      book("fanduel", "FanDuel", [
        m("h2h", [o("Pittsburgh Pirates", -120), o("Chicago Cubs", 110)]),
        m("pitcher_strikeouts", [
          o("Over", -118, 6.5, "Paul Skenes"),
          o("Under", -102, 6.5, "Paul Skenes"),
        ]),
      ]),
      book("betmgm", "BetMGM", [
        m("h2h", [o("Pittsburgh Pirates", -112), o("Chicago Cubs", 102)]),
      ]),
      book(
        "prizepicks",
        "PrizePicks",
        [
          m("pitcher_strikeouts", [
            o("Over", -119, 7.5, "Paul Skenes"),
            o("Under", -119, 7.5, "Paul Skenes"),
          ]),
        ],
        { source: "pickem" }
      ),
    ],
  },
  {
    id: "mlb-stl-cin",
    sport_key: "baseball_mlb",
    sport_title: "MLB",
    commence_time: "2026-07-01T23:10:00Z",
    home_team: "Cincinnati Reds",
    away_team: "St. Louis Cardinals",
    bookmakers: [
      book(
        "pinnacle",
        "Pinnacle",
        [m("h2h", [o("Cincinnati Reds", -105), o("St. Louis Cardinals", -105)])],
        { sharp: true }
      ),
      book("draftkings", "DraftKings", [
        m("h2h", [o("Cincinnati Reds", -108), o("St. Louis Cardinals", -105)]),
      ]),
      book("fanduel", "FanDuel", [
        m("h2h", [o("Cincinnati Reds", 104), o("St. Louis Cardinals", -114)]),
      ]),
      book("betmgm", "BetMGM", [
        m("h2h", [o("Cincinnati Reds", -104), o("St. Louis Cardinals", -106)]),
      ]),
      book("williamhill_us", "Caesars", [
        m("h2h", [o("Cincinnati Reds", -106), o("St. Louis Cardinals", -104)]),
      ]),
    ],
  },
];
