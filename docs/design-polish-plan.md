# Fly Manzo: Design Polish & Upscale Plan (round 2)

**Status:** proposed · **Date:** 2026-12-01 · **Scope:** the whole site, mobile first (320–767 px), with tablet and desktop kept in step · **Follows:** [`mobile-upscale-plan.md`](mobile-upscale-plan.md) (Phases 1–6, all shipped)

## 1. Context

Round 1 made the site work properly on phones:
- bottom nav, sheets and a keyboard-aware checkout;
- date picker, compact offer cards and skeletons;
- one type, radius and shadow system, the boarding pass, and accessibility 100.

The site is now **correct**, but it doesn't yet feel **premium**. On a phone it reads as a long stack of similar cards on the same navy hero. Hierarchy is flat (almost every label is bold), the brand blue appears raw in 170 places, and a few honesty and edge-state gaps sit right in the money path.

This round has three goals: make the product trustworthy at the moment of payment, give each page a clear shape, and lift the visual finish to the level of the airlines it sells.

**Guardrails (unchanged):**
- no fictional prices, reviews or claims;
- don't invent data the API doesn't send;
- brand assets, contact details, `manzo-be.onrender.com` and Paystack stay as they are;
- never start a real Paystack checkout while testing.

## 2. Audit findings (browser + code, 2026-12-01)

The audit used a production build of the current working tree, in browser emulation at 375 × 812, 768 × 1024 and 1440 × 900. Flight data was mocked in the page, so no backend or Paystack calls were made.

### 2a. Trust and correctness: these come first

| # | Finding | Evidence | Impact |
|---|---|---|---|
| T1 | **The checkout total jumps at step 2.** A flat service charge of ₦100,000 per passenger (₦500,000 in business) is added after the fare is chosen. | `getFlightClassSurcharge` in `src/lib/flight-utils.ts:89`. Results show ₦98,500; step 2 shows ₦198,500. | The biggest drop-off risk in the funnel, because the price "doubles" after the person has committed |
| T2 | **The surcharge ignores currency.** The flat `100000` is added in whatever currency the offer is in. | Same function. A USD search would add $100,000. | A wrong amount at payment |
| T3 | **Baggage weight is invented.** When the API only gives a bag *count*, the site shows `quantity × 23` kg as fact. | `getOfferCheckedBagWeight`, `flight-utils.ts:61`; "23kg bag" chip on results | Breaks the "don't invent data" rule; airlines vary (20/23/30 kg) |
| T4 | **The payment page renders with no booking.** With missing or stale state it shows "Travelers (0)", a ₦0 fare and an active "Pay ₦100,000" button. The handler refuses to charge, but the screen looks broken. | `overviewAndpayment/page.tsx`: no empty-state guard | Confusing dead end; looks like a bug at the riskiest moment |
| T5 | **Broken fragments on the review step.** There's an empty `Passport:` label, a blank grey pill beside each traveller, and a "Ref: Pending" code chip. | Payment page, traveller card | Reads as unfinished right before payment |

### 2b. Mobile layout and ergonomics

| # | Finding | Evidence | Impact |
|---|---|---|---|
| M1 | **The Search CTA is below the fold on the home page.** | `Search Flights` button top at 866 px on an 812 px screen | The primary action needs a scroll |
| M2 | **The home page is 8.4 screens long** (6,850 px), plus a 1,052 px footer. | Sweep at 375 px | Fatigue; key content (group travel, contact) is never reached |
| M3 | **Carousels snap cards flush to the screen edge.** | `page.tsx:160,331` use `px-4` but no `scroll-px-4` with `snap-mandatory` | The first card's border is clipped at x = 0; looks broken |
| M4 | **Ergonomic regressions since round 1.** Search tabs are 40 px, trip-type chips 38 px, and 22 bits of 11 px text are back (hero badge, From/To labels). | Sweep: 14 targets under 44 px on `/`, 8 on `/flights` | Undoes Phase 1 |
| M5 | **Footer links are under 44 px on every page** (21 links), and the footer is 1,052 px tall. | Sweep | Mis-taps; an endless scroll to the bottom |
| M6 | **Only about 1.5 offers are visible on results**; the first card starts at 481 px. The stepper, summary card, sort row and chips stack up. | 375 × 812 screenshot | Regresses the Phase 4 target (3 or more per screen) |
| M7 | **The sort row hides options off-screen with no affordance.** "Quickest" is cut off, and there's an extra "Longest Trip" sort nobody needs. | Sort tab right edges 392 px and 497 px on a 375 px screen | Options go undiscovered |
| M8 | **Stacked buttons have mismatched widths** ("Talk to a travel expert" / "WhatsApp", "Call" / "Chat instead"). | Home, How it works and the fare section | Looks unconsidered |
| M9 | **Date formats disagree.** Checkout shows "Sun, Dec 6" (US); the picker and results show "Sun, 6 Dec". | `flight-utils.ts` uses `en-US`; `DateField` uses day-month | Small but erodes polish; Nigerian users read day-month |

### 2c. Visual system and brand

| # | Finding | Evidence | Impact |
|---|---|---|---|
| V1 | **About 170 hard-coded hex colours bypass the theme tokens** (`#1A73E8` ×69, `#F3F7FF` ×19, `#F5F7FB` ×18, `#ED9B0E` ×17, `#FFE404` ×15…). | `grep` of `src` | Every colour tweak is a hunt; drift is guaranteed |
| V2 | **Hierarchy is flat.** There are 226 `font-bold` and 87 `font-extrabold` against 9 `font-medium`, and 203 `text-xs`. | `grep` of `src` | Everything shouts; nothing leads |
| V3 | **Every page opens with the same navy hero** (badge, H1, paragraph). | Home, flights, hotels, about… | Pages blur together; no sense of place |
| V4 | **Four photos fill 21 image slots.** The hotels page shows an airplane. | `public/media/img1–4.jpg` | Generic and repetitive; undercuts "premium" |
| V5 | **The logo is a raster PNG.** `Manzo.svg` / `Man-Manzo.svg` (545 KB each) are just PNGs wrapped in SVG, and unused. | `public/` | Soft edges on high-DPI screens; dead weight in the repo |
| V6 | **Three tones of "dark":** navy `#0A192F` sections, a near-black `#070707` footer, and slate cards inside navy cards. | Home bottom half | Reads as three different brands |
| V7 | **Section alignment flips** between left (Flight deals, Why us) and centred (What we do, How it works). | Home | No visual rhythm |
| V8 | **Copy mismatches.** "Why choose us" talks about carbon offsetting; "4500+ Destination" is grammatically off. | Home | Owner to confirm; low effort, visible |

### 2d. What is already good, and must not regress

- No horizontal overflow at 320 or 1440 px.
- Accessibility 100 on audited pages; contrast passes.
- Bottom nav, the services sheet, the drawer, the boarding pass and print styles.
- Skeletons, error screens, and the deferred Translate / Ads scripts.
- The tablet layout (768 px) is balanced, and the desktop search bar is strong.

## 3. Goals & success metrics

| Metric | Target | How measured |
|---|---|---|
| Price shown on results vs first checkout total | **Identical**, or the difference labelled on the card | Manual script; unit test on the price helper |
| Home: Search CTA visible without scrolling (375 × 812, 360 × 740) | Yes | Screenshot |
| Home page length at 375 px | ≤ 5.5 screens (excluding footer); footer ≤ 450 px collapsed | Sweep script |
| Offers per screen on results (390 × 844) | ≥ 3 | Screenshot |
| Tap targets < 44 px / text < 12 px (outside inline prose) | **0 / 0** on all pages | Sweep script (kept in repo, see Phase 6) |
| Raw hex colours in `className`s | ≤ 10 (photo overlays only) | `grep` in CI |
| Font weights in use | 3 (medium, semibold, bold); extrabold for display only | `grep` |
| Lighthouse mobile on the **deployed host** | Perf ≥ 90, A11y 100, LCP ≤ 2.5 s, CLS ≤ 0.05 | 3 runs, median |
| Side-by-side with Wakanow (§4b) | No item left on the "looks less finished" list at the end of Phases 2, 3 and 5 | Screenshots at 375 × 812 and 1440 × 900 |
| Real-device review | Signed off on iPhone (Safari), mid-range Android (Chrome) and one small screen (≤ 360 px) | Checklist in §8 |

## 4. Design direction: what "upscale" means here

1. **Calm confidence over decoration.**
   - One accent (brand blue) used sparingly; navy for depth; amber only for the single most important highlight per screen.
   - Fewer borders, more whitespace, softer tints.
2. **Hierarchy through weight and size, not colour and caps.**
   - Body is medium, labels semibold, and only headings and prices are bold.
   - Uppercase eyebrows only once per section.
3. **One dark, one light.**
   - Navy (`manzo-navy`) is the only dark surface: heroes, the footer and the "human help" band.
   - Everything else sits on white or one tint (`manzo-tint-slate`). No cards inside cards.
4. **Every page has its own opening shot.**
   - Same structure, different content: the service photo, a key fact, and one primary action.
   - Flights leads with the search; Hotels, Rides, Visa and Tours lead with "Talk to us" plus what's on offer.
5. **Money is sacred.**
   - Any number a person will pay is visible early, broken down the same way on every step, in their currency, and never changes without an explanation.
6. **Thumb-first, still.**
   - Primary actions sit in the bottom 40% of the screen.
   - 16 px minimum for inputs, 12 px for text, 44 px for targets. Phase 6 adds a CI guard.

## 4b. Benchmark: Wakanow (reviewed 2026-12-01)

The owner asked for the design to reach the same standard as [wakanow.com](https://www.wakanow.com/), Nigeria's best-known online travel agency. We match its **quality bar and proven patterns**, not its brand: no copying of its logo, colours, copy, layout pixel-for-pixel, illustrations or photos. Fly Manzo keeps its own blue, navy, amber and voice.

**What Wakanow does on a phone (375 × 812), measured in the browser:**

| Area | Wakanow | Fly Manzo today | Gap to close |
|---|---|---|---|
| Hero | One-line H1 (~28 px), no badge, no subtitle; the search card starts at ~135 px | Badge + 2-line H1 + 2-line subtitle + proof row; card starts at ~330 px | Trim to H1 only on phones |
| Search CTA | Full-width pill, ~56 px tall, bottom edge at ~727 px: **visible without scrolling** | Bottom edge at 932 px (360 × 740): below the fold | Phase 2 |
| Product tabs | Icon-over-label tabs inside the card (Flights, Hotels, Packages, Tours, Visa), horizontally scrollable | Flights / Manage / Check-in pill tabs | One "booking hub" with our real products |
| Fields | Large outlined fields, small caps label inside, leading icon, round swap button between From and To, Departure and Return joined in one box, travellers as its own field | Similar parts, but less consistent and less boxy | Restyle fields to one consistent "boxed field" |
| Trust | Chips *under* the card: travellers, 24/7 support, IATA certified, flexible payment | Proof row above the card + badge rail under it | One row of verified chips under the card |
| Content | Photo-led destination rail, then offers as horizontal cards (photo left; route, airline · duration · "from ₦…", "Book now") | Navy route cards with codes only, 6-up service grid, two navy bands | Photo-led rails; compact rows |
| Surfaces | Light grey-blue page (`#F2F6F9`-ish) with white rounded panels; navy reserved for feature bands | White page, alternating tints, three navy blocks | Light page + white panels; one navy band |
| Type | Geometric sans (DM Sans), bold headings, regular body, very little uppercase | Plus Jakarta Sans + Inter; uppercase eyebrows on every section | Keep our fonts; cut uppercase eyebrows |
| Desktop | Products listed in the top nav; one-row search bar (From, swap, To, dates, travellers, Search) under a short hero | Stacked card | One-row search from `lg` |

**Where we will *not* follow Wakanow:**
- **No invented numbers.** Wakanow shows "2M+ travellers", member savings and struck-through prices. We show only figures the owner can source (see §7). Offer cards show "from ₦…" only when the price comes from a live search, never a hard-coded one.
- **No app or membership sections.** Fly Manzo has neither; we won't add placeholders.
- **No long SEO essay on the home page** (Wakanow's phone home is ~10,400 px, about 13 screens, mostly article text). We keep our ≤ 5.5-screen target and put long copy on `/flights` and `/about`.
- **Footer:** Wakanow's phone footer is ~1,050 px; ours stays at ≤ 450 px collapsed.

**How we check "same standard":** at the end of Phases 2, 3 and 5, put Fly Manzo and Wakanow side by side at 375 × 812 and 1440 × 900 (first screen, one content section, results, checkout) and list anything that still looks less finished. That list either becomes fixes in the same phase or is written up here as accepted differences.

## 5. Phased plan

Each phase ships on its own and leaves the site better than it found it. Estimates are for one engineer.

### Phase 0: Baseline & trust fixes · ~1 day · ✅ done 2026-12-01

- **Commit the working tree as a baseline.** It currently holds 17 uncommitted files of polish, so tag it `design-r2-baseline` before changing anything.
- **T1/T2, the service charge.** Once the owner confirms the rule:
  - show it from the first sight of a price; results cards read "₦98,500 + ₦100,000 service charge" or show the all-in figure with a "Includes service charge" line;
  - use one `getServiceCharge(cabin, pax, currency)` helper that returns `{ amount, currency, label }`;
  - apply it only in NGN, or convert it with the same rate the currency switcher uses. Never add a raw number in a foreign currency;
  - add a unit test for NGN, USD, business and multiple passengers.
- **T3, baggage.** Show the weight only when the API sends `weight`. Otherwise show "1 checked bag" / "2 checked bags". The results filter switches from "23 kg or more" to "Checked bag included" when weights are missing.
- **T4, payment guard.** With no `selectedOffer` or zero passengers, show a "Your booking session has ended" state with "Search again" and WhatsApp buttons. Hide the pay bar.
- **T5, review step.** Hide empty fields (`Passport:` only when a number exists), remove the blank pill, and replace "Ref: Pending" with nothing or a quiet "Reference issued after payment".
- **M4, regressions.** Search tabs and trip-type chips back to 44 px or more; hero badge and From/To labels back to 12 px or more.
- **M9, dates.** One `formatTripDate()` (day-month, `en-GB`) used everywhere. Delete the `en-US` call.

**Acceptance:**
- results and checkout show the same total;
- a USD search adds no naira-denominated fee;
- no invented bag weights;
- the sweep reports 0 targets under 44 px and 0 text under 12 px on `/` and `/flights`.

> **What shipped:**
> - **Baseline:** commit `55103ad` is tagged `design-r2-baseline`.
> - **T1/T2, service charge** (owner decisions: show it separately; a fixed fee per currency):
>   - `SERVICE_CHARGE_PER_PASSENGER` in `src/lib/manzo-data.ts` holds the approved amounts. Only NGN is set (₦100,000 standard, ₦500,000 business).
>   - `getServiceCharge()` returns `null` for any currency not listed. Business rate applies when the cabin contains "BUSINESS"; every other cabin, including First, pays standard, as before.
>   - Results cards show "+ ₦100,000.00 service charge" under the fare; the desktop label changed from "Total Fare" to "Airfare". Checkout rows read "Service charge", with "(n × ₦…)" for groups.
>   - A currency with no approved fee shows "Online payment isn't available in USD yet" on passenger details and payment. Those screens offer "Search again in NGN" and a WhatsApp message pre-filled with the exact flight, and no pay button. Results cards say "Book with our team in USD".
>   - **To enable USD, GBP or EUR:** add the approved amounts to that table.
> - **T3, baggage:**
>   - `getOfferCheckedBaggage()` / `formatCheckedBaggage()` show a weight only when the fare states one. Otherwise they show "1 checked bag", "No checked bag" (explicit zero) or nothing (unknown); the old 23 kg-per-bag guess is gone.
>   - The quick chip and a new "Checked bag included" filter go by inclusion. The 20/23/30 kg options appear only when some fare states a weight.
>   - Also fixed: the sidebar and filter-sheet radio groups shared one `name`, so they unchecked each other.
> - **T4:**
>   - Both checkout steps show the skeleton until session storage is read.
>   - `BookingSessionMissing` covers no booking ("Your booking session has ended", with search and WhatsApp buttons) and no passengers (sends the visitor back to passenger details).
>   - `handlePayNow` also refuses to run without an approved charge.
> - **T5:** passport and email show only when entered; the passenger-type pill only when labelled; the reference chip only once a reference exists. Names no longer double-space.
> - **M4:**
>   - all 10–11 px text is now 12 px;
>   - the search tabs, trip-type chips, flexible-dates toggle, results chips, filter rows, PWA install button, swap button, date-picker arrows and the airport clear button are now 44 px or more (the clear button uses negative margins, so the field doesn't grow);
>   - two controls that were deliberately smaller on phones than on desktop are fixed.
> - **M9:** `formatTripDate()` gives "Sun, 6 Dec" everywhere. It reads the date part as written (the airport's local date) and rejects impossible dates; the `en-US` formatter is gone.
> - **Verified** in browser emulation with mocked flight data (no backend or Paystack calls):
>   - results → passenger details → review in NGN: ₦98,500 + ₦100,000 = ₦198,500 on every step;
>   - USD is blocked on both checkout steps;
>   - the no-session and fragment cases behave as described;
>   - the sweep at 320 and 375 px over 11 routes found 0 overflow, 0 targets under 44 px and 0 text under 12 px (footer excluded; that's Phase 2).
> - **Not done here:** a unit-test runner. The project has none yet, so the helpers were exercised with `tsx` one-offs; Phase 6 adds tests.

### Phase 1: Design system v2 · ~2 days · ✅ done 2026-12-01

The aim is to make polish cheap: after this phase, every later change is a token or primitive edit, not a page hunt.

- **Colour tokens.**
  - Finish the migration: replace all ~170 raw hex classes with `manzo-blue`, `manzo-blue-ink`, `manzo-blue-dark`, `manzo-navy`, `manzo-amber`, `manzo-gold` and the `manzo-tint-*` tokens.
  - Add `manzo-surface` (white), `manzo-canvas` (`#F5F7FB`) and `manzo-line` (slate-200).
  - Retire `#070707`: the footer becomes navy. Add a lint grep that fails CI on new raw hex in `className`.
- **Type ramp.** Keep `display`, `h1` and `h2`, and add:
  - `title` (17/24 semibold) for card titles;
  - `label` (13/18 semibold) for field labels;
  - `caption` (12/16 medium).

  Then rebalance weights site-wide: bold drops from ~226 uses to under 60.
- **Spacing rhythm.**
  - Section padding becomes `py-12` on phones and `py-20` on desktop, everywhere.
  - Card padding becomes `p-4` / `p-5` on phones and `p-6` on desktop.
  - Gaps follow a 4/8/12/16/24 scale only.
- **Primitives** (in `src/components/ui/`, styling only, no new dependencies):
  - `Button`: primary, secondary, ghost, whatsapp; sizes md (44 px) and lg (48 px); `fullWidth`;
  - `Chip`, `Badge`, `Card` (flat, raised), `SectionHeader` (eyebrow, title, lead, align), `Price` (amount, currency, note), `Stat`.

  Migrate the 10 most repeated patterns. This fixes M8, because stacked buttons become `fullWidth` pairs.
- **Section alignment.** `SectionHeader` defaults to left-aligned on phones and centred on desktop only where the section is symmetrical (fixes V7).

**Acceptance:**
- at most 10 raw hex colours left, all in photo overlays;
- 3 font weights in use outside display headings;
- every button on Home, Flights and checkout uses `Button`.

> **What shipped:**
> - **Colour:** all 169 raw hex classes now use tokens. The only literal hex left is the layout `themeColor` and the IATA logo fill. The existing `surface-page` and `border-subtle` tokens were reused instead of adding `manzo-canvas` / `manzo-line`. `#070707` and `--manzo-footer` are retired, so the footer is navy. `npm run check:colors` (`scripts/check-colors.mjs`) fails on any new `-[#hex]` class; it isn't wired into CI yet (Phase 6).
> - **Type:** added the `text-title`, `text-label` and `text-caption` tokens. Weights now follow these rules: headings and prices bold, labels and buttons semibold, extrabold only for display/H1 and large prices. Counts: bold 71, extrabold 23, semibold 262, medium 11 (was 198 / 81 / 77 / 11). Bold is above the < 60 target; what remains is headings and prices.
> - **Primitives:** `src/components/ui/index.tsx` has `Button`, `ButtonLink`, `ButtonAnchor` and `buttonClass` (primary, secondary, ghost, whatsapp, inverse, inverse-outline; md/lg), `chipClass`, `Badge`, `SectionHeader` and `Card`. Home and the six service/about pages use them; phone action rows are full-width stacks. `Price` and `Stat` move to Phase 3, next to the results card.
> - **Verified:** lint, tsc and the production build pass. There is no horizontal overflow at 320 px on 9 routes.
>
> **Follow-ups closed the same day:**
> - ~~checkout and results buttons~~ done: the pay, continue, results empty-state, filter-sheet, confirmation and session-missing buttons now use `buttonClass`. The compact phone "Book" stretched link, the filter icon button and the date strip stay custom on purpose;
> - ~~spacing rhythm~~ done: content sections use `py-12 sm:py-20` (heroes keep `py-10 sm:py-16`), and the 25 large panels use `p-5` on phones and `sm:p-6`/`sm:p-8` above. Re-swept 13 routes at 320/375 px: no overflow, and no tap target under 44 px outside the footer (the inline "Need group or negotiated fares?" link got a 44 px hit area).

### Phase 2: Home, rebuilt to the benchmark · ~3 days · ✅ done 2026-12-01

The target is 5.5 screens or less, with the whole search card and its button in the first screen, and a clear story: *search → trust → popular routes → what we do → human help → group travel*. Benchmark: §4b.

- **First screen (M1).**
  - On phones, the hero is **one line of H1** and the search card. Remove the badge and the subtitle below `sm` (keep them on desktop, where there's room).
  - The Search button becomes a full-width pill (`rounded-full`, 56 px) and its bottom edge must sit above **740 px at 360 × 740**, clear of the bottom nav.
  - One row of **verified trust chips under the card** replaces the proof row and the badge rail: IATA certified, "Talk to a person" (phone/WhatsApp), Paystack-secured payment. The "5.0 stars · 69k reviews" chip was removed at the owner's request.
- **Booking hub tabs.**
  - The card's top row becomes icon-over-label product tabs: **Flights · Hotels · Rides · Visa · Tours**, horizontally scrollable on phones with a fade edge.
  - Flights holds the live search. The other tabs show a short "Book with our team" panel (what we arrange, one primary action to the service page or WhatsApp). No fake search forms.
  - "Manage booking" and "Check-in" move to small text links under the card ("Manage a booking · Online check-in").
- **Boxed fields.**
  - One field style for From, To, dates and travellers: outlined 56–64 px box, small label inside, leading icon, value in semibold.
  - The round swap button sits on the seam between From and To; Departure and Return share one split box.
  - Cabin class moves into the travellers sheet; "Flexible dates" moves into the date sheet on phones.
- **Desktop search bar.** From `lg`, the card becomes one row: From, swap, To, dates, travellers, Search. The product nav also appears in the header.
- **Surfaces.** The home page sits on `surface-page` (light grey-blue) with white rounded panels for content sections; navy is used once below the hero.
- **Popular routes, photo-led (M3).**
  - Route cards get a destination photo on top (owner-licensed, §7.3; until then the current navy route art), the route as the title, a one-line description and "Search fares".
  - No prices on these cards unless we fetch them live.
  - Rail mechanics: `scroll-px-4` with `snap-start`, 85% card width so the next card peeks, and a "1 / 6" indicator. No auto-scroll.
- **Merge and cut (M2, V6).**
  - "How it works" and "Fare negotiation" become **one** navy band, "Two ways to book", with two equal columns (stacked on phones) and one full-width button each. Steps become a compact numbered list, not cards in a card.
  - "What we do" becomes 6 compact rows on phones (icon, title, one line, chevron); a grid on desktop. Saves about 900 px.
  - "Why choose us" keeps the IATA proof and one feature rail. Its copy goes to the owner (V8). Drop uppercase eyebrows except one per band.
- **Footer (M5).**
  - On phones, the four link columns become an accordion (`<details>`, 48 px rows) under the brand block and contact rows.
  - Target: 450 px or less collapsed, every row 44 px or more, navy (V6).

**Acceptance:**
- the Search CTA's bottom edge is above 740 px at 360 × 740 and above the bottom nav at 375 × 812;
- the home page is 5.5 screens or less, and the footer 450 px or less collapsed;
- no card edge is clipped in a rail at rest;
- the §4b side-by-side review at 375 and 1440 px leaves no open item.

> **What shipped** (measured on the dev build, 360 × 740 unless noted):
>
> | Metric | Before | After | Target |
> |---|---|---|---|
> | Search button bottom edge | 932 px | **663 px** (bottom nav starts at 675) | ≤ 740 px |
> | Home length, excl. footer | 8.02 screens | **5.44 screens** | ≤ 5.5 |
> | Footer on phones | 1,072 px | **409 px** collapsed | ≤ 450 px |
> | Overflow / tap targets < 44 px, 10 routes at 320 + 375 px | — | **0 / 0** | 0 / 0 |
>
> - **Search card:**
>   - Product tabs for Flights · Hotels · Rides · Visa · Tours. Non-flight tabs show a "Booked with our team" panel with the service page and WhatsApp.
>   - "Manage a booking · Online check-in" moved to links under the card.
>   - Boxed 56 px fields with labels inside on phones, and a 56 px full-width pill Search button.
>   - "Flexible dates" sits in the date sheet on phones, through `DateField`'s new `sheetExtra` slot.
>   - The `compact` widget on results is unchanged.
> - **Hero:** on phones it's H1 + card only, with one row of trust chips under the card at all sizes. The headline copy is kept, so it wraps to 2 lines at 28 px instead of the one line in the benchmark. The chips reuse existing copy only (rating, 500+ airlines, secure booking, IATA); the rating source is still open in §7.2.
> - **Body:**
>   - The page is `surface-page` with white panels.
>   - Routes and "Why us" use the new `ScrollRail` (85% peek, `scroll-px-4`, "1 / 6" counter, no auto-scroll).
>   - "What we do" is 6 compact rows on phones.
>   - "How it works" + "Fare negotiation" merged into one navy band; on phones the steps sit behind a "How it works" disclosure.
>   - Uppercase eyebrows kept only on routes and the navy band. Home sections use `py-10` on phones to hit the length target.
> - **Footer:** a data-driven column list, with a `<details>` accordion (48 px rows) plus call/WhatsApp/email icon buttons on phones. The bottom-nav clearance moved from `<main>` to the footer, so there's no white strip above it.
> - **Not done here:** destination photos for route cards (waiting on §7.3); the §4b side-by-side review still needs the owner's eye on a real phone.

### Phase 3: Results & checkout, the premium flow · ~2 days · ✅ done 2026-12-01

- **Benchmark first (§4b).** Before building, walk Wakanow's results, flight details and checkout on a phone (search only, never pay) and note: card density, how the fare breakdown is shown, filter and sort patterns, and how the selected flight is summarised on later steps. Match the density and clarity; keep our all-in price rule (T1).
- **Results above the fold (M6).**
  - Fold the route summary into the sticky bar (route, date and pax on one line, with Modify as an icon).
  - Drop the stepper on results for phones; it's step 1 and the bar already says where you are.
  - Merge the filter chips into the sort row.
  - Target: the first card at 200 px or less, and 3 cards visible.
- **Sort (M7).**
  - Three equal segments: Best, Cheapest and Fastest, each showing its price or time, with no horizontal scroll.
  - Remove "Longest trip".
  - Filters open the existing sheet.
- **Offer card finish.**
  - The airline logo gets a neutral 32 px rounded tile.
  - The price sits top-right in `Price` (all-in, per T1).
  - The times row uses tabular numbers.
  - Show a "Best value" / "Fastest" badge only on the winning offer, with at most one badge per card.
- **Passenger details.**
  - Date of birth becomes three selects (day / month / year) or a masked `dd / mm / yyyy` text field, not the native date picker, which differs on every OS and is slow for birth years.
  - Group title and gender into one row with segmented buttons.
  - Keep the Phase 2 Enter-to-advance behaviour.
- **Review & pay.**
  - Drop the large "Review your flight & passengers" H1; the step bar already says it. Lead with the itinerary as a mini boarding-pass card that reuses the `BoardingPass` styles.
  - The price breakdown matches results exactly: fare, service charge (T1), extras and total.
  - The pay bar shows the total, the Paystack lock and "Secured by Paystack". The Paystack logo appears only if their brand terms allow it; otherwise use text.
- **Confirmation.** Add an "Add to calendar" (.ics) download built from the snapshot. It's data we already have, needs no backend, and is useful.

**Acceptance:**
- 3 or more offers per screen at 390 × 844;
- sort fits without scrolling at 320 px;
- the same breakdown appears on every step;
- the DOB field works on iOS and Android without the native picker.

> **Benchmark (Wakanow LOS → ABV results, 390 × 844, searched only):**
> - The route summary sits in a navy header, with three sort segments carrying values (Cheapest ₦…, Fastest 1h 10m, Earliest 06:30) at ~243 px.
> - A membership ad and a "Best deals by airline" strip come before the list; the first offer card is at ~845 px, and cards are 210 px tall.
> - Cards show airline, a "Book now" button, full price, times, duration · direct, and a refundability line.
> - **Worth borrowing later:** a "cheapest per airline" strip, and a refundability line if our API returns fare rules.
>
> **What shipped** (dev build, mocked 8-offer search, 390 × 844):
>
> | Metric | Before | After | Wakanow |
> |---|---|---|---|
> | First offer card top | 487 px | **203 px** | ~845 px |
> | Offers fully visible | 1 | **3** | 0 |
> | Sort fits on screen | No ("Longest Trip" ended at 496 px) | **Yes**, 3 segments | Yes |
>
> - **Results (phones):**
>   - The stepper is hidden.
>   - The route line and sort live in one bar, reused as the sticky bar: Best / Cheapest / Fastest, each with its price or time, plus filter and modify icons.
>   - "Longest trip" is removed; the quick chips stay on tablet/desktop and in the filter sheet.
> - **Offer card:** one "Cheapest" or "Fastest" badge, only on a strict winner when there are 2+ offers. The service-charge note stays under every price (owner decision in Phase 0).
> - **Passenger details:** date of birth is three selects (day / month / year) that never allow an impossible date; tested 29 Feb 2024 vs 2023. Title and gender already share one row on phones, so they stay as selects.
> - **Review & pay:**
>   - The big H1 is replaced by "Your trip" plus a boarding-pass-style itinerary card per leg.
>   - "Base Airfare" is now "Airfare" on every step, matching results.
>   - The phone pay bar shows the total and "🔒 Secured by Paystack" (text only, no logo).
>   - Money check: ₦86,900 + ₦100,000 = ₦186,900, the same on passenger details and review.
> - **Confirmation:** "Add to calendar" downloads a valid `.ics` built from the saved snapshot (floating local airport times, booking reference, passengers).
> - **Verified:** build, lint, tsc and colour check pass. No overflow and no targets under 44 px at 320/375 px on home, flights, results and all checkout routes.
> - **Not verified here:** real iOS/Android pickers (Phase 6 device review), and a live Paystack popup (never opened, by rule).

### Phase 4: Service pages with their own identity · ~1.5 days (+ assets)

- **Hero variants (V3).** `ServiceHero` takes one of three layouts:
  - **photo-led**: Hotels, Tours;
  - **fact-led**: Visa ("We check requirements for 190+ countries" only if the owner confirms the number);
  - **action-led**: Rides ("Airport pickups in Abuja and Lagos" + WhatsApp).

  All three stay navy and share tokens, but they stop looking identical.
- **Imagery (V4).**
  - Commission or license **one honest photo per service**: hotel, airport transfer, a visa-documents flat-lay, tours (Nigeria), group charter. That's 5 in total, delivered as AVIF/WebP through `next/image` at 30 KB or less each on phones.
  - Add **6 destination photos** for the home route rail (§4b), from the same licensed source.
  - Until they exist, use **no photo** rather than the airplane: a navy hero with a large line icon and a tint pattern.
- **Maintenance notice.** The "Hotels / Rides under maintenance" banner becomes a calm inline card: amber icon, one sentence, "Book with our team instead" and a WhatsApp button. Remove it from the top status bar on those pages, so the message isn't repeated.
- **About.** Turn the "Rooted in Abuja" block into a real address card with a map link (`geo:` / Google Maps URL, no embed) and opening times only if the owner supplies them.

**Acceptance:** no two service pages share the same first screen, and no photo shows the wrong service.

**Status: done** (branch `design-r2/phase-4`).
- `src/components/ServiceHero.tsx` has three variants:
  - `panel`: an icon card listing what the team arranges, taken from existing page copy. Used on Hotels and Tours. It takes a photo once a correct one exists.
  - `facts`: a white numbered card of the existing document rules. Used on Visa.
  - `action`: WhatsApp and Call buttons in the hero, with the city-road photo (img2). Used on Rides.
- Plane photos removed from Hotels, Tours and Rides. No new numbers were added: "190+ countries" and "Abuja and Lagos" were left out because they're unconfirmed.
- `ServiceNotice` replaces the amber alert box on Hotels and Rides. On those two pages the status bar shows only "Flight bookings are open!".
- The About card shows the full address, "Visits are by appointment" and an "Open in Google Maps" link. There are no opening hours, because the owner hasn't supplied them.
- Sweep at 320 px on Hotels, Rides, Visa, Tours and About: 0 overflow and 0 targets under 44 px. tsc, lint, check:colors and build all pass.
- Still owed by the owner: the 5 service photos and 6 destination photos.

### Phase 5: Brand finish & motion · ~1.5 days

- **Vector logo (V5).**
  - Ask the owner for the original vector logo (AI, EPS or a true SVG). Ship it as an inline SVG component (crisp at any DPI, ~3 KB).
  - Delete the two 545 KB raster-in-SVG files.
  - Make a monochrome white version for navy surfaces, replacing the white "plate" behind the footer logo.
- **Iconography.** Use one stroke width (1.75), one size scale (16/20/24), and lucide only. Audit the icon-in-tile pattern so every tile uses the same tint and radius.
- **Motion polish** (all ≤ 220 ms, all off under reduced motion):
  - a price count-up when the sort changes, only if it stays under 300 ms;
  - a check-mark draw on step completion;
  - a skeleton-to-content cross-fade;
  - a subtle lift when the sticky bar appears.
- **Sheet backdrops.** Use a dark scrim (`navy/40`) instead of the white frosted blur, for clearer focus.
- **Drawer.** Add an active state (blue left bar and ink colour) for the current page, and move the "Search flights" CTA to match the bottom-nav pattern.
- **Empty and edge states.** Write proper copy for: no results, offline, session expired (T4), the price-change notice and payment failed. Each gets an icon, one sentence and one primary action.

**Acceptance:** the logo is crisp at 3× DPR; the motion inventory is documented in `globals.css`; every edge state has a design.

**Status: done except the logo** (uncommitted, in the same working tree as Phase 4).
- **Logo: blocked.** This needs the owner's original vector file. The PNG logo and the white footer plate stay until then.
  - The unused raster-in-SVG files `public/Manzo.svg` and `public/Man-Manzo.svg` (545 KB each) are deleted.
- **Icons.** All lucide icons now draw at stroke 1.75 through one `svg.lucide` rule in `globals.css`.
- **Motion.** The inventory is documented at the top of the motion block in `globals.css`. Every animation is transform or opacity only, 240 ms or less, and switched off under reduced motion.
  - Added: `animate-fade-in` on the results list and every state card, `animate-lift-in` on the results sticky bar, and `animate-check` (a stroke draw) on completed stepper ticks.
  - Price count-up skipped: animating a fare risks showing a number that was never quoted.
- **Scrims.** The sheet and drawer backdrops are now `manzo-navy/40` with no blur.
- **Drawer.** The active state (blue left bar, ink colour) and the bottom "Search Flights" CTA were already in place, so nothing changed.
- **Edge states.** A new `StateCard` (icon tile, title, one sentence, primary plus an optional secondary action) is now used for:
  - results errors, offline, no flights and filtered-out;
  - the `/offline` page;
  - `BookingSessionMissing` (session expired).

  The payment-failed status now carries a "Get help on WhatsApp" link. The price-change notice was already designed and is unchanged.
- **Checks.** 320 px sweep (production build) on the results empty state, `/offline` and the session-ended checkout: 0 overflow and 0 targets under 44 px. tsc, lint, check:colors and build all pass.

### Phase 6: Guard rails & real-world verification · ~1 day

- **Commit the audit sweep as `scripts/ux-sweep.mjs`.** It uses Playwright, loads every route at 320, 375, 768 and 1440 px, and fails on:
  - horizontal overflow;
  - tap targets under 44 px outside inline prose;
  - text under 12 px;
  - raw hex colours in `className`s (grep).

  Run it with `npm run ux:check`.
- **Visual regression.** Playwright screenshots of 8 key screens per breakpoint, stored as baselines and diffed in CI.
- **Lighthouse on the deployed host.** 3 runs, median, mobile. Record the numbers in this doc.
- **Real-device review** (§8). Fix what it finds before marking the round done.

**Status: guard rails done; real devices and Lighthouse targets still open** (branch `design-r2/phase-6`).
- **`npm run ux:check`** (`scripts/ux-sweep.mjs`, Playwright with the installed Chrome) checks 15 routes at 320, 375, 768 and 1440 px. It fails on:
  - overflow;
  - tap targets under 44 px below `lg` (inline prose links are exempt);
  - text under 12 px;
  - raw hex classes (it runs `check:colors`).

  Flight search is served from `tests/fixtures/flight-offers.json`, and the backend, Paystack and analytics are blocked. Checkout steps are swept in their session-ended state.
  - The first run found 351 problems, all at 768 px, which the earlier phone-only sweeps never covered:
    - the status-bar phone and Affiliate links (now `lg` only);
    - footer links (now 44 px below `lg`);
    - search inputs that were 20 px tall inside 48 px boxes (now fill the box);
    - the 36 px swap button (36 px only from `lg`).

    It's now 0.
- **`npm run ux:visual`** compares the first screen of 8 key screens at all 4 widths: home, flights, results (fixture), checkout session-ended, hotels, visa, about and contact. That's 32 macOS baselines in `tests/visual/`. Use `npm run ux:visual:update` to accept a change.
  - The tolerance is 150 px. A 1% ratio was tried first and missed the removed rating chip, so it was too loose.
- **CI.** `.github/workflows/ux-guard.yml` runs lint, tsc, check:colors, build and `ux:check` on pushes to `main` and on PRs. Visual diffs stay local, because the baselines are macOS renders.
- **Lighthouse mobile, deployed host (https://flymanzo.vercel.app/, home, median of 3, 2026-12-01, before the fixes below):**

  | Perf | A11y | Best practices | SEO | LCP | CLS | TBT | FCP |
  |---|---|---|---|---|---|---|---|
  | 88 | 96 | 79 | 100 | 2.78 s | 0.000 | 298 ms | 1.39 s |

  - **A11y:** the only failure was the rail counter's contrast (slate-500 on the page tint, 4.44:1). Fixed to slate-600, which should give 100 on the next deploy.
  - **Best practices:** both failures are Google Ads third-party cookies (`googleads.g.doubleclick.net`). They're the owner's call, so they're unchanged.
  - **Perf and LCP:** the LCP element is the darkened hero photo, already about 10 KB; it's now at quality 45 (5.6 KB). The remaining cost is about 190 ms of unused JS, mostly the Ads tag loaded `afterInteractive`. Moving it to `lazyOnload` would likely clear 90 and 2.5 s, but could drop conversions from people who leave quickly. That's an owner decision.
  - Re-measure after this branch deploys.
- **Real-device review (§8): not done.** The owner or a tester needs an iPhone (Safari), a Samsung A-series (Chrome) and a ≤ 360 px Android, following the checklist in §8.
- **Note for the owner:** airline logos are hot-linked from `images.wakanow.com` (`flight-utils.ts`). That depends on a competitor's CDN and on their permission. Self-hosting or using a licensed logo set is safer.

## 6. Sequencing & effort

| Phase | Effort | Depends on | Notes |
|---|---|---|---|
| 0 Trust fixes | 1 d | Owner decisions (§7) | **Ship first**: it touches money |
| 1 Design system v2 | 2 d | 0 | Unlocks cheap polish everywhere |
| 2 Home, to the benchmark | 3 d | 1 | Biggest visual change; booking hub + boxed fields add a day |
| 3 Results & checkout | 2 d | 0, 1 | Can run in parallel with 2 (different files) |
| 4 Service pages | 1.5 d + assets | 1 | Photos can arrive later; ship icon heroes first |
| 5 Brand & motion | 1.5 d | 1, vector logo | |
| 6 Guard rails & devices | 1 d | all | The CI parts can start right after Phase 1 |

The total is about **12 working days** for one engineer, or about 7 calendar days with two (Phases 2 and 3 in parallel).

## 7. Owner decisions needed

1. **Service charge.** Is the ₦100,000 (economy) / ₦500,000 (business) per passenger charge correct and intended? Should results show it separately or all-in? What applies when the customer searches in USD, GBP or EUR?
2. **Copy check.** Should the carbon-offset text in "Why choose us" stay, or be replaced with service promises? Should it be "4,500+ destinations"?
3. **Assets.** The original vector logo, and approval to commission or license 5 service photos plus 6 destination photos for the route rail (budget and source).
4. **Trust chips.** Which of these can we show under the search card: IATA certified (yes, already stated), 24/7 support (only if true), number of travellers served (only with a source)?
5. **Facts we may state.** Any numbers for service pages (visa countries, airport-pickup cities, office hours) need your sign-off; none will be invented.

## 8. Verification plan

- **Per phase:** run `npm run build`, lint, `tsc` and `npm run ux:check` (from Phase 6; until then, the in-browser sweep). Before/after screenshots at 375 and 1440 px go in the PR.
- **Money path:** results → passenger → review → (mocked) Paystack. Check the totals are identical at each step in NGN and USD, and test single and multiple passengers. Never open a real checkout.
- **Real devices:** iPhone 13 or later on Safari, a Samsung A-series on Chrome, and a ≤ 360 px Android. On each:
  - search, open the date sheet, book, use the keyboard on the forms, rotate;
  - switch the language to French and back;
  - install the PWA;
  - go offline, then back online.
- **Accessibility:** axe on every route, a VoiceOver pass on checkout, and 200% text zoom with no clipped controls.
- **Performance:** Lighthouse mobile on the deployed host, before and after Phases 2 and 5, since those change images and the logo.

## 9. Risks & mitigations

| Risk | Mitigation |
|---|---|
| The service-charge change alters revenue presentation | No code changes until the owner signs off on §7.1; feature-test with a mocked offer |
| Migrating ~170 colours causes visual drift | Do it in one PR per area, using screenshot diffs from Phase 6 baselines (capture those first) |
| Cutting home content loses SEO text | Keep the H1/H2 text and route links; move long copy to `/flights` and `/about` instead of deleting it |
| No real photography arrives | Icon-led heroes are designed as the permanent fallback, not a placeholder |
| Motion hurts low-end Android | Transform and opacity only; at most 220 ms; disabled under reduced motion; check INP in Phase 6 |

## 10. Out of scope

- Dark mode (deferred in round 1; tokens from Phase 1 make it a straightforward follow-up).
- Hotel, ride and tour online booking flows (services are under maintenance).
- Account and login, saved travellers, price alerts.
- Backend or Paystack changes.
