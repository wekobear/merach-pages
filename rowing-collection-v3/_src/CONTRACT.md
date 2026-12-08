# Merach collection page v3 — component contract

You are building ONE self-contained fragment of a single-file HTML prototype (Merach "rowing machines"
collection page, US English storefront). Read this whole file before writing any code.

## 1. Deliverable shape

Write exactly ONE file at the path given in your task. It is a raw fragment (no `<!doctype>`, `<html>`,
`<head>`, `<body>`), in this order:

```
<style>
/* only classes / ids with your assigned prefix */
</style>

<section id="…" class="sec" data-anno="N">
  …
</section>

<script>
(() => {
  'use strict';
  …
})();
</script>
```

A build step concatenates every fragment: all `<style>` blocks are hoisted into `<head>` (in file order),
HTML + `<script>` stay in `<body>` in file order. The base (tokens, utilities, data, state API) is written
by the lead and is guaranteed to exist before your script runs.

## 2. Hard rules

- **Prefix everything.** Every class, id, `data-*` attribute and JS helper at IIFE scope uses the prefix
  given in your task. Never write selectors for bare elements (`*`, `body`, `a`, `button`, `h2`, `table` …)
  and never invent global utility classes. The only globals you may touch are `window.MC` and
  `window.MC_DATA`, and only through the API in §6 (one exception: modules told to register a sub-object
  such as `MC.quiz`).
- **No dependencies.** No libraries, no fonts, no network requests, no `localStorage`. Inline SVG only via
  `MC.icon()` or your own inline `<svg>` with your prefix.
- **No inline `style=""`** except for truly dynamic values (e.g. a computed progress width).
- **Defensive.** Must not throw if a data field is missing: render an em dash or skip the row.
- **Copy is US English.** No code comments unless a line is genuinely non-obvious.
- **Accessibility.** Real `<button>`s for actions, `aria-expanded` / `aria-pressed` / `role="radiogroup"`
  where relevant, visible focus (a global `:focus-visible` outline already exists — do not remove it),
  `scope="col"` / `scope="row"` on table headers, decorative SVGs `aria-hidden="true"`.
- **Responsive.** Must work at 1440, 1024, 768 and 390 CSS px. Breakpoints used on the page:
  `@media (max-width: 1023px)` and `@media (max-width: 639px)`. Tap targets ≥ 44px on mobile.
- **Motion.** 150–250 ms `ease` transitions. Respect `@media (prefers-reduced-motion: reduce)`
  (set transitions/animations to none inside your own classes).
- **Do NOT use a browser or any browser tool.** To verify your script, extract the `<script>` body to a
  temp file under `/tmp` and run `node --check <file>`; delete the temp file afterwards. State the result
  in your final report. Do not create any other files in the workspace.
- Keep your fragment reasonably sized: aim for 350–650 lines total.

## 3. Design tokens (already defined on `:root` — use them, never hard-code colors)

```
--c-black:#000;  --c-ink:#111;  --c-white:#fff;
--c-paper:#F9F8F5;            /* warm off-white section background */
--c-surface:#F6F6F6;          /* light neutral fill */
--c-surface-2:#EFEFEA;        /* slightly darker neutral fill */
--c-line:#E4E4E7;             /* default border */
--c-line-2:#D9D9D6;           /* stronger border */
--c-text:#000;  --c-text-2:#5F646A;  --c-text-3:#8C8C96;
--c-sale:#B93812;             /* sale price */
--c-badge:#D32F2F;            /* red promo badge */
--c-star:#2563EB;             /* review stars */
--c-match:#0077A8;            /* "match / recommended" text */
--c-match-bg:#E6F7FE;         /* "match" background */
--c-match-line:#9FDCF5;       /* "match" border */
--c-brand:#14C3FF;            /* brand cyan, decorative use only */
--r-btn:4px; --r-card:6px; --r-lg:12px; --r-modal:16px; --r-pill:200px;
--sh-hover:0 4px 16px 0 rgba(156,164,172,.3);
--sh-modal:0 24px 60px rgba(0,0,0,.24);
--font:"Inter",-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif;
--max:1200px;                 /* content width */
--gutter:clamp(20px, 8.3333vw, 160px);
--subnav-h:56px;              /* height of the sticky sub navigation (it sticks to top:0) */
--ease:cubic-bezier(.22,1,.36,1);
```

### Type scale (Inter)
| role | size / weight |
|---|---|
| eyebrow | 12px / 600 / uppercase / letter-spacing .09em / `--c-text-2` |
| H2 | `clamp(26px, 2.6vw, 36px)` / 700 / lh 1.12 / letter-spacing -.025em |
| lead paragraph | 17px / 400 / lh 1.55 / `--c-text-2` |
| card title | 19px / 650 / lh 1.25 / letter-spacing -.02em |
| question / dialog title | 22px / 650 / lh 1.25 |
| body | 15px / 400 / lh 1.5 |
| body-sm | 14px |
| caption | 13px / `--c-text-2` |
| micro | 12px |
| table value | 15px / 600 |
| table sub | 13px / 400 / `--c-text-2` |
| sale price | 25px / 600 `--c-sale`; compare-at: 14px / 400 `--c-text-2` line-through |

### Shared look
- Card: `background:#fff; border:1px solid var(--c-line); border-radius:var(--r-card);`
  hover: `border-color:#D4D4D8; box-shadow:var(--sh-hover)`.
- Chip / pill: `height:40px; padding:0 14px; border-radius:var(--r-pill); border:1px solid var(--c-line-2);
  font:500 14px/1 var(--font); background:#fff; color:#000`. Selected: `background:#000; color:#fff;
  border-color:#000`.
- "Match" highlight (recommended product): text `--c-match`, background `--c-match-bg`,
  border `--c-match-line`.
- Section rhythm: `.sec` padding 88px 0 (≤1023px: 56px, ≤639px: 48px) — already handled by `.sec`.
- Placeholder values (data flagged `todo: true`) must be wrapped:
  `<span class="todo" title="Placeholder value — verify with the product team">…</span>`.

## 4. Utilities (already defined — use, do not redefine)

```
.wrap            width:min(var(--max), 100% - 2*var(--gutter)); margin-inline:auto
.sec             section padding; position:relative
.sec--paper      background:var(--c-paper)
.eyebrow         eyebrow text
.sec-head        max-width:760px; margin:0 0 40px
.sec-head h2     H2 style, margin:10px 0 12px
.sec-head p      lead paragraph
.btn             base button (inline-flex, 48px tall, 4px radius, 15px/500)
.btn--primary    black bg / white text
.btn--ghost      white bg / black border
.btn--light      white bg / black text (for use on dark backgrounds)
.btn--sm         40px tall, 14px
.btn--block      width:100%
.icon            1em × 1em inline svg
.icon--sm        14px
.todo            dotted underline for placeholder values
.sr-only         visually hidden
```

## 5. `window.MC_DATA` (read-only content data)

```js
MC_DATA = {
  needs: [ { id:'quiet', label:'Quiet', icon:'volumeOff' },          // 6 needs
           { id:'storage', label:'Folds to store', icon:'fold' },
           { id:'water', label:'Real water feel', icon:'droplet' },
           { id:'hiit', label:'HIIT & power', icon:'bolt' },
           { id:'screen', label:'Built-in screen', icon:'screen' },
           { id:'value', label:'Best price', icon:'tag' } ],

  products: [ /* Product[], see below. The first 4 are the featured lineup. */ ],

  attrs: [   // compare-table rows, in display order
    { id:'resistance', label:'Resistance',           group:'Feel & sound', hint:'…' },
    { id:'noise',      label:'Noise level',          group:'Feel & sound', meter:true, hint:'…' },
    { id:'feel',       label:'What a stroke feels like', group:'Feel & sound' },
    { id:'maxRes',     label:'Max resistance',       group:'Feel & sound' },
    { id:'autoRes',    label:'Auto resistance',      group:'Feel & sound', hint:'…' },
    { id:'display',    label:'Display',              group:'Train your way' },
    { id:'classes',    label:'Classes & apps',       group:'Train your way' },
    { id:'footprint',  label:'Footprint in use',     group:'Fits your space' },
    { id:'storage',    label:'Storage',              group:'Fits your space' },
    { id:'capacity',   label:'Weight capacity',      group:'Fits your space' },
    { id:'power',      label:'Power',                group:'Fits your space' }
  ],

  verdicts: { 'idA|idB': { a:'Choose A if …', b:'Choose B if …' } }   // key = ids sorted alphabetically
}
```

### Product
```js
{
  id: 'q1s',                                   // stable id
  handle: 'q1s-self-powered-auto-magnetic-rower',
  url: 'https://merachfit.com/products/…',
  name: 'Q1S Self-Powered Auto Magnetic Rower',
  short: 'Q1S',                                // short name for tables / chips / verdicts
  bestFor: 'Best for first-timers and small spaces',
  tier: 'Entry', typeLabel: 'Magnetic',        // eyebrow: "Entry · Magnetic"
  type: 'magnetic',                            // 'magnetic' | 'air' | 'water' | 'hybrid'
  price: 249.99, was: 359.99,                  // numbers
  rating: 5.0, reviews: 3,                     // numbers; reviews may be 0
  badges: ['Clearance', 'Hot'],
  img: 'https://…/x.webp',                     // 760×760 product photo on a PURE WHITE background
  bullets: [ { text:'Self-powered — no outlet needed', needs:['storage','value'] }, … ],   // exactly 3
  uniq: 'Lowest price in the lineup, and it tucks away in a 1.6 × 2.1 ft spot.',
  tradeoff: 'No built-in screen — classes run on your phone or tablet.',
  alt: { id:'r50', reason:'for a bigger challenge' },
  fit:     { quiet:2, storage:3, water:0, hiit:1, screen:1, value:3 },   // 0–3 per need
  fitNote: { quiet:'…', storage:'…' },                                      // short reason phrases per need
  specs: {                                     // keyed by MC_DATA.attrs[].id; a product may lack some
    resistance: { v:'Magnetic', sub:'16 levels · knob or app' },
    noise:     { v:'Low', level:2, sub:'…' },              // level 1..3 = quieter..louder (dots)
    footprint: { v:'1.6 × 5.7 ft', sub:'in use', todo:true }
  }
}
```

Product photos are on pure white. To drop the white background on a light surface use
`img { mix-blend-mode: multiply; }` (never place them on dark backgrounds).

## 6. `window.MC` (state + API)

```js
MC.state = {
  products: [],        // Product[] currently shown in the lineup, price ascending
  needs: new Set(),    // selected need ids (chips)
  scores: {},          // id -> score for the selected needs ({} when none selected)
  best: null,          // id of the best chip match, or null
  good: [],            // ids that satisfy EVERY selected need (fit >= 2)
  pick: null,          // id chosen by the quiz ("Your match"), or null
  runnerUp: null,
  compare: []          // ids shown in the compare table (2–4)
}

MC.byId(id)                 -> Product | undefined
MC.money(n)                 -> "$249.99"
MC.esc(str)                 -> HTML-escaped string
MC.icon(name, cls?)         -> "<svg class=\"icon …\">…</svg>" string. Names: check, x, arrowRight,
                               arrowDown, chevronDown, star, close, compare, bolt, info, search, user,
                               cart, globe, volumeOff, fold, droplet, screen, tag, magnet, fan, truck,
                               rotateCcw, shield, card, smartphone, ruler, dumbbell, bike, footprints,
                               compass, home, expand, users, plus, minus, sparkles
MC.on(evt, fn) / MC.off(evt, fn) / MC.emit(evt, detail)
   events (document-level CustomEvents):
     'products'  lineup changed          -> re-render everything from MC.state.products
     'needs'     chips changed           -> state.needs / scores / best / good updated
     'pick'      quiz result set/cleared -> state.pick / runnerUp updated
     'compare'   compare columns changed -> state.compare updated
MC.setCompare(ids)          // clamps to 2–4 ids that exist, writes state.compare, emits 'compare'
MC.setPick(id, runnerUpId)  // writes state.pick / runnerUp, emits 'pick'
MC.clearPick()
MC.score(weights, budget)   // weights:{needId:weight}, budget:number|Infinity
                            // -> [{id, score}] sorted best first (ties: cheaper price, then more reviews)
MC.scrollTo(target)         // target: element or id string; accounts for the sticky sub nav
MC.flashProduct(id)         // scrolls to the product card in the lineup and flashes it
MC.lockScroll(bool)         // lock / unlock body scrolling (for modals)
MC.isMobile()               // window.innerWidth < 768
MC.quiz.open() / MC.quiz.close()   // registered by the quiz module — you may call open()
```

Read `MC.state` freely; change it only through the setters above. Always re-render on `'products'`
(the number of visible models can change at runtime: 3, 4, 5 or 12).

## 7. Annotation hooks

Sections carry `data-anno="N"` (use the number given in your task). The lead's script injects an
absolutely positioned numbered badge as the first child of each such section when "design notes" are
switched on. Therefore: keep the `<section>` itself `position: relative` with no `overflow: hidden`, and
do not rely on `:first-child` of the section.
