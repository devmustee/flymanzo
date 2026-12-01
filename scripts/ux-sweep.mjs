// UX guard rail: loads every route at 320, 375, 768 and 1440 px and fails on
//  - horizontal overflow (page wider than the viewport),
//  - tap targets under 44 px tall at touch widths (inline links inside prose are exempt),
//  - visible text under 12 px,
//  - raw hex colour classes (runs scripts/check-colors.mjs).
//
// Usage: start the app (`npm run build && npm start`, or `npm run dev`), then `npm run ux:check`.
//   BASE_URL=http://localhost:3002 npm run ux:check    to point at another server
//   UX_ROUTES=/,/results npm run ux:check              to sweep only some routes
//
// Flight search is answered from tests/fixtures/flight-offers.json and every call to the live backend is
// blocked, so the sweep never hits Amadeus, the Manzo API or Paystack. Checkout steps are swept in their
// "no booking in this tab" state.
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { chromium } from "@playwright/test";

const BASE_URL = (process.env.BASE_URL || "http://localhost:3000").replace(/\/$/, "");
const WIDTHS = [320, 375, 768, 1440];
const TOUCH_MAX = 1023; // tap-target rule applies below the lg breakpoint
const RESULTS =
  "/results?tripType=one-way&from=LOS&to=ABV&date=2026-12-08&adults=1&children=0&infants=0&class=ECONOMY&flexible=false&currency=NGN";
const ALL_ROUTES = [
  "/",
  "/flights",
  RESULTS,
  "/passenger-details",
  "/overviewAndpayment",
  "/booking-confirmation/SWEEP",
  "/hotels",
  "/rides",
  "/visa",
  "/tours",
  "/about",
  "/contact",
  "/offline",
  "/terms-and-conditions",
  "/privacy-policy",
];
const ROUTES = process.env.UX_ROUTES ? process.env.UX_ROUTES.split(",") : ALL_ROUTES;
const OFFERS = readFileSync(new URL("../tests/fixtures/flight-offers.json", import.meta.url), "utf8");

// Runs in the page. Returns the problems found at the current viewport.
function audit({ checkTargets }) {
  const W = document.documentElement.clientWidth;
  const label = (el) => {
    const text = (el.getAttribute("aria-label") || el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 40);
    return `<${el.tagName.toLowerCase()}> "${text}"`;
  };
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    if (r.width <= 1 || r.height <= 1) return false; // sr-only and collapsed content
    for (let n = el; n; n = n.parentElement) {
      const s = getComputedStyle(n);
      if (s.display === "none" || s.visibility === "hidden" || Number(s.opacity) === 0) return false;
    }
    return true;
  };
  const scrollsSideways = (el) => {
    for (let n = el.parentElement; n; n = n.parentElement) {
      const o = getComputedStyle(n).overflowX;
      if (o === "auto" || o === "scroll" || o === "hidden" || o === "clip") return true;
    }
    return false;
  };

  const overflow = [];
  if (document.documentElement.scrollWidth > W + 1) {
    for (const el of document.body.querySelectorAll("*")) {
      const r = el.getBoundingClientRect();
      if (r.width && r.right > W + 1 && !scrollsSideways(el) && visible(el)) overflow.push(`${label(el)} right=${Math.round(r.right)}`);
      if (overflow.length >= 5) break;
    }
    if (!overflow.length) overflow.push(`document is ${document.documentElement.scrollWidth}px wide`);
  }

  const targets = [];
  if (checkTargets) {
    const sel = 'a[href], button, summary, select, input:not([type="hidden"]), textarea, [role="button"], [role="tab"]';
    for (const el of document.querySelectorAll(sel)) {
      if (!visible(el) || el.closest("[inert], [aria-hidden='true']")) continue;
      const s = getComputedStyle(el);
      if (el.tagName === "A" && s.display === "inline") continue; // link inside a sentence
      if (el.type === "checkbox" || el.type === "radio") {
        const box = el.closest("label");
        if (box && box.getBoundingClientRect().height >= 44) continue; // the label is the target
      }
      const r = el.getBoundingClientRect();
      if (r.height < 43.5) targets.push(`${label(el)} ${Math.round(r.width)}x${Math.round(r.height)}`);
    }
  }

  const small = new Set();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const el = node.parentElement;
    if (!el || !node.textContent.trim() || ["SCRIPT", "STYLE", "NOSCRIPT"].includes(el.tagName)) continue;
    const size = parseFloat(getComputedStyle(el).fontSize);
    if (size < 12 && visible(el)) small.add(`${label(el)} ${size}px`);
  }

  return { overflow, targets, small: [...small] };
}

async function main() {
  const colours = spawnSync(process.execPath, ["scripts/check-colors.mjs"], { stdio: "inherit" });
  let failures = colours.status === 0 ? 0 : 1;

  const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || "chrome" });
  const context = await browser.newContext({ serviceWorkers: "block" });
  // One handler, so the order is explicit: the search is mocked, everything else external is blocked.
  await context.route(/flightOffersSearch|onrender\.com|paystack\.co|googletagmanager|google-analytics/, (route) =>
    /flightOffersSearch/.test(route.request().url())
      ? route.fulfill({ status: 200, contentType: "application/json", body: OFFERS })
      : route.abort()
  );

  for (const path of ROUTES) {
    for (const width of WIDTHS) {
      const page = await context.newPage();
      await page.setViewportSize({ width, height: width < 768 ? 812 : 900 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      try {
        await page.goto(BASE_URL + path, { waitUntil: "networkidle", timeout: 45_000 });
        await page.waitForTimeout(300);
        const r = await page.evaluate(audit, { checkTargets: width <= TOUCH_MAX });
        const problems = [
          ...r.overflow.map((x) => `overflow  ${x}`),
          ...r.targets.map((x) => `target    ${x}`),
          ...r.small.map((x) => `text<12   ${x}`),
        ];
        const name = `${path.split("?")[0]} @ ${width}`;
        if (problems.length) {
          failures += problems.length;
          console.log(`✗ ${name}\n    ${problems.join("\n    ")}`);
        } else {
          console.log(`✓ ${name}`);
        }
      } catch (err) {
        failures += 1;
        console.log(`✗ ${path} @ ${width}  could not load: ${err.message.split("\n")[0]}`);
      }
      await page.close();
    }
  }

  await browser.close();
  if (failures) {
    console.error(`\nux-sweep: ${failures} problem(s).`);
    process.exit(1);
  }
  console.log("\nux-sweep: all routes clean.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
