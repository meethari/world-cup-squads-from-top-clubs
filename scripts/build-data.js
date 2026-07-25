import fs from "node:fs";
import { pathToFileURL } from "node:url";

const USER_AGENT = "soccer-viz-prep-script/1.0 (personal project; contact: srinivasulu.hari@gmail.com)";

const LEAGUE_SOURCES = [
  { slug: "premier-league", page: "2025–26 Premier League" },
  { slug: "la-liga", page: "2025–26 La Liga" },
  { slug: "serie-a", page: "2025–26 Serie A" },
  { slug: "bundesliga", page: "2025–26 Bundesliga" },
  { slug: "ligue-1", page: "2025–26 Ligue 1" },
];

async function fetchWikitext(pageTitle) {
  const url =
    "https://en.wikipedia.org/w/api.php?action=parse&page=" +
    encodeURIComponent(pageTitle) +
    "&prop=wikitext&format=json&formatversion=2";
  const res = await fetch(url, { headers: { "User-Agent": USER_AGENT } });
  const json = await res.json();
  if (json.error) {
    throw new Error(`Wikipedia API error for "${pageTitle}": ${json.error.info}`);
  }
  return json.parse.wikitext;
}

export function extractTemplateInstances(wikitext, templateName) {
  const needle = "{{" + templateName;
  const results = [];
  let i = 0;
  while (true) {
    const idx = wikitext.indexOf(needle, i);
    if (idx === -1) break;
    let depth = 0;
    let j = idx;
    do {
      if (wikitext.substr(j, 2) === "{{") {
        depth++;
        j += 2;
      } else if (wikitext.substr(j, 2) === "}}") {
        depth--;
        j += 2;
      } else {
        j++;
      }
    } while (depth > 0 && j < wikitext.length);
    results.push(wikitext.slice(idx, j));
    i = j;
  }
  return results;
}

export function splitTemplateParams(templateBody) {
  const params = [];
  let current = "";
  let curly = 0;
  let bracket = 0;
  for (const ch of templateBody) {
    if (ch === "{") curly++;
    else if (ch === "}") curly--;
    else if (ch === "[") bracket++;
    else if (ch === "]") bracket--;
    if (ch === "|" && curly === 0 && bracket === 0) {
      params.push(current);
      current = "";
    } else {
      current += ch;
    }
  }
  params.push(current);
  return params.map((p) => {
    const eq = p.indexOf("=");
    return eq === -1 ? [null, p.trim()] : [p.slice(0, eq).trim(), p.slice(eq + 1).trim()];
  });
}

export function matchWikilink(text) {
  if (!text) return null;
  const m = text.trim().match(/\[\[([^|\]]+)(?:\|([^\]]+))?\]\]/);
  if (!m) return null;
  return { target: m[1].trim().replace(/_/g, " "), display: (m[2] || m[1]).trim() };
}

export function splitCountrySections(wikitext) {
  const headerRe = /^===\s*([^=].*?)\s*===$/gm;
  const matches = [...wikitext.matchAll(headerRe)];
  const allSections = matches.map((m, idx) => ({
    country: m[1],
    body: wikitext.slice(m.index + m[0].length, matches[idx + 1]?.index ?? wikitext.length),
  }));
  // Trailing "Statistics" section has its own level-3 subheadings (Age, Player
  // representation by club, ...) that aren't countries — drop any section with no player rows.
  const sections = allSections.filter((s) => s.body.includes("{{nat fs g player"));
  if (sections.length !== 48) {
    throw new Error(`Expected 48 countries, found ${sections.length}: ${sections.map((s) => s.country).join(", ")}`);
  }
  return sections;
}

export function extractPlayers(sectionBody) {
  const players = extractTemplateInstances(sectionBody, "nat fs g player").map((tpl) => {
    const inner = tpl.replace(/^\{\{nat fs g player\|/, "").replace(/\}\}$/, "");
    const params = Object.fromEntries(splitTemplateParams(inner).filter(([k]) => k));
    const nameLink = matchWikilink(params.name);
    const clubLink = matchWikilink(params.club);
    return {
      name: nameLink ? nameLink.display : params.name,
      position: params.pos,
      club: clubLink ? clubLink.display : params.club,
      clubLink: clubLink ? clubLink.target : params.club,
    };
  });
  return players;
}

export function extractSection(wikitext, headingName) {
  const startRe = new RegExp(`^==\\s*${headingName}\\s*==$`, "m");
  const m = startRe.exec(wikitext);
  if (!m) throw new Error(`No "${headingName}" section found`);
  const start = m.index + m[0].length;
  const nextLevel2 = /^==[^=].*==$/gm;
  nextLevel2.lastIndex = start;
  const n = nextLevel2.exec(wikitext);
  return wikitext.slice(start, n ? n.index : wikitext.length);
}

export function extractAllWikitables(sectionText) {
  const tables = [];
  let i = 0;
  while (true) {
    const start = sectionText.indexOf("{|", i);
    if (start === -1) break;
    let depth = 0;
    let j = start;
    do {
      if (sectionText.substr(j, 2) === "{|") {
        depth++;
        j += 2;
      } else if (sectionText.substr(j, 2) === "|}") {
        depth--;
        j += 2;
      } else {
        j++;
      }
    } while (depth > 0 && j < sectionText.length);
    tables.push(sectionText.slice(start, j));
    i = j;
  }
  return tables;
}

export function extractClubLinksFromTable(tableText) {
  const rows = tableText.split(/\n\|-/).slice(1);
  const links = [];
  let pendingSkip = 0; // rowspan continuation rows have no first-column cell to read
  for (const row of rows) {
    if (pendingSkip > 0) {
      pendingSkip--;
      continue;
    }
    const firstCell = row
      .split("\n")
      .map((l) => l.trim())
      .find((l) => l.startsWith("|") && !l.startsWith("|-") && !l.startsWith("|}"));
    if (!firstCell) continue;
    const rowspanMatch = firstCell.match(/rowspan\s*=\s*["']?(\d+)/i);
    if (rowspanMatch) pendingSkip = Number(rowspanMatch[1]) - 1;
    const link = matchWikilink(firstCell);
    if (link) links.push(link.target);
  }
  return [...new Set(links)];
}

async function buildClubToLeagueMap() {
  const map = {};
  for (const { slug, page } of LEAGUE_SOURCES) {
    const wikitext = await fetchWikitext(page);
    const tables = extractAllWikitables(extractSection(wikitext, "Teams"));
    const candidates = tables.map((t) => extractClubLinksFromTable(t));
    // The Teams section may also contain a small promoted/relegated table before
    // the real club list — pick the table whose row count looks like a full league.
    let clubs = candidates.find((c) => c.length >= 16 && c.length <= 20);
    if (!clubs) {
      clubs = candidates.reduce((best, c) => (c.length > (best?.length ?? 0) ? c : best), null) ?? [];
      console.warn(`WARNING: ${slug}: no table with 16-20 clubs found, using best guess with ${clubs.length}`);
    }
    for (const club of clubs) map[club] = slug;
    console.log(`${slug}: ${clubs.length} clubs`);
  }
  return map;
}

async function main() {
  console.log("Fetching 2026 FIFA World Cup squads...");
  const squadsWikitext = await fetchWikitext("2026 FIFA World Cup squads");
  const sections = splitCountrySections(squadsWikitext);

  console.log("Fetching Big-5 league club lists...");
  const clubToLeague = await buildClubToLeagueMap();

  const output = sections.map(({ country, body }) => {
    const players = extractPlayers(body);
    if (players.length < 20 || players.length > 30) {
      console.warn(`WARNING: ${country}: expected ~20-30 players, got ${players.length}`);
    }
    return {
      country,
      players: players.map((p) => ({
        ...p,
        league: clubToLeague[p.clubLink] ?? null,
      })),
    };
  });

  const allPlayers = output.flatMap((c) => c.players);
  const totalBig5 = allPlayers.filter((p) => p.league).length;
  console.log(`\nTotal Big-5 players: ${totalBig5} across ${output.length} countries`);
  for (const { slug } of LEAGUE_SOURCES) {
    console.log(`  ${slug}: ${allPlayers.filter((p) => p.league === slug).length}`);
  }

  fs.writeFileSync("data/worldcup-squads.json", JSON.stringify(output, null, 2));
  console.log("\nWrote data/worldcup-squads.json");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
