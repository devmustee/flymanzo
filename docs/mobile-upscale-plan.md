# Fly Manzo: Mobile Design Polish & Upscale Plan

**Status:** proposed · **Date:** 2026-11-26 · **Scope:** mobile web + installed PWA (320–767 px), with tablet regressions checked

## 1. Context

Most Fly Manzo traffic is expected to be phones: Android-heavy, mid-range devices, metered and often slow mobile data. The last two rounds fixed the structural problems (bottom nav, bottom sheets, sticky checkout bars, PWA install, no horizontal overflow at 320 px). What's left is the layer that separates "works on mobile" from "feels like an app": input ergonomics, legibility, motion, perceived speed, and the booking flow under real conditions (keyboard open, slow network, one thumb).

Guardrails from the original plan still apply: no fictional prices, reviews or claims; brand assets, contact details, the `manzo-be.onrender.com` integration and Paystack stay untouched.

## 2. Audit findings (from the code, 2026-11-26)

| # | Finding | Evidence | User impact |
|---|---|---|---|
| F1 | **22 form fields render below 16 px** | `passenger-details` 10, `ContactFormClient` 5, `FlightSearchWidget` 6, `Header` 1 | iOS Safari zooms the page on focus, and the layout jumps mid-checkout |
| F2 | **24 uses of 10–11 px text** | `text-[10px]`, `text-[11px]` across labels, badges, captions | Hard to read outdoors on low-DPI Android screens |
| F3 | **12 tap targets under 44 px** | `min-h-[36px]`–`[42px]` in `FlightSearchWidget`, `Header`, `results`, `page.tsx` | Mis-taps on trip-type chips, header pickers, sort chips |
| F4 | **Sticky CTA bars stay up while the keyboard is open** | `passenger-details`, `overviewAndpayment` fixed `bottom-0` bars | On iOS and many Androids the bar covers the field being typed into |
| F5 | **Native `<input type="date">` ×4** | `FlightSearchWidget` | Format follows the device locale (MM/DD on many phones), there's no visible return range, and it looks different on every OS |
| F6 | **`min-h-screen` on 3 flow pages** | results, passenger-details, overviewAndpayment | `100vh` ignores the mobile URL bar, which causes jumpy layouts and hidden bottom content |
| F7 | **`MobileSheet` has no swipe-to-dismiss, focus trap or focus return** | `src/components/MobileSheet.tsx` | Doesn't feel native; screen-reader and keyboard users can tab behind the sheet |
| F8 | **Only 2 `inputMode` uses, no `enterKeyHint`** | passenger-details | Wrong keyboards for phone and passport fields; the "Go/Next" key doesn't advance |
| F9 | **Mobile chrome takes ~19% of the viewport** | header 94 px (status bar + nav) + bottom nav 54 px on an 812 px screen | Less room for results and forms |
| F10 | **No route-level `loading.tsx` / `error.tsx`** | none in `src/app` | Blank screen on slow 3G between taps; no recovery UI when a render fails |
| F11 | **Service worker precaches the 2 MB airport list on every first visit** | `public/sw.js` `PRECACHE_URLS` (≈261 KB gzipped, 9,749 records, 6 fields each) | Costs data for visitors who never search |
| F12 | **Results cards are desktop-shaped** | `results/page.tsx` offer card | Too tall on phones: about 2 offers per screen; the price isn't the first thing the eye lands on |

## 3. Goals & success metrics

| Metric | Target | How measured |
|---|---|---|
| LCP, home and `/flights`, Moto G-class device on Fast 3G | ≤ 2.5 s | Lighthouse mobile, 3 runs, median |
| INP | ≤ 200 ms | Chrome DevTools performance + `web-vitals` in production |
| CLS | ≤ 0.05 | Lighthouse + manual focus-into-field test on iOS |
| First-visit transfer (home) | ≤ 350 KB gzipped, excluding the hero image | DevTools network, cache disabled |
| Search → results, taps on mobile | ≤ 4 taps for a one-way search with a default date | Manual script |
| Accessibility | WCAG 2.2 AA: text ≥ 12 px, tap targets ≥ 44 px, contrast ≥ 4.5:1 | axe + manual |
| Offers visible per screen (results, 390 × 844) | ≥ 3 | Screenshot |

## 4. Design principles

1. **Thumb-first.** Primary actions sit in the bottom 40% of the screen. Nothing important hides behind a top-right tap.
2. **16 px floor for inputs, 12 px floor for any text.** Hierarchy comes from weight and colour, not tiny sizes.
3. **One motion language.** Sheets slide up at 220 ms, pages cross-fade at 180 ms, presses scale to 0.98. Everything respects `prefers-reduced-motion`.
4. **Never block on the network.** Every async surface has a skeleton, an empty state and an error state with a retry.
5. **Respect data cost.** Nothing downloads ahead of time unless it's needed on the current page.

## 5. Phased plan

Each phase ships on its own, behind no flags, and leaves the site better than it found it.

### Phase 1: Ergonomics fixes (low risk, high impact) · ~1 day · ✅ done 2026-11-26

> Shipped with per-class Tailwind changes rather than a new `.field` utility. Verified on all 14 pages at 320/375/414 px: 0 fields under 16 px, 0 text under 12 px, 0 tap targets under 44 px (inline sentence links excepted), no horizontal overflow at 320–1440 px. Below 400 px the language picker moved into the menu so the header fits with 16 px pickers. Not yet tested on a physical iPhone.

- **F1 inputs:** add a `.field` utility in `globals.css` (`font-size: 16px` below `md`, `14px` from `md` up, 48 px min height, shared border and focus styles). Apply it to all 22 fields. Don't use `maximum-scale=1`; it breaks pinch-zoom accessibility.
- **F2 type floor:** replace `text-[10px]` and `text-[11px]` with `text-xs` (12 px). Where something must stay small (badges), use `font-bold tracking-wide` to keep it legible.
- **F3 targets:** raise every `min-h-[36–42px]` interactive element to 44 px. On dense rows, expand the hit area with a padding-plus-negative-margin wrapper instead of making the element visibly bigger.
- **F8 keyboards:** phone fields get `inputMode="tel" autoComplete="tel"`; email gets `inputMode="email"`; passport gets `autoCapitalize="characters" autoCorrect="off" spellCheck={false}`. Every field gets `enterKeyHint="next"`, and the last field in a form gets `"done"` or `"send"`.
- **F6 viewport units:** `min-h-screen` → `min-h-dvh` (with an `svh` fallback) on the three flow pages.

**Acceptance:** focusing any field on iOS Safari causes no zoom; the axe tap-target check is clean; no text under 12 px anywhere.

### Phase 2: Keyboard-aware checkout · ~1 day · ✅ done 2026-11-26

> Shipped as `src/hooks/useKeyboardOpen.ts`. On touch devices the bars hide as soon as a field is focused, without waiting for the resize, and `visualViewport` brings them back if the keyboard is dismissed while the field keeps focus. This covers the passenger and payment sticky bars, the bottom nav and the PWA banner. Focused fields scroll to about 20% below the header inside the visible viewport. The passenger accordion has a completion tick, shows the name or "Needs attention" when collapsed, and offers "Next passenger". The keyboard's Enter/Next moves through the text fields and on to the next passenger. Validation runs on blur. On submit, a grouped error summary takes focus, and each passenger in it links to that passenger's first bad field. Drafts save to sessionStorage and reopen at the first incomplete passenger. Verified in a 375/320 px emulator and on desktop. Not yet tested with a real on-screen keyboard (iOS/Android).

- **F4:** add a `useKeyboardOpen()` hook built on `window.visualViewport` (the visual viewport height shrinks by ≥ 150 px). The sticky bars on passenger-details and payment hide while the keyboard is open, and return with a 150 ms fade.
- On focus, scroll the field to 30% from the top of the visual viewport (`scrollIntoView({ block: "center" })` with a visualViewport offset correction), so the label stays visible.
- **Passenger forms become an accordion:** one passenger expanded at a time, each with a completion tick. "Next passenger" on the last field of each block. The collapsed header shows the name once filled.
- Inline validation on blur, not on every keystroke; error text sits under the field, and the summary of errors scrolls into view on submit.

**Acceptance:** on iPhone SE (375 × 667) and a mid-range Android, filling 2 passengers never has a field hidden by the keyboard or a sticky bar.

### Phase 3: Native-feeling primitives · ~2 days · ✅ done 2026-11-26

> **`MobileSheet` v2** is portaled to `<body>`.
> - Swiping the grabber or header down dismisses it, on a flick over 0.5 px/ms or a drag past 30%. A shorter drag springs back, and dragging up rubber-bands.
> - Snap points take an optional `footer`. The filters sheet opens at 50% and drags to 92%, with "Show N flights" pinned.
> - Focus is trapped while the sheet is open. It starts on the first control, or on a `data-autofocus` / `autoFocus` element, and returns to the trigger on close.
> - The background is `inert`, and the body has `overscroll-behavior: contain`.
>
> **`DateField`** (`src/components/DateField.tsx`) replaces all four native date inputs.
> - Dates always display as "Thu, 10 Dec", with the value still ISO.
> - On phones it opens a month-list sheet with 44 px days. A round trip uses one sheet with Departure/Return tabs and a highlighted range: two taps set it, and the sheet closes itself.
> - On desktop it opens a popover with two months for range mode and one for single. It hovers a range preview and supports arrow, Home/End and PageUp/PageDown keys. It is portaled and fixed, because the hero's `overflow-hidden` clipped it, and flips above the fields when there's no room below.
> - Multi-city legs can't go earlier than the previous leg.
>
> **`.pressable`** (scale 0.98, 120 ms, off with reduced motion) replaces the ad-hoc `active:scale-*` styles. It is now on every primary button and link, the bottom nav, the trip-type chips and the sheet close buttons.
>
> **Verified** with emulated touch at 320/375 px and on desktop at 1280 px, with no overflow at 320/1440 px across 11 pages. The passenger date-of-birth field stays native, since it's out of scope for F5. Not yet tested on a physical device.

- **F7 `MobileSheet` v2** (no new dependency):
  - drag-to-dismiss on the grabber and header (pointer events, a velocity threshold of 0.5 px/ms or a 30% drag distance), with a rubber-band effect past the top;
  - focus trap, initial focus on the first control, focus returned to the trigger on close;
  - `inert` on the background; `overscroll-behavior: contain` on the body;
  - optional snap points (`["50%", "92%"]`) for the filters sheet.
- **F5 date picker sheet:** a custom month-grid calendar in a `MobileSheet`. Round trips select a range in one sheet (departure, then return, with the range highlighted). The display format is always `Thu, 10 Dec`, regardless of device locale. Desktop keeps a popover version. The value stays ISO `YYYY-MM-DD`, so the search payload is unchanged.
- **Press feedback:** a shared `.pressable` class (`active:scale-[0.98]` plus a 120 ms transition) on cards and buttons, replacing ad-hoc `active:` styles.

**Acceptance:** sheets close with a flick; Tab never leaves an open sheet; one round-trip date range takes 2 taps.

### Phase 4: Results, rebuilt for phones · ~1.5 days · ✅ done 2026-11-26

> **Offer card** (`src/app/results/OfferCard.tsx`). On phones each card is 159 px high:
> - row 1: logo, airline and an 18 px price;
> - row 2: a timeline for each itinerary;
> - row 3: a bag chip, a "N left" chip (only at 5 seats or fewer), Details, and Book.
>
> A stretched Book button makes the whole card tappable, while Details sits above it. At 390 × 844 with the sticky bar showing, 3 full offers fit (616 px available). `sm` and up keep the previous layout. The API returns no fare-rule data, so there is **no refundability chip**; we don't invent one.
>
> **Sticky bar:** the compact bar now has a route line, the flight count, scrollable sort chips (`aria-pressed`), a Filters button with a badge, and Modify search (it scrolls up and opens the widget).
>
> **Price change:** when the fare re-prices, the payment page shows an inline notice: old total struck through, the new total, the ±difference and "You haven't been charged". "Accept & pay" re-verifies before Paystack, and "Choose another flight" returns to the same search. On phones the notice sits at the top and gets focus. The new fare is saved to sessionStorage. Payment status messages now also show at the top on phones (they used to show only in the sidebar further down).
>
> **Empty and error states** are now split three ways: a search error, no flights found, and everything filtered out. Search errors and empty results offer ±3-day chips (past dates skipped; round trips shift both dates). Every state also offers either a WhatsApp link with the search prefilled or Change search. Errors also offer Try Again and an offline message, and raw "Failed to fetch"/JSON errors are replaced with plain text. If filters hide everything, the state offers "Show all N flights" and Adjust filters.
>
> **Verified** with mocked offers and a mocked fare lookup in a production build, at 320/390 px and 1280 px. No overflow at 320/1440 px on 13 pages. Not yet run against live search results, because the backend is unreachable from localhost ("Failed to fetch").

- **F12 compact offer card (< sm):**
  - Row 1: airline logo, name, and **price right-aligned at 18 px bold**.
  - Row 2: `08:00 ──✈── 09:15` timeline with duration and stops in the middle.
  - Row 3: baggage and refundability chips, plus a "Details" disclosure.
  - The whole card is tappable; "Book" becomes the card's primary action, not a separate full-width button.
  - Target: 3+ offers per 390 × 844 screen.
- Sort chips move into the sticky compact summary bar built last round, so filter, sort and route are all reachable without scrolling up.
- **Price-change and expiry states:** when a fare re-prices at reserve, show an inline diff ("₦125,000 → ₦131,500") with a confirm step, not an alert.
- **Empty and error states** with a clear next step: try nearby dates (±3 days chips), or WhatsApp the travel desk with the search prefilled.

**Acceptance:** 3+ offers per screen at 390 px; sort and filter reachable at any scroll depth; every non-happy path has a recovery action.

### Phase 5: Perceived performance & app shell · ~1.5 days · ✅ done 2026-11-26 (two targets partly met; see below)

> **Loading and error screens.** `loading.tsx` skeletons for results, passenger details, payment and booking confirmation come from `src/components/RouteSkeletons.tsx`, which mirrors each page's layout. The same skeletons replace the old "Loading…" Suspense text, so the server HTML now streams a skeleton. The branded `error.tsx` and `global-error.tsx` (`src/components/ErrorScreen.tsx`, using Next 16's `retry` prop) offer Try again, WhatsApp (prefilled with the error reference) and Home. The error screens are type-checked but haven't been triggered in a browser.
>
> **Collapsing header (< md).** The banner tucks away after 48 px. The whole header hides on scroll-down and the nav returns on scroll-up. It is transform only (no layout shift) and publishes `--header-offset`, which the results sticky bar follows. It stays off on passenger details, payment and confirmation, and while focus is inside the header. Desktop never collapses.
>
> **View transitions were dropped.** The plan made them conditional on holding up on Android Chrome, and there was no real device to check that on, so they aren't shipped.
>
> **Data diet.**
> - The service worker no longer precaches `IATA_airports.json` (2 MB, 234 KB gzipped). It now precaches only `/offline` and the 192 px icon: about 19 KB, down from ~420 KB gzipped. Pages are cached as they're visited, and the cache version is now `v3`.
> - `scripts/build-airports.mjs` runs as `prebuild`. It writes `public/airports.min.json` (`[IATA, name, location]`, 9,058 unique codes, non-breaking spaces cleaned).
> - **That file is 167 KB gzipped (~135 KB brotli), not the ≤ 90 KB target.** Getting under 90 KB would mean dropping airport names or locations, which changes what users see; even the best lossless encoding tried (columnar with a country dictionary) was 148 KB. It still loads only when the airport picker opens, and is cached from then on.
>
> **Images.** `formats: ["image/avif", "image/webp"]`. The phone hero is now 10–17 KB as AVIF, against the ≤ 60 KB target.
>
> **First-visit transfer (estimated, gzip, phone-sized images):**
> - Homepage: ~335 KB above the fold, plus ~34 KB of lazy below-the-fold images and ~19 KB of service worker precache.
> - Results, passenger details, payment and about: 320–335 KB.
>
> That is roughly at the ≤ 350 KB target, but the homepage total once lazy images load is over it. Lighthouse wasn't run, and the local `next start` server doesn't compress, so the numbers are gzip estimates.

- **F10:** add `loading.tsx` skeletons for `results`, `passenger-details`, `overviewAndpayment` and `booking-confirmation`, plus a branded `error.tsx` with retry and WhatsApp fallback.
- **F9 collapsing header (< md):** the status banner collapses after 48 px of scroll; the main nav hides on scroll-down and returns on scroll-up (transform only, no layout shift). This recovers about 90 px while browsing. It's disabled on checkout pages, where the stepper is anchored.
- **View transitions:** enable Next's `experimental.viewTransition` with a 180 ms cross-fade between pages and a shared-element transition from the route card to the results header. Only add it if it holds up on Android Chrome without jank; otherwise drop it.
- **F11 data diet:**
  - remove `IATA_airports.json` from the service worker's precache list;
  - generate a slim `airports.min.json` at build time (`IATA`, `name`, `city`, `country` only; target ≤ 90 KB gzipped);
  - keep it cache-first at runtime once a visitor has opened the airport picker.
- Hero images get proper `sizes` and AVIF/WebP through `next/image`. Check that the phone hero downloads ≤ 60 KB.

**Acceptance:** the metric targets in §3 are met on the Lighthouse mobile profile; first-visit transfer is ≤ 350 KB.

### Phase 6: Upscale visual layer · ~1.5 days · ✅ done 2026-11-26 (real-device review still to do)

- **Type scale for mobile:** H1 28/34, H2 22/28, body 15/24, caption 12/16. Use these through the `--text-*` tokens already in `globals.css`; stop setting sizes per page.
- **Elevation system:** three levels (`card`, `raised`, `overlay`) using the existing `--shadow-*` tokens. Use the same radius everywhere: 16 px for cards, 24 px for sheets, 12 px for controls.
- **Bottom nav polish:**
  - an animated active indicator (a pill behind the icon);
  - the Services tab becomes a visible "sheet" affordance (chevron-up micro-icon);
  - a badge dot on Support when an itinerary is in session storage.
- **Booking confirmation as a boarding-pass card:**
  - route, date, PNR in monospace with tap-to-copy, and passenger names;
  - a "Save to home screen" or share-sheet button (`navigator.share`);
  - this is the screenshot moment users send to family, so make it look the part.
- **Dark mode:** `themeColor` already declares a dark value, but the site has no dark theme. Either implement it via tokens (a navy surface already exists) or remove the dark `themeColor` so the status bar matches. Recommendation: remove it now and do dark mode as a separate project.

**Acceptance:** a design review on 3 real devices shows one radius, shadow and type system with no page-specific overrides.

> **What shipped:**
> - **Type:** `text-h1` (28/34 on phones, scaling to 48 on desktop), `text-h2` (22/28 → 36) and `text-body` (15/24 → 16) tokens in `globals.css`. Every page `h1`, section `h2` and lead paragraph now uses them. Component titles (`text-lg`/`text-base` card headings) and 8 px badge radii were left as they are.
> - **Elevation:** pages use only `shadow-card`, `shadow-raised` and `shadow-overlay`. Radii are 16 px for cards (`rounded-2xl`, replacing every `rounded-3xl`), 24 px for sheets (MobileSheet only) and 12 px for controls.
> - **Bottom nav:** a sliding pill behind the active tab, a chevron-up on Services (`aria-haspopup`), and an amber dot on Support while a booking is in progress (`manzo_booking_state` has a selected offer), announced as "Support, booking in progress".
> - **Boarding pass:** when tickets are issued, checkout saves a snapshot (`manzo_last_confirmation`) and clears the booking state. The confirmation page shows:
>   - route, legs with times, flight numbers and durations, a perforated stub, passengers, cabin and total paid;
>   - tap-to-copy for the PNR, issue ID and payment reference;
>   - a share button using `navigator.share`, which falls back to copying the trip details.
>
>   The PNR appears only if the issue response actually contains a record locator; otherwise the issue ID is the headline code. There is no barcode, because we don't have one. Opening the link in another tab or device shows the plain confirmation card.
> - **Dark mode:** deferred. The dark `themeColor` was removed, so `themeColor` is a single `#1A73E8`.
> - **Not done:** the 3-device design review. Checks so far were in browser emulation at 320, 375 and 1440 px.

> **Lighthouse 13.6 mobile, 2026-11-26** (local `next start`, gzip on):
>
> | Page | Perf | A11y | Best practices | SEO | LCP | CLS |
> |---|---|---|---|---|---|---|
> | Home (median of 3) | 89 | 100 | 77 | 100 | 3.2 s simulated, **2.0 s with applied throttling** | 0 |
> | /flights (median of 3) | 97 | 100 | 77 | 100 | 0.9 s | 0 |
> | /contact | 99 | 100 | 77 | 100 | 0.9 s | 0 |
>
> - **Fixes from this audit:**
>   - a `manzo-blue-ink` (`#1765CC`) text token, because brand blue was 4.2:1 on the light tints;
>   - `emerald-700` WhatsApp buttons;
>   - a darker amber pill, counter and confirmation labels;
>   - footer column titles changed to `h2`;
>   - hero images use `loading="eager"` and `fetchPriority="high"` (the deprecated `priority` was removed).
> - **Home's simulated LCP stays around 3.1 s** because Lantern counts the ~460 KB of JS that finishes before the hero paints on localhost. Applied-throttling runs measure about 2.0 s. Re-check on the deployed host.
> - **Best practices is held at 77 by the Google Ads conversion tag's third-party cookie.** The confirmation page's SEO score of 69 comes from the intended `robots.txt` disallow.
>
> **Home JS diet, 2026-11-26:**
> - **Google Translate (~115 KB):** now loads only when a visitor picks FR/ES/DE, or returns with a non-English choice saved (`manzo_language` or the `googtrans` cookie). Switching retries until Google marks the page as translated, because a freshly loaded widget ignores the first change event. Tested EN→FR, reload (stays FR), FR→EN.
> - **Google Ads gtag (168 KB):** now `lazyOnload`. The inline `dataLayer`/`config` queue still runs right after hydration, so the page view is recorded; the library starts after the load event (~1 s on localhost). Visitors who leave within about a second may go uncounted.
> - **Result:** Home JS dropped from 461 KB to 345 KB transferred (the rest is gtag after load plus ~170 KB of the site's own code, mostly React and the Next router). Applied-throttling LCP went from 2.0 s to **1.7 s**, and the perf score is 96.
> - **Simulated LCP still reads about 3.1 s.** On localhost the hero paints at 149 ms, after every first-party script has finished, so Lantern bills those ~170 KB to LCP. The only fix left would be cutting the framework itself; re-measure on the deployed host instead.

## 6. Sequencing & effort

| Phase | Effort | Depends on | Can run in parallel with |
|---|---|---|---|
| 1 Ergonomics | 1 d | — | 5 (data diet part) |
| 2 Keyboard-aware checkout | 1 d | 1 | 4 |
| 3 Native primitives | 2 d | 1 | 4 |
| 4 Results for phones | 1.5 d | 1 | 2, 3 |
| 5 Perf & app shell | 1.5 d | — | 1–4 |
| 6 Visual layer | 1.5 d | 1, 3 | — |
| **Total** | **≈ 8.5 days** (≈ 6 days with parallel tracks) | | |

Recommended order: **1 → 2 → 4 → 3 → 5 → 6**. Phases 1, 2 and 4 fix things users hit on every booking. Phases 3, 5 and 6 are where it starts to feel premium.

## 7. Risks & mitigations

| Risk | Mitigation |
|---|---|
| Custom date picker regresses accessibility vs native | Full keyboard grid navigation, `aria-selected`, announced month changes; keep native input as a no-JS fallback |
| Drag-to-dismiss fights inner scroll in sheets | Only the grabber/header starts a drag; content area drags only when scrolled to top |
| `visualViewport` keyboard detection differs across Android browsers | Combine with `focusin`/`focusout` on form fields; feature-detect and fall back to always-visible bar |
| View transitions janky on low-end Android | Ship behind a capability check (`document.startViewTransition` + `deviceMemory >= 4`); otherwise instant navigation |
| Collapsing header confuses users | Never collapse on checkout; always reveal on scroll-up or focus |
| Slimming the airport file drops data used elsewhere | Grep all consumers before generating; keep full file for server use |

## 8. Verification plan

1. **Automated per PR:** `tsc --noEmit`, `npm run lint`, `npm run build`, plus the 14-page horizontal-overflow audit at 320/360/390/768/1440 already used in this project.
2. **Lighthouse mobile** (median of 3) on `/`, `/flights`, `/results`, `/passenger-details`, compared against the §3 targets.
3. **Real-device matrix:** iPhone SE (iOS 17 Safari), iPhone 15 (iOS 18), Samsung A-series (Chrome), Tecno or Infinix (Chrome, Android Go-class). Run the scripted flow: search → filter → select → 2 passengers → payment screen (stop before paying).
4. **Network throttling:** Fast 3G and offline mid-flow. Expect skeletons, the offline page, and no lost form data. Persist passenger drafts to `sessionStorage` on blur.
5. **Accessibility:** axe on every page; VoiceOver pass on the sheet, date picker and checkout.

## 9. Out of scope

- Native app wrappers (TWA/Capacitor). The PWA covers install for now.
- Hotel and ride booking flows, which are still in maintenance.
- Dark mode implementation (see Phase 6 recommendation).
- Any change to fares, pricing logic, the backend API or Paystack integration.
