import fs from "node:fs";

// Exact filenames confirmed by hand (some logos are non-free and hosted locally
// on en.wikipedia rather than the shared Wikimedia Commons library).
const FILES = [
  { host: "en.wikipedia.org", file: "Premier League Logo.svg", out: "premier-league.svg" },
  { host: "commons.wikimedia.org", file: "LaLiga EA Sports 2023 Vertical Logo.svg", out: "la-liga.svg" },
  { host: "commons.wikimedia.org", file: "Serie A logo 2022.svg", out: "serie-a.svg" },
  { host: "en.wikipedia.org", file: "Bundesliga logo (2017).svg", out: "bundesliga.svg" },
  { host: "commons.wikimedia.org", file: "Logo Ligue 1 McDonald's 2024.svg", out: "ligue-1.svg" },
];

const USER_AGENT = "soccer-viz-prep-script/1.0 (personal project; contact: srinivasulu.hari@gmail.com)";

async function main() {
  fs.mkdirSync("src/assets/leagues", { recursive: true });
  for (const { host, file, out } of FILES) {
    const url = `https://${host}/wiki/Special:FilePath/${encodeURIComponent(file)}`;
    const res = await fetch(url, { headers: { "User-Agent": USER_AGENT } });
    if (!res.ok) throw new Error(`Failed to fetch ${file}: ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    fs.writeFileSync(`src/assets/leagues/${out}`, buf);
    console.log(`${out}: ${buf.length} bytes`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
