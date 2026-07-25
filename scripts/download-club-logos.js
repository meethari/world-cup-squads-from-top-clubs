import fs from "node:fs";
import { pathToFileURL } from "node:url";

const USER_AGENT = "soccer-viz-prep-script/1.0 (personal project; contact: srinivasulu.hari@gmail.com)";
const HOSTS = ["en.wikipedia.org", "commons.wikimedia.org"];

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchWithRetry(url, options, retries = 4) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    const res = await fetch(url, options);
    if (res.status !== 429) return res;
    await sleep(1000 * 2 ** attempt);
  }
  throw new Error(`Rate limited after ${retries} retries: ${url}`);
}

async function fetchWikitext(pageTitle) {
  const url =
    "https://en.wikipedia.org/w/api.php?action=parse&page=" +
    encodeURIComponent(pageTitle) +
    "&prop=wikitext&format=json&formatversion=2";
  const res = await fetchWithRetry(url, { headers: { "User-Agent": USER_AGENT } });
  const json = await res.json();
  if (json.error) return null;
  return json.parse.wikitext;
}

export function extractInfoboxImage(wikitext) {
  const idx = wikitext.search(/\{\{Infobox football club/i);
  if (idx === -1) return null;
  const chunk = wikitext.slice(idx, idx + 2000);
  const m = chunk.match(/\|\s*image\s*=\s*([^\n|]+)/i);
  if (!m) return null;
  return m[1]
    .split("{{!}}")[0]
    .trim()
    .replace(/^\[\[(?:File|Image):/i, "")
    .replace(/\]\]$/, "");
}

export function slugify(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function downloadImage(filename) {
  for (const host of HOSTS) {
    const url = `https://${host}/wiki/Special:FilePath/${encodeURIComponent(filename)}`;
    const res = await fetchWithRetry(url, { headers: { "User-Agent": USER_AGENT } });
    if (res.ok) return Buffer.from(await res.arrayBuffer());
  }
  return null;
}

async function main() {
  const squads = JSON.parse(fs.readFileSync("data/worldcup-squads.json", "utf8"));
  const clubLinks = new Set();
  for (const country of squads) {
    for (const p of country.players) {
      if (p.league) clubLinks.add(p.clubLink);
    }
  }

  fs.mkdirSync("public/clubs", { recursive: true });
  const clubLogos = {};

  let i = 0;
  for (const clubLink of clubLinks) {
    i++;
    process.stdout.write(`[${i}/${clubLinks.size}] ${clubLink} ... `);
    const wikitext = await fetchWikitext(clubLink);
    const imageFile = wikitext ? extractInfoboxImage(wikitext) : null;
    if (!imageFile) {
      console.log("no infobox image found");
      await sleep(300);
      continue;
    }
    const buf = await downloadImage(imageFile);
    if (!buf) {
      console.log(`FAILED to download ${imageFile}`);
      await sleep(300);
      continue;
    }
    const ext = imageFile.slice(imageFile.lastIndexOf(".")).toLowerCase();
    const slug = slugify(clubLink);
    fs.writeFileSync(`public/clubs/${slug}${ext}`, buf);
    clubLogos[clubLink] = `/clubs/${slug}${ext}`;
    console.log(`ok (${buf.length} bytes)`);
    await sleep(300);
  }

  fs.writeFileSync("data/club-logos.json", JSON.stringify(clubLogos, null, 2));
  console.log(`\nDone: ${Object.keys(clubLogos).length}/${clubLinks.size} clubs got a logo`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
