// Builds public/airports.min.json from public/IATA_airports.json.
// Output: [[IATA, airportName, locationServed], ...] — only the fields the airport picker uses.
// Runs automatically before `next build` (see the "prebuild" script in package.json).
import { readFile, writeFile } from "node:fs/promises";
import { gzipSync } from "node:zlib";

const SRC = new URL("../public/IATA_airports.json", import.meta.url);
const OUT = new URL("../public/airports.min.json", import.meta.url);

const clean = (s) =>
  String(s ?? "")
    .replace(/ /g, " ")
    .replace(/\s+/g, " ")
    .trim();

const records = JSON.parse(await readFile(SRC, "utf8"));
const seen = new Set();
const rows = [];
for (const r of records) {
  const code = clean(r.IATA).toUpperCase();
  if (!/^[A-Z0-9]{3}$/.test(code) || seen.has(code)) continue;
  seen.add(code);
  rows.push([code, clean(r.Airport_name), clean(r.Location_served)]);
}

const json = JSON.stringify(rows);
await writeFile(OUT, json);
const gz = gzipSync(json).length;
console.log(
  `airports.min.json: ${rows.length} airports, ${(json.length / 1024).toFixed(0)} KB raw, ${(gz / 1024).toFixed(0)} KB gzipped`
);
