import { describe, expect, it, vi } from "vitest";

const player = (name, club, league, clubLink = club) => ({ name, club, clubLink, league, position: "MF" });

vi.mock("../data/worldcup-squads.json", () => ({
  default: [
    {
      country: "England",
      players: [
        player("Bukayo Saka", "Arsenal", "premier-league"),
        player("Declan Rice", "Arsenal", "premier-league"),
        player("Harry Kane", "Bayern Munich", "bundesliga"),
        player("Jordan Pickford", "Everton", "premier-league"),
      ],
    },
    {
      country: "Brazil",
      players: [
        player("Vinicius Junior", "Real Madrid", "la-liga"),
        player("Casemiro", "Sao Paulo", null),
      ],
    },
    {
      country: "Argentina",
      players: [
        player("Lionel Messi", "Inter Miami", null),
        player("Emiliano Martinez", "Aston Villa", "premier-league"),
      ],
    },
    { country: "Japan", players: [player("Kaoru Mitoma", "Brighton", "premier-league")] },
  ],
}));

vi.mock("../data/club-logos.json", () => ({
  default: { Arsenal: "/clubs/arsenal.svg" },
}));

const { ALL_CLUBS, COUNTRIES, computeHomeRows, findCountry, groupByClubDescending } = await import("./data.js");

describe("COUNTRIES", () => {
  it("attaches a logo when one exists and null otherwise", () => {
    const england = COUNTRIES.find((c) => c.country === "England");
    expect(england.players[0]).toMatchObject({ name: "Bukayo Saka", logo: "/clubs/arsenal.svg" });
    expect(england.players[2].logo).toBeNull();
  });
});

describe("findCountry", () => {
  it("finds a country by exact name", () => {
    expect(findCountry("Brazil").players).toHaveLength(2);
  });

  it("returns undefined for an unknown country", () => {
    expect(findCountry("Narnia")).toBeUndefined();
  });

  it("is case sensitive", () => {
    expect(findCountry("brazil")).toBeUndefined();
  });
});

describe("groupByClubDescending", () => {
  it("orders clubs by squad count, largest first", () => {
    const players = [
      player("A", "Arsenal", "premier-league"),
      player("B", "Everton", "premier-league"),
      player("C", "Arsenal", "premier-league"),
    ];
    expect(groupByClubDescending(players).map((p) => p.club)).toEqual(["Arsenal", "Arsenal", "Everton"]);
  });

  it("breaks ties on club name alphabetically", () => {
    const players = [player("A", "Everton", "premier-league"), player("B", "Arsenal", "premier-league")];
    expect(groupByClubDescending(players).map((p) => p.club)).toEqual(["Arsenal", "Everton"]);
  });

  it("sorts players alphabetically within a club", () => {
    const players = [
      player("Zack", "Arsenal", "premier-league"),
      player("Adam", "Arsenal", "premier-league"),
    ];
    expect(groupByClubDescending(players).map((p) => p.name)).toEqual(["Adam", "Zack"]);
  });

  it("groups by clubLink rather than display name", () => {
    const players = [
      { ...player("A", "Arsenal", "premier-league", "Arsenal F.C.") },
      { ...player("B", "Arsenal", "premier-league", "Arsenal W.F.C.") },
      { ...player("C", "Arsenal", "premier-league", "Arsenal F.C.") },
    ];
    expect(groupByClubDescending(players).map((p) => p.clubLink)).toEqual([
      "Arsenal F.C.",
      "Arsenal F.C.",
      "Arsenal W.F.C.",
    ]);
  });

  it("returns an empty array for no players", () => {
    expect(groupByClubDescending([])).toEqual([]);
  });
});

describe("ALL_CLUBS", () => {
  it("lists each Big-5 club once, sorted by name", () => {
    expect(ALL_CLUBS.map((c) => c.club)).toEqual([
      "Arsenal",
      "Aston Villa",
      "Bayern Munich",
      "Brighton",
      "Everton",
      "Real Madrid",
    ]);
  });

  it("excludes clubs outside the Big-5 leagues", () => {
    expect(ALL_CLUBS.map((c) => c.club)).not.toContain("Inter Miami");
  });

  it("carries the league of each club", () => {
    expect(ALL_CLUBS.find((c) => c.club === "Real Madrid")).toEqual({
      club: "Real Madrid",
      clubLink: "Real Madrid",
      league: "la-liga",
    });
  });
});

describe("computeHomeRows", () => {
  it("ranks countries by Big-5 player count and keeps empty rows when unfiltered", () => {
    const rows = computeHomeRows();
    expect(rows.map((r) => [r.country, r.players.length])).toEqual([
      ["England", 4],
      ["Argentina", 1],
      ["Brazil", 1],
      ["Japan", 1],
    ]);
  });

  it("treats an omitted argument the same as empty selections", () => {
    expect(computeHomeRows()).toEqual(computeHomeRows({ leagues: [], clubs: [] }));
  });

  it("excludes players with no Big-5 league", () => {
    const brazil = computeHomeRows().find((r) => r.country === "Brazil");
    expect(brazil.players.map((p) => p.name)).toEqual(["Vinicius Junior"]);
  });

  it("filters by league and drops countries with no matches", () => {
    const rows = computeHomeRows({ leagues: ["la-liga"] });
    expect(rows.map((r) => r.country)).toEqual(["Brazil"]);
  });

  it("filters by club", () => {
    const rows = computeHomeRows({ clubs: ["Arsenal"] });
    expect(rows).toHaveLength(1);
    expect(rows[0].players.map((p) => p.name)).toEqual(["Bukayo Saka", "Declan Rice"]);
  });

  it("intersects league and club filters", () => {
    expect(computeHomeRows({ leagues: ["bundesliga"], clubs: ["Arsenal"] })).toEqual([]);
  });

  it("orders each row's players by club group size", () => {
    const england = computeHomeRows().find((r) => r.country === "England");
    expect(england.players.map((p) => p.club)).toEqual(["Arsenal", "Arsenal", "Bayern Munich", "Everton"]);
  });

  it("breaks country ties alphabetically", () => {
    const rows = computeHomeRows({ leagues: ["premier-league"] });
    expect(rows.map((r) => r.country)).toEqual(["England", "Argentina", "Japan"]);
  });
});
