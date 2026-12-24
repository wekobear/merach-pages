# MERACH P16 PDP invariants

The domain is the local PDP prototype. Quotes exclude tax and shipping. Cart and express checkout actions give local feedback.

| Invariant | Proof or counterexample |
| --- | --- |
| Price is variant price plus selected accessories. Gifts are free. | The subtotal in cents is the model price plus the sum of each selected SKU’s unit price in cents times its quantity. Each unconfigured selection starts at one unit of the default SKU. All sums fit within the safe integer range, so addition is exact and order-independent. Both included Christmas gifts contribute zero. |
| Price is non-negative and monotonic under subset inclusion. | Every catalog price is non-negative. For S contained in T, the price difference is the sum of prices in T outside S, which is non-negative. The test verifies the exact sum for every subset. |
| The bundle offer follows the US storefront thresholds. | A subtotal of $1,500, $2,500 or $3,500 qualifies for $100, $150 or $200 respectively. Both plans display the subtotal before coupon redemption and open the merchant email form. Machine-only savings and the 25% down payment use the bare model price. Configured savings use the selected subtotal. One persistent live region announces the model and subtotal before coupon. |
| Variant, accessory and gallery inputs are total for reachable states. | Both plans start with PRO, both free gifts and no paid add-ons. Product images and descriptions match the two selectable models. Gallery buttons use indices from the relevant collection of four product or twenty detail photos. The video and approximate 3D model load when selected. |
| Plan 1 counts machines and active add-ons. | The quantity is machine count plus the number of truthy accessory keys. A machine action increments the first term by one. Each accessory toggle changes exactly one key, changing the sum by +1 or −1. Before the fix, on, off, on counted one item twice. W60 also had different IDs in two categories and could count twice. The official catalog contains seven distinct default SKU IDs. |
| Plan 2 accessory selection only affects the current quote. | Package and individual rows share one quantity and SKU per selected product. Bulk selection adds only missing items. Deselection removes the whole line. Exactly the two CTA modes increment the machine count. They read the current quote and use functional state updates, so consecutive additions accumulate. |
| Both plans keep purchase actions reachable. | IntersectionObserver requires the entire inline action group (threshold 1) to fit between the sticky header and the measured bar. The section strip follows the actions and sticks only after them. Partial intersection keeps the bar visible. While it holds focus the bar stays visible until focus leaves. The hidden bar is inert and remains measurable. ResizeObserver includes the safe inset once in the height shared by page padding, scroll padding and Toast positioning. Observers disconnect on hide or unmount. |
| Sticky surfaces are opaque and CTAs keep their width. | Plan 1 uses a #F7F7F7 background and two actions. Plan 2 retains its white bar. Both use nonshrinking CTAs. Buy now uses white on black and Add to cart uses dark text and a dark border on white, inline and fixed. Mobile bars show the model and subtotal before coupon above a pair of 48 px controls. |
| Plan 2 is the default and can load independently. | The ?plan=1 URL loads the redesigned purchase area directly. React Activity preserves selections when Plan 1 is hidden. Plan 2 initializes anew when re-entered. |
| Tailwind emits utility rules for the PDP and Merach components. | The stylesheet imports the Merach CSS and explicitly scans both source roots. The built CSS test checks declarations for opaque backgrounds, padding, visually hidden text, flex shrink and shadows. A JSX class string can exist without a compiled rule if the component's directory leaves the scan. |
| Static assets resolve on Pages subpaths. | In a normalized page URL ending in /prefix/, resolving ./assets/file preserves /prefix/. Vite emits relative entry URLs with base './'. The logo follows the same convention and is present in dist. A leading slash would resolve at the origin root. The browser benchmark serves both builds through subdirectories. |
| The purchase area matches the two reference layouts. | Plan 1 uses Inter at weights 400 to 700. At 390 px the gallery is 358 px wide with a 16 px gutter. The 1200 px desktop grid allocates 680 px for media, 40 px for the gap and 480 px for configuration. |
| Tested text pairings reach WCAG AA for normal-size text. | The test calculates WCAG relative luminance and asserts (lighter + .05) / (darker + .05) ≥ 4.5 for the defined foreground/background pairs. A 75% black overlay over the worst-case white pixel yields at most #404040. The tests require an actual scrim on each photo card and verify the minimum opacity of every gradient stop. Coupon copy uses an opaque surface independent of the artwork. The test scope is the explicit pairs rather than every state of every library component. |
| JSX excludes the prohibited arrow glyphs, external Link props and the gallery counter. | The source test scans every JSX file for the forbidden characters, an external prop on Merach Link, and the gallery counter's ID and copy. Fragment navigations, gallery controls and SVG icons remain available. |
| Plan 1 separates the campaign preview from the bundle offer. | WDAERO is sample artwork copy. Copying it never changes the order. The optional ?plan=1&offer=event state starts a sample countdown. The bundle discount is computed by quote and the bundle link opens the merchant email form. |

## Section spacing

Each boundary has one net distance, excluding the navigation strip. The first section owns its full start gap. Adjacent sections share the next gap equally across backgrounds. The purchase area ends without extra bottom padding. Overview and the following comparison use Large. Box contents, the separate full comparison, specifications and reviews use Medium. Plan 1 includes its comparison in the overview.

| Section spacing | Up to 767 px | 768–1679 px | 1680 px and up |
| --- | ---: | ---: | ---: |
| None | 0 | 0 | 0 |
| Small | 24 | 48 | 48 |
| Medium (default) | 32 | 64 | 64 |
| Large | 64 | 72 | 96 |

## 2026-12-03 design review

The US storefront lists PRO at $2,299.99 and ELITE at $2,899.99. Both include the hip abduction seat and barbell collars shown in the Christmas campaign image. Seven paid default variants appear in the home gym and cardio groups. [MERACH P16](https://merachfit.com/products/all-in-one-angled-smith-machine-p16)

The review switch in the PRO vs. ELITE section keeps the original table. The model cards use the side-by-side product presentation from Speediance as a reference. The resistance view adapts Tonal’s numeric specification highlights. The guide adapts Force USA’s setup-based model selection. All three use P16 product data. [Speediance](https://ca.speediance.com/pages/series-compare-page) · [Tonal](https://tonal.com/products/tonal-2) · [Force USA](https://www.forceusa.com/collections/all-in-one)

The hero uses the selected model’s official product shot. The campaign photo, detail gallery and walkthrough video also come from the official P16 page. The optional 3D tab loads the existing P16 photo-reference draft v001, derived from photos and unsuitable for dimension checks. Device AR requires compatible hardware and browser support.

## Full product comparison

The two display buttons in “Ready to Lift?” switch only this section. It opens in the light collection-style layout. The dark layout and the light layout use the same specifications and model-selection action. The light layout adds model photos and a feature matrix. A cross denotes a confirmed absence, such as built-in weight stacks on PRO. Both gift cells use the purchase section’s gift list.

## Reproduce

Run `npm run build && node --test tests/*.mjs` with Node 22.18 or newer. The tests use Node built-ins and native type stripping for the TypeScript domain modules.

`tests/browser-benchmark.js` runs the same 390 × 844 production-browser probes against the original and updated builds. Serve them at the two paths at the top of the script. The React counter uses the production Fiber performed-work flag and skips reused child subtrees. It is a renderer-specific work proxy. Scroll timing measures JavaScript callback time, including synchronous geometry reads. It excludes browser-internal observer and layout work. Individual timings vary.

Run `node --test tests/purchase.browser.js` against the running preview at `http://127.0.0.1:5188/` with Playwright and Chromium available. Set `PDP_URL` to test another local preview, `PLAYWRIGHT_MODULE` to an existing Playwright ESM entry point, or `CHROMIUM_PATH` to the browser executable. Optional `PDP_SCREENSHOTS=/tmp/merach-p0a-pdp` saves visual checks outside the repository.

Browser checks cover the two plans at 375, 390, 1440 and 1920 px, plus a 1280 × 720 gallery check. They exercise real keyboard and touch events, both W60 Plus photo sequences, price and tier changes, visible action pairs and sticky geometry. Clipboard success and denial, image failure, enlarged text and the additional bottom inset are simulated. Checkout remains a local preview.
