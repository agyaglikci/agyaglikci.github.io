#!/usr/bin/env node
/**
 * Refresh src/metadata/group-publications.json from the group website.
 *
 * The publication list is maintained on https://sal-research.github.io/ and published there as
 * publications.json. CI runs this before `npm run build`; if the download fails or looks wrong,
 * the committed copy is kept, so the site never builds with an empty or broken list.
 *
 * Usage: node src/fetch-publications.js
 */
const fs = require('fs');
const path = require('path');

const URL = 'https://sal-research.github.io/publications.json';
const OUT = path.join(__dirname, 'metadata', 'group-publications.json');

function looksValid(j) {
  return j && ['theses', 'selected_publications', 'other_publications'].every(k => Array.isArray(j[k])) &&
    j.selected_publications.length + j.other_publications.length > 0 &&
    [...j.selected_publications, ...j.other_publications].every(p => p.title && Array.isArray(p.authors));
}

async function main() {
  try {
    const res = await fetch(URL, { signal: AbortSignal.timeout(30000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const j = await res.json();
    if (!looksValid(j)) throw new Error('unexpected format');
    fs.writeFileSync(OUT, JSON.stringify(j, null, 1) + '\n');
    console.log(`Publications refreshed from ${URL}: ` +
      `${j.selected_publications.length} selected, ${j.other_publications.length} other, ${j.theses.length} theses`);
  } catch (err) {
    console.warn(`::warning::Could not refresh publications from ${URL} (${err.message}); using the committed copy.`);
  }
}

main();
