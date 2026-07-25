import { describe, expect, it } from "vitest";
import {
  extractAllWikitables,
  extractClubLinksFromTable,
  extractPlayers,
  extractSection,
  extractTemplateInstances,
  matchWikilink,
  splitCountrySections,
  splitTemplateParams,
} from "./build-data.js";

describe("extractTemplateInstances", () => {
  it("returns every instance of the template", () => {
    const wikitext = "intro {{foo|a=1}} middle {{foo|a=2}} end";
    expect(extractTemplateInstances(wikitext, "foo")).toEqual(["{{foo|a=1}}", "{{foo|a=2}}"]);
  });

  it("keeps nested templates inside a single instance", () => {
    expect(extractTemplateInstances("{{foo|a={{bar|x}}|b=2}}", "foo")).toEqual(["{{foo|a={{bar|x}}|b=2}}"]);
  });

  it("returns an empty array when the template is absent", () => {
    expect(extractTemplateInstances("no templates here", "foo")).toEqual([]);
  });
});

describe("splitTemplateParams", () => {
  it("splits named params on top-level pipes", () => {
    expect(splitTemplateParams("name=Kane|pos=FW")).toEqual([
      ["name", "Kane"],
      ["pos", "FW"],
    ]);
  });

  it("uses a null key for positional params", () => {
    expect(splitTemplateParams("first|second")).toEqual([
      [null, "first"],
      [null, "second"],
    ]);
  });

  it("does not split on pipes inside wikilinks or nested templates", () => {
    expect(splitTemplateParams("club=[[Bayern Munich|Bayern]]|pos={{x|y}}")).toEqual([
      ["club", "[[Bayern Munich|Bayern]]"],
      ["pos", "{{x|y}}"],
    ]);
  });

  it("only splits a value on its first equals sign", () => {
    expect(splitTemplateParams("caption=a=b=c")).toEqual([["caption", "a=b=c"]]);
  });
});

describe("matchWikilink", () => {
  it("returns target and display for a piped link", () => {
    expect(matchWikilink("[[Bayern Munich|Bayern]]")).toEqual({ target: "Bayern Munich", display: "Bayern" });
  });

  it("falls back to the target as the display for a plain link", () => {
    expect(matchWikilink("[[Arsenal F.C.]]")).toEqual({ target: "Arsenal F.C.", display: "Arsenal F.C." });
  });

  it("normalises underscores in the target", () => {
    expect(matchWikilink("[[Real_Madrid_CF]]").target).toBe("Real Madrid CF");
  });

  it("returns null for empty or link-free text", () => {
    expect(matchWikilink("")).toBeNull();
    expect(matchWikilink(undefined)).toBeNull();
    expect(matchWikilink("Unlinked Club")).toBeNull();
  });
});

describe("extractPlayers", () => {
  it("resolves linked names and clubs", () => {
    const body = "{{nat fs g player|no=9|pos=FW|name=[[Harry Kane]]|club=[[FC Bayern Munich|Bayern Munich]]}}";
    expect(extractPlayers(body)).toEqual([
      { name: "Harry Kane", position: "FW", club: "Bayern Munich", clubLink: "FC Bayern Munich" },
    ]);
  });

  it("falls back to raw text when a name or club is not a wikilink", () => {
    const body = "{{nat fs g player|pos=GK|name=Plain Name|club=Unlinked FC}}";
    expect(extractPlayers(body)).toEqual([
      { name: "Plain Name", position: "GK", club: "Unlinked FC", clubLink: "Unlinked FC" },
    ]);
  });

  it("returns an empty array for a section with no player rows", () => {
    expect(extractPlayers("=== Statistics ===\nsome prose")).toEqual([]);
  });
});

describe("splitCountrySections", () => {
  const playerRow = "{{nat fs g player|pos=GK|name=[[P]]|club=[[C]]}}";
  const countries = (n) =>
    Array.from({ length: n }, (_, i) => `=== Country${i} ===\n${playerRow}\n`).join("");

  it("returns one section per country when exactly 48 are present", () => {
    const sections = splitCountrySections(countries(48));
    expect(sections).toHaveLength(48);
    expect(sections[0].country).toBe("Country0");
    expect(sections[0].body).toContain(playerRow);
  });

  it("ignores level-3 headings that contain no player rows", () => {
    const sections = splitCountrySections(countries(48) + "=== Age ===\nno players here\n");
    expect(sections).toHaveLength(48);
    expect(sections.map((s) => s.country)).not.toContain("Age");
  });

  it("throws when the country count is unexpected", () => {
    expect(() => splitCountrySections(countries(47))).toThrow(/Expected 48 countries, found 47/);
  });
});

describe("extractSection", () => {
  const wikitext = ["== Intro ==", "intro text", "== Teams ==", "teams text", "== Results ==", "results text"].join(
    "\n"
  );

  it("returns the text between the heading and the next level-2 heading", () => {
    expect(extractSection(wikitext, "Teams").trim()).toBe("teams text");
  });

  it("runs to the end of the page for the last section", () => {
    expect(extractSection(wikitext, "Results").trim()).toBe("results text");
  });

  it("throws when the heading is missing", () => {
    expect(() => extractSection(wikitext, "Stadiums")).toThrow(/No "Stadiums" section found/);
  });
});

describe("extractAllWikitables", () => {
  it("returns each table, keeping nested tables together", () => {
    const text = "{|\n|a\n|}\nprose\n{|\n{|\n|nested\n|}\n|}";
    const tables = extractAllWikitables(text);
    expect(tables).toHaveLength(2);
    expect(tables[1]).toContain("nested");
  });

  it("returns an empty array when there are no tables", () => {
    expect(extractAllWikitables("just prose")).toEqual([]);
  });
});

describe("extractClubLinksFromTable", () => {
  it("collects the first-column link of each row", () => {
    const table = ["{| class=\"wikitable\"", "|-", "| [[Arsenal F.C.|Arsenal]]", "| London", "|-", "| [[Chelsea F.C.]]", "| London", "|}"].join("\n");
    expect(extractClubLinksFromTable(table)).toEqual(["Arsenal F.C.", "Chelsea F.C."]);
  });

  it("skips rows covered by a rowspan continuation", () => {
    const table = [
      "{|",
      "|-",
      '| rowspan="2" | [[Manchester City F.C.]]',
      "| Manchester",
      "|-",
      "| Etihad",
      "|-",
      "| [[Everton F.C.]]",
      "|}",
    ].join("\n");
    expect(extractClubLinksFromTable(table)).toEqual(["Manchester City F.C.", "Everton F.C."]);
  });

  it("de-duplicates repeated clubs and ignores rows without links", () => {
    const table = ["{|", "|-", "| [[Sevilla FC]]", "|-", "| plain text", "|-", "| [[Sevilla FC]]", "|}"].join("\n");
    expect(extractClubLinksFromTable(table)).toEqual(["Sevilla FC"]);
  });
});
