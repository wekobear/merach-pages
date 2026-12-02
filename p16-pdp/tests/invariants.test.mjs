import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import test from 'node:test';
import { ADDONS, ADDON_CATALOG, GIFTS, GALLERY, INLINE_ACCESSORIES, LOGO, VARIANTS } from '../src/data.ts';
import { cartQuantity, quote, stickyVisible } from '../src/pricing.ts';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const cents = (usd) => Math.round(usd * 100);
const tsx = readdirSync(new URL('../src/', import.meta.url)).filter((name) => name.endsWith('.tsx'));
const cssFiles = () => readdirSync(new URL('../dist/assets/', import.meta.url)).filter((name) => name.endsWith('.css'));

for (const [name, catalog] of [
  ['Plan 1', ADDON_CATALOG],
  ['Plan 2', INLINE_ACCESSORIES],
]) {
  test(`${name} satisfies pricing algebra for every variant, gift, and accessory subset`, () => {
    assert.equal(new Set(catalog.map(({ id }) => id)).size, catalog.length);
    assert.equal(new Set(GIFTS.map(({ id }) => id)).size, GIFTS.length);
    for (const [variant, { price: base }] of Object.entries(VARIANTS)) {
      for (const { id } of GIFTS) {
        for (let mask = 0; mask < 2 ** catalog.length; mask++) {
          const selection = catalog.filter((_, index) => mask & (1 << index));
          const result = quote(variant, id, selection);
          const sum = selection.reduce((total, item) => total + cents(item.price), 0);
          assert.equal(result.gift.id, id);
          assert.equal(cents(result.accessories), sum);
          assert.equal(cents(result.price), cents(base) + sum);
          assert.equal(cents(result.earlyBird), cents(result.price) - 15000);
          assert.equal(result.monthly, result.price / 4);
          assert.ok(result.earlyBird >= 0 && result.accessories >= 0);
          assert.deepEqual(quote(variant, id, [...selection].reverse()), result);
          catalog.forEach((item, index) => {
            if (!(mask & (1 << index))) {
              const added = quote(variant, id, [...selection, item]);
              assert.ok(added.price >= result.price);
              assert.equal(cents(added.price) - cents(result.price), cents(item.price));
            }
          });
        }
      }
    }
  });
}

test('Plan 1 cart counts active add-ons once and reverses a removal', () => {
  const ids = ADDON_CATALOG.map(({ id }) => id);
  for (let mask = 0; mask < 2 ** ids.length; mask++) {
    const addOns = Object.fromEntries(ids.map((id, index) => [id, Boolean(mask & (1 << index))]));
    for (const machineCount of [0, 1, 18]) {
      const expected = machineCount + ids.filter((id) => addOns[id]).length;
      assert.equal(cartQuantity(machineCount, addOns), expected);
      for (const id of ids) {
        assert.equal(cartQuantity(machineCount, { ...addOns, [id]: !addOns[id] }), expected + (addOns[id] ? -1 : 1));
      }
    }
  }
});

test('cross-category listings share one cart key and one price', () => {
  const groups = Object.values(ADDONS).flatMap(({ items }) => items);
  for (const item of groups) {
    for (const alias of groups.filter(({ img }) => img === item.img)) {
      assert.equal(alias.id, item.id);
      assert.equal(alias.price, item.price);
      assert.equal(cartQuantity(0, { [item.id]: true, [alias.id]: true }), 1);
    }
  }
  assert.equal(ADDON_CATALOG.length, new Set(groups.map(({ id }) => id)).size);
});

test('all JSX excludes arrow characters, external Link, and gallery counters', () => {
  for (const file of tsx) {
    const source = read(`../src/${file}`);
    assert.doesNotMatch(source, /[→↓←↑‹›↗]|<Link\b[^>]*\bexternal\b|imgCounter|\b01\s*\/\s*04\b/u, file);
  }
  assert.equal(GALLERY.length, 5);
});

test('Tailwind scans the design system and emits declarations for relied-on utilities', () => {
  const source = read('../src/pdp.css');
  assert.match(source, /@import ["']\.\.\/\.\.\/design-system\/src\/index\.css["']/);
  assert.match(source, /@source ["']\.\.\/\.\.\/design-system\/src\/components\/merach-ui["']/);
  const built = cssFiles().map((name) => read(`../dist/assets/${name}`)).join('\n');
  for (const rule of [/\.bg-white\{[^}]*background-color:/, /\.px-5\{[^}]*padding-inline:/,
    /\.sr-only\{[^}]*position:absolute/, /\.shrink-0\{[^}]*flex-shrink:0/,
    /\.merach-card-hover-shadow:hover\{[^}]*box-shadow:/, /box-shadow:[^}]*--tw-shadow/]) {
    assert.match(built, rule);
  }
});

test('sticky surfaces and CTAs use opaque white and nonshrinking styles', () => {
  for (const [name, plan, end] of [['PlanOne', 'plan1', '</div>}'], ['PlanTwoMammotion', 'plan2', '<Dialog']]) {
    const source = read(`../src/${name}.tsx`);
    const start = source.indexOf(`data-sticky-bar="${plan}"`);
    assert.ok(start > 0);
    const tail = source.slice(start);
    const sticky = tail.slice(0, tail.indexOf(end));
    assert.match(sticky, /\bbg-white(?=\s|")/);
    assert.doesNotMatch(sticky, /bg-transparent|bg-white\//);
    const ctas = [...sticky.matchAll(/<Button\b[\s\S]*?<\/Button>/g)];
    assert.equal(ctas.length, plan === 'plan1' ? 1 : 2);
    for (const [cta] of ctas) assert.match(cta, /className="[^"]*\bshrink-0\b/);
  }
});

test('Pages resolves built assets and the logo at arbitrary nested prefixes', () => {
  assert.equal(LOGO, './assets/merach-logo-dark.svg');
  assert.match(read('../vite.config.ts'), /base:\s*['"]\.\/['"]/);
  const assets = [...read('../dist/index.html').matchAll(/(?:src|href)="([^"]+\/assets\/[^"]+)"/g)].map((match) => match[1]);
  assert.ok(assets.some((asset) => asset.endsWith('.js')));
  assert.ok(assets.some((asset) => asset.endsWith('.css')));
  for (const prefix of ['/repo/', '/org/repo/', '/%E6%B5%8B%E8%AF%95/app/']) {
    for (const asset of [...assets, LOGO]) {
      const resolved = new URL(asset, `https://example.test${prefix}`);
      assert.ok(resolved.pathname.startsWith(`${prefix}assets/`), asset);
      assert.ok(existsSync(new URL(`../dist/${asset}`, import.meta.url)), asset);
    }
  }
});

test('Plan 1 visibility is true exactly when the CTA bottom lies above the viewport', () => {
  for (const top of [-100, 0, 12.25, 500]) {
    for (let offset = -2000; offset <= 2000; offset += 0.25) {
      assert.equal(stickyVisible(top + offset, top), offset < 0);
    }
  }
  const source = read('../src/purchase.ts');
  assert.match(source, /new IntersectionObserver/);
  assert.doesNotMatch(source, /getBoundingClientRect\(|addEventListener\(\s*['"]scroll/);
});

test('PDP text pairs meet AA, including the brightest permitted photo overlay', () => {
  const luminance = (hex) => [0, 2, 4].map((start) => {
    const s = parseInt(hex.slice(start, start + 2), 16) / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  }).reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index], 0);
  for (const [fg, bg] of [
    ['0077A8', 'FFFFFF'], ['0077A8', 'F6F6F6'], ['5F646A', 'FFFFFF'],
    ['5F646A', 'F6F6F6'], ['5F646A', 'F9F8F5'], ['066A50', 'FFFFFF'],
    ['B93812', 'FFFFFF'], ['B93812', 'F8EBE7'], ['D32F2F', 'FFFFFF'], ['D32F2F', 'F6F6F6'],
    ['18181B', 'F6F6F6'], ['14C3FF', '404040'], ['E2E2E2', '404040'], ['D4D4D8', '111111'],
  ]) {
    const values = [luminance(fg), luminance(bg)].sort((a, b) => b - a);
    assert.ok((values[0] + 0.05) / (values[1] + 0.05) >= 4.5, `#${fg} on #${bg}`);
  }
  const planTwo = read('../src/PlanTwoMammotion.tsx');
  for (const [, gradient] of planTwo.matchAll(/bg-gradient-to-t ([^"]+)/g)) {
    assert.match(gradient, /from-black\/85 via-black\/75 to-black\/75/);
  }
});
