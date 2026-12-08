// Screenshot set for the collection-page prototype (desktop 1440x900, mobile 390x844 @2x).
// Needs Google Chrome. Start a local server first, then:
//   node _src/tools/shots.mjs [url]        (default url: http://127.0.0.1:8765/index.html)
// Real device emulation goes through the DevTools protocol — plain `--window-size=390` is clamped to
// Chrome's minimum window width and produces a misleading "mobile" capture.
import { launch } from './cdp.mjs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const BASE = process.argv[2] || 'http://127.0.0.1:8765/index.html';
const OUT = resolve(dirname(fileURLToPath(import.meta.url)), '../../preview');
const b = await launch(9337);
const { evalJs, sleep } = b;
const M = { width: 390, height: 844, scale: 2, mobile: true };
const D = { width: 1440, height: 900, scale: 1, mobile: false };
const pick = async (i) => { await evalJs(`document.querySelectorAll('.qz-opt')[${i}].click()`); await sleep(650); };
const widths = [];

console.log('--- desktop ---');
await b.open(BASE, D);
await b.shot(OUT, 'desktop-01-hero');
await evalJs('MC.scrollTo("lineup")'); await sleep(900);
await b.shot(OUT, 'desktop-02-lineup');
await evalJs('[...document.querySelectorAll(".ln-chip")].find(b => /Quiet/.test(b.textContent)).click()'); await sleep(150);
await evalJs('[...document.querySelectorAll(".ln-chip")].find(b => /Best price/.test(b.textContent)).click()'); await sleep(700);
await b.shot(OUT, 'desktop-03-lineup-chips');
await evalJs('MC.clearNeeds()'); await sleep(200);
await evalJs('document.querySelector(".ln-hub").scrollIntoView({ block: "center" })'); await sleep(900);
await b.shot(OUT, 'desktop-04-quiz-hub');
await b.open(BASE + '?pick=r7aura&alt=q1s', D);
await evalJs('MC.setCompare(["r7aura","q1s"]); MC.scrollTo("compare")'); await sleep(900);
await b.shot(OUT, 'desktop-05-compare-verdict');
await evalJs('window.scrollBy(0, 900)'); await sleep(700);
await b.shot(OUT, 'desktop-06-compare-pinned');
await b.open(BASE, D);
await evalJs('MC.scrollTo("compare")'); await sleep(900);
await b.shot(OUT, 'desktop-07-compare-4col');
for (const id of ['types', 'included', 'faq', 'explore']) { await evalJs(`MC.scrollTo("${id}")`); await sleep(800); await b.shot(OUT, 'desktop-08-' + id); }
await b.open(BASE + '?quiz=1', D);
await b.shot(OUT, 'desktop-09-quiz-step1');
await pick(2); await pick(1); await pick(0);
await b.shot(OUT, 'desktop-10-quiz-result');       // HIIT + apartment + under $300 -> in-budget pick, over-budget alternative
await b.open(BASE + '?annos=1', D);
await evalJs('MC.scrollTo("lineup")'); await sleep(900);
await b.shot(OUT, 'desktop-12-annotations');
await b.open(BASE + '?models=12', D);
await evalJs('document.querySelector("[data-more-btn]").click(); MC.scrollTo("lineup")'); await sleep(900);
await b.shot(OUT, 'desktop-15-lineup-12');
await b.open(BASE, D);
await b.shot(OUT, 'desktop-00-overview', { full: true });

console.log('--- mobile ---');
await b.open(BASE, M);
widths.push(await evalJs('document.documentElement.scrollWidth + "/" + innerWidth'));
await b.shot(OUT, 'mobile-01-hero');
await evalJs('window.scrollTo(0, 880)'); await sleep(800);
await b.shot(OUT, 'mobile-02-lineup');
await evalJs('MC.scrollTo("compare")'); await sleep(900);
await b.shot(OUT, 'mobile-03-compare-top');
await evalJs('window.scrollBy(0, 700)'); await sleep(600);
await evalJs('document.querySelector(".cp-scroll").scrollLeft = 168'); await sleep(500);
await b.shot(OUT, 'mobile-04-compare-pinned');
for (const id of ['types', 'faq', 'explore']) { await evalJs(`MC.scrollTo("${id}")`); await sleep(800); await b.shot(OUT, 'mobile-08-' + id); }
await b.open(BASE + '?quiz=1', M);
await evalJs('document.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }))'); await sleep(500);
await b.shot(OUT, 'mobile-09-quiz');
await pick(1); await pick(1); await pick(0);
await b.shot(OUT, 'mobile-10-quiz-result');       // water feel + apartment + under $300 -> over-budget pick, stated honestly
await evalJs('document.querySelector("[data-act=see]").click()'); await sleep(1400);
widths.push(await evalJs('document.documentElement.scrollWidth + "/" + innerWidth'));
await b.shot(OUT, 'mobile-11-after-quiz');
await b.open(BASE + '?models=12', M);
await evalJs('MC.scrollTo("lineup")'); await sleep(900);
widths.push(await evalJs('document.documentElement.scrollWidth + "/" + innerWidth'));
await b.shot(OUT, 'mobile-12-lineup-12');
await b.open(BASE, M);
await b.shot(OUT, 'mobile-00-overview', { full: true });

console.log('horizontal overflow (scrollWidth/innerWidth):', widths.join('  '));
console.log('page errors:', JSON.stringify(b.errors));
b.close();
