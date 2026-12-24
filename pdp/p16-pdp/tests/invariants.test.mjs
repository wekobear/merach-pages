import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import test from 'node:test';
import { accessoryOption, ADDONS, ADDON_CATALOG, GIFTS, GALLERY, PRODUCT_GALLERY, DETAIL_GALLERY, LOGO, VARIANTS } from '../src/data.ts';
import { bundleOffer, cartQuantity, quote } from '../src/pricing.ts';
import { addonGallery, artwork } from '../src/addonGallery.ts';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const cents = (usd) => Math.round(usd * 100);
const tsx = readdirSync(new URL('../src/', import.meta.url)).filter((name) => name.endsWith('.tsx'));
const cssFiles = () => readdirSync(new URL('../dist/assets/', import.meta.url)).filter((name) => name.endsWith('.css'));

test('both plans quote each variant and every accessory subset at the published bundle tier', () => {
  assert.equal(ADDON_CATALOG.length, 7);
  assert.equal(new Set(ADDON_CATALOG.map(({ id }) => id)).size, 7);
  assert.deepEqual(GIFTS.map(({ id }) => id), ['seat', 'collars']);
  for (const [variant, { price: base }] of Object.entries(VARIANTS)) {
    for (let mask = 0; mask < 2 ** ADDON_CATALOG.length; mask++) {
      const selected = ADDON_CATALOG.filter((_, i) => mask & (1 << i));
      const accessories = selected.reduce((total, item) => total + cents(item.price), 0);
      const total = cents(base) + accessories;
      const discount = total >= 350000 ? 200 : total >= 250000 ? 150 : 100;
      const result = quote(variant, selected);
      assert.equal(cents(result.accessories), accessories);
      assert.equal(cents(result.price), total);
      assert.equal(result.discount, discount);
      assert.equal(cents(result.discountedPrice), total - cents(discount));
      assert.equal(result.monthly, result.price / 4);
      assert.deepEqual(quote(variant, [...selected].reverse()), result);
    }
  }
});

test('changing accessory SKU and quantity updates the subtotal and its bundle tier', () => {
  const plates = ADDONS.weights.items[0];
  const blackPair = accessoryOption(plates, '50803502874799');
  assert.equal(blackPair.price, 59.99);
  assert.notEqual(blackPair.img, plates.img);
  const result = quote('pro', [{ ...blackPair, quantity: 4 }]);
  assert.equal(result.accessories, 239.96);
  assert.equal(result.price, 2539.95);
  assert.equal(result.discount, 150);
  assert.equal(quote('pro', [{ ...blackPair, quantity: 3 }]).discount, 100);
  assert.equal(quote('pro', [{ ...accessoryOption(plates), quantity: 2 }]).discount, 200);
});

test('bundle thresholds apply starting at the listed subtotal', () => {
  for (const [subtotal, threshold, discount] of [
    [1499.99, 0, 0], [1500, 1500, 100],
    [2499.99, 1500, 100], [2500, 2500, 150],
    [3499.99, 2500, 150], [3500, 3500, 200],
  ]) assert.deepEqual(bundleOffer(subtotal), { threshold, discount });
});

test('published product imagery and the 3D preview resolve from the built Pages subpath', () => {
  assert.equal(PRODUCT_GALLERY.length, 4);
  assert.equal(DETAIL_GALLERY.length, 20);
  for (const file of [...new Set(PRODUCT_GALLERY.flatMap(({ src, thumb }) => [src, thumb])),'./assets/p16-preview.glb']) {
    if (file.startsWith('./')) assert.ok(existsSync(new URL('../dist/' + file, import.meta.url)), file);
    else assert.equal(new URL(file).hostname, 'merachfit.com');
  }
});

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
  assert.equal(GALLERY.length, PRODUCT_GALLERY.length + DETAIL_GALLERY.length);
});

test('Tailwind scans the design system and emits declarations for relied-on utilities', () => {
  const source = read('../src/pdp.css');
  assert.match(source, /@import ["']\.\.\/\.\.\/\.\.\/design-system\/src\/index\.css["']/);
  assert.match(source, /@source ["']\.\.\/\.\.\/\.\.\/design-system\/src\/components\/merach-ui["']/);
  const built = cssFiles().map((name) => read(`../dist/assets/${name}`)).join('\n');
  for (const rule of [/\.bg-white\{[^}]*background-color:/, /\.px-5\{[^}]*padding-inline:/,
    /\.sr-only\{[^}]*position:absolute/, /\.shrink-0\{[^}]*flex-shrink:0/,
    /\.merach-card-hover-shadow:hover\{[^}]*box-shadow:/, /box-shadow:[^}]*--tw-shadow/]) {
    assert.match(built, rule);
  }
});

test('both plans expose two nonshrinking actions on their opaque purchase bar', () => {
  const one = read('../src/PlanOne.tsx');
  const css = read('../src/plan-one.css');
  const two = read('../src/PlanTwoMammotion.tsx');
  const sticky = two.slice(two.indexOf('data-sticky-bar="plan2"'), two.indexOf('<Dialog'));
  assert.match(sticky, /\bbg-white(?=\s|")/);
  assert.doesNotMatch(sticky, /bg-transparent|bg-white\//);
  assert.match(one, /data-sticky-bar="plan1"[\s\S]*?\{actions\}/);
  assert.match(one, /ref=\{atcRef\}>\{actions\}/);
  assert.match(css, /--p1-panel: #f7f7f7;/);
  assert.match(css, /\.p1-sticky \{[^}]*background: var\(--p1-panel\)/);
  for (const source of [one.slice(one.indexOf('const actions ='), one.indexOf('return <div className="p16-one"')), sticky]) {
    const buttons = [...source.matchAll(/<Button\b[\s\S]*?<\/Button>/g)];
    assert.equal(buttons.length, 2);
    assert.match(buttons[0][0], /Add to cart/i);
    assert.match(buttons[1][0], /Buy now/i);
    for (const [button] of buttons) assert.match(button, /className="[^"]*\bshrink-0\b/);
  }
});

test('Plan 1 artwork is local and ships intact under the Pages base path', () => {
  const sources = readdirSync(new URL('../src/', import.meta.url))
    .filter(name => /^(PlanOne.*\.tsx|plan-one.*\.css|addonGallery\.ts)$/.test(name))
    .map(name => read('../src/' + name)).join('\n');
  assert.doesNotMatch(sources, /figma\.com\/api\/mcp/);
  const files = new Set(sources.match(/[a-f0-9]{16}\.(?:png|svg)/g));
  const dir = new URL('../dist/assets/plan-one/', import.meta.url);
  assert.ok(files.size > 0);
  for (const file of files) assert.ok(statSync(new URL(file, dir)).size > 0, file);
  const styles = cssFiles().map(name => read('../dist/assets/' + name)).join('\n');
  assert.doesNotMatch(styles, /url\(["']?\/assets\/plan-one/);
});

test('Plan 1 overview starts with the current SKU and includes distinct local photos for each option', () => {
  for (const item of ADDON_CATALOG) {
    assert.ok(artwork[item.id]?.photo, item.name);
    for (const sku of [item, ...item.alternatives ?? []]) {
      const slides = addonGallery(item, sku);
      assert.equal(slides[0].src, `./assets/plan-one/addons/${sku.id}.webp`);
      assert.ok(slides.length > 1);
      assert.equal(new Set(slides.map(slide => slide.src)).size, slides.length);
      for (const { src, alt } of slides) {
        assert.ok(alt);
        assert.ok(statSync(new URL('../dist/' + src, import.meta.url)).size > 0, src);
      }
    }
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

test('Plan 1 observes inline actions and counts configured products once per line', () => {
  assert.equal(cartQuantity(1, { bench: { quantity: 2 }, plates: { quantity: 4 }, floor: undefined }), 3);
  const source = read('../src/purchase.ts');
  assert.match(source, /new IntersectionObserver/);
  assert.match(source, /setShowSticky\(!entry.isIntersecting\)/);
  assert.match(source, /observer\.disconnect\(\)/);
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
