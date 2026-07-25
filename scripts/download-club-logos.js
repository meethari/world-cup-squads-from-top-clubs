import fs from "node:fs";

const USER_AGENT = "soccer-viz-prep-script/1.0 (personal project; contact: srinivasulu.hari@gmail.com)";
const HOSTS = ["en.wikipedia.org", "commons.wikimedia.org"];

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Retries on rate limiting, server errors and transient network failures; any
// other outcome (including 4xx) is returned to the caller to interpret.
async function fetchWithRetry(url, options, retries = 4) {
  let lastError = null;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, options);
      if (res.status !== 429 && res.status < 500) return res;
      lastError = new Error(`HTTP ${res.status} ${res.statusText}`);
    } catch (err) {
      lastError = err;
    }
    await sleep(1000 * 2 ** attempt);
  }
  throw new Error(`Giving up on ${url} after ${retries} retries: ${lastError.message}`, { cause: lastError });
}

async function fetchWikitext(pageTitle) {
  const url =
    "https://en.wikipedia.org/w/api.php?action=parse&page=" +
    encodeURIComponent(pageTitle) +
    "&prop=wikitext&format=json&formatversion=2";
  const res = await fetchWithRetry(url, { headers: { "User-Agent": USER_AGENT } });
  let json;
  try {
    json = await res.json();
  } catch (cause) {
    throw new Error(`Wikipedia API returned a non-JSON response for "${pageTitle}"`, { cause });
  }
  // A missing page is an expected outcome for a club without a Wikipedia
  // article; anything else means the request itself went wrong.
  if (json.error?.code === "missingtitle") return null;
  if (json.error) {
    throw new Error(`Wikipedia API error for "${pageTitle}": ${json.error.info}`);
  }
  if (typeof json.parse?.wikitext !== "string") {
    throw new Error(`Wikipedia API response for "${pageTitle}" contained no wikitext`);
  }
  return json.parse.wikitext;
}

function extractInfoboxImage(wikitext) {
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

function slugify(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function downloadImage(filename) {
  const failures = [];
  for (const host of HOSTS) {
    const url = `https://${host}/wiki/Special:FilePath/${encodeURIComponent(filename)}`;
    const res = await fetchWithRetry(url, { headers: { "User-Agent": USER_AGENT } });
    if (res.ok) return { buf: Buffer.from(await res.arrayBuffer()) };
    failures.push(`${host}: HTTP ${res.status} ${res.statusText}`);
  }
  return { error: failures.join(", ") };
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

  const failures = [];
  let i = 0;
  for (const clubLink of clubLinks) {
    i++;
    process.stdout.write(`[${i}/${clubLinks.size}] ${clubLink} ... `);
    const reason = await downloadClubLogo(clubLink, clubLogos);
    console.log(reason ?? "ok");
    if (reason) failures.push(`${clubLink}: ${reason}`);
    await sleep(300);
  }

  if (Object.keys(clubLogos).length === 0) {
    throw new Error("No logo could be downloaded; refusing to overwrite data/club-logos.json");
  }
  fs.writeFileSync("data/club-logos.json", JSON.stringify(clubLogos, null, 2));
  console.log(`\nDone: ${Object.keys(clubLogos).length}/${clubLinks.size} clubs got a logo`);

  if (failures.length > 0) {
    console.error(`\n${failures.length} club(s) have no logo:`);
    for (const failure of failures) console.error(`  ${failure}`);
    process.exitCode = 1;
  }
}

// Downloads one club's logo into public/clubs and records it in clubLogos.
// Returns null on success, or a human-readable reason for the failure.
async function downloadClubLogo(clubLink, clubLogos) {
  const wikitext = await fetchWikitext(clubLink);
  if (!wikitext) return "no Wikipedia article found";
  const imageFile = extractInfoboxImage(wikitext);
  if (!imageFile) return "no infobox image found";

  const dot = imageFile.lastIndexOf(".");
  if (dot === -1) return `image "${imageFile}" has no file extension`;
  const slug = slugify(clubLink);
  if (!slug) return `club link "${clubLink}" slugifies to an empty filename`;

  const { buf, error } = await downloadImage(imageFile);
  if (!buf) return `failed to download ${imageFile} (${error})`;

  const path = `/clubs/${slug}${imageFile.slice(dot).toLowerCase()}`;
  fs.writeFileSync(`public${path}`, buf);
  clubLogos[clubLink] = path;
  return null;
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
