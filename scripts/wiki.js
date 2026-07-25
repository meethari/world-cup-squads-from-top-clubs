// Shared helpers for the Wikipedia data-prep scripts.

import { pathToFileURL } from "node:url";

export const USER_AGENT =
  "soccer-viz-prep-script/1.0 (personal project; contact: srinivasulu.hari@gmail.com)";

export function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function fetchWithRetry(url, options, retries = 4) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    const res = await fetch(url, options);
    if (res.status !== 429) return res;
    await sleep(1000 * 2 ** attempt);
  }
  throw new Error(`Rate limited after ${retries} retries: ${url}`);
}

export function wikiFetch(url) {
  return fetchWithRetry(url, { headers: { "User-Agent": USER_AGENT } });
}

// Returns the raw wikitext of a page. With `optional`, a missing/erroring page
// yields null instead of throwing.
export async function fetchWikitext(pageTitle, { optional = false } = {}) {
  const url =
    "https://en.wikipedia.org/w/api.php?action=parse&page=" +
    encodeURIComponent(pageTitle) +
    "&prop=wikitext&format=json&formatversion=2";
  const res = await wikiFetch(url);
  const json = await res.json();
  if (json.error) {
    if (optional) return null;
    throw new Error(`Wikipedia API error for "${pageTitle}": ${json.error.info}`);
  }
  return json.parse.wikitext;
}

// Slices out every top-level block delimited by `open`/`close` (e.g. "{{"/"}}"
// for templates, "{|"/"|}" for wikitables), respecting nesting.
export function extractBalancedBlocks(text, open, close, startsWith = open) {
  const blocks = [];
  let i = 0;
  while (true) {
    const start = text.indexOf(startsWith, i);
    if (start === -1) break;
    let depth = 0;
    let j = start;
    do {
      if (text.startsWith(open, j)) {
        depth++;
        j += open.length;
      } else if (text.startsWith(close, j)) {
        depth--;
        j += close.length;
      } else {
        j++;
      }
    } while (depth > 0 && j < text.length);
    blocks.push(text.slice(start, j));
    i = j;
  }
  return blocks;
}

export function matchWikilink(text) {
  if (!text) return null;
  const m = text.trim().match(/\[\[([^|\]]+)(?:\|([^\]]+))?\]\]/);
  if (!m) return null;
  return { target: m[1].trim().replace(/_/g, " "), display: (m[2] || m[1]).trim() };
}

// Runs `main` only when the calling module is the process entrypoint, so the
// script's helpers stay importable from tests.
export function runScript(main, moduleUrl) {
  if (!process.argv[1] || moduleUrl !== pathToFileURL(process.argv[1]).href) return;
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
