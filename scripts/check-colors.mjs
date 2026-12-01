// Fails when a className uses a raw hex colour (e.g. bg-[#1A73E8]) instead of a design token.
// Tokens live in src/app/globals.css (@theme inline).
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const ROOT = "src";
const HEX_CLASS = /\b[\w:-]+-\[#[0-9a-fA-F]{3,8}\]/g;
const hits = [];

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(tsx?|jsx?)$/.test(name)) {
      readFileSync(p, "utf8").split("\n").forEach((line, i) => {
        for (const m of line.matchAll(HEX_CLASS)) hits.push(`${p}:${i + 1}  ${m[0]}`);
      });
    }
  }
}

walk(ROOT);
if (hits.length) {
  console.error(`Raw hex colour classes found (use a token from globals.css):\n${hits.join("\n")}`);
  process.exit(1);
}
console.log("check-colors: no raw hex colour classes.");
