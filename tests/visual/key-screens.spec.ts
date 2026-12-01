import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

const OFFERS = readFileSync("tests/fixtures/flight-offers.json", "utf8");

const SCREENS: { name: string; path: string; ready?: string }[] = [
  { name: "home", path: "/" },
  { name: "flights", path: "/flights" },
  {
    name: "results",
    path: "/results?tripType=one-way&from=LOS&to=ABV&date=2026-12-08&adults=1&children=0&infants=0&class=ECONOMY&flexible=false&currency=NGN",
    ready: "main article",
  },
  { name: "checkout-session-ended", path: "/overviewAndpayment", ready: "text=Your booking session has ended" },
  { name: "hotels", path: "/hotels" },
  { name: "visa", path: "/visa" },
  { name: "about", path: "/about" },
  { name: "contact", path: "/contact" },
];

test.beforeEach(async ({ context }) => {
  // Never touch the live search, Manzo API or Paystack.
  // One handler, so the order is explicit (the search endpoint is itself on onrender.com).
  await context.route(
    /flightOffersSearch|onrender\.com|paystack\.co|googletagmanager|google-analytics|translate\.google/,
    (route) =>
      /flightOffersSearch/.test(route.request().url())
        ? route.fulfill({ status: 200, contentType: "application/json", body: OFFERS })
        : route.abort()
  );
});

for (const screen of SCREENS) {
  test(screen.name, async ({ page }) => {
    await page.goto(screen.path, { waitUntil: "networkidle" });
    if (screen.ready) await page.locator(screen.ready).first().waitFor();
    await page.evaluate(() => document.fonts.ready);
    // The first screen is what people judge; full pages make baselines brittle.
    await expect(page).toHaveScreenshot(`${screen.name}.png`);
  });
}
