import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import test from 'node:test';
import { accessoryOption, ADDONS, ADDON_CATALOG, GIFTS, GALLERY, PRODUCT_GALLERY, DETAIL_GALLERY, LOGO, VARIANTS } from '../src/data.ts';
import { bundleOffer, cartQuantity, quote } from '../src/pricing.ts';
import { accessoryGroups, addOnLabel, selectedAccessories } from '../src/accessories.ts';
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

test('an empty or cleared package has no paid add-ons and keeps the selected model price', () => {
  const lines = selectedAccessories({});
  assert.deepEqual(lines, []);
  for (const [key, model] of Object.entries(VARIANTS)) {
    assert.equal(quote(key, lines).price, model.price);
  }
});

test('the designer totals only the selected variants and quantities for either model', () => {
  const bench = ADDONS.bench.items[0];
  const plates = ADDONS.weights.items[0];
  const pad = ADDONS.cardio.items[0];
  const lines = selectedAccessories({
    [bench.id]: { skuId: bench.id, quantity: 1 },
    [plates.id]: { skuId: '50803502874799', quantity: 2 },
    [pad.id]: { skuId: '46968350277807', quantity: 1 },
  });
  assert.deepEqual(lines.map(({ sku }) => sku.id), ['50794492887215', '50803502874799', '46968350277807']);
  assert.equal(addOnLabel(lines), '4 add-ons');
  assert.equal(addOnLabel(lines.slice(0, 1)), '1 add-on');
  assert.equal(quote('pro', lines).price, 3099.95);
  assert.equal(quote('elite', lines).price, 3699.95);
});

test('every plate color and weight change preserves the other attribute and resolves to a single SKU', () => {
  const plates = ADDONS.weights.items[0];
  const variants = [plates, ...plates.alternatives];
  const weights = ['10 lb', '15 lb', '25 lb', '35 lb', '45 lb', '100 lb', '260 lb'];
  assert.equal(new Set(variants.map(sku => sku.id)).size, 14);
  for (const sku of variants) {
    const groups = accessoryGroups(plates, sku);
    assert.deepEqual(groups.map(group => group.name), ['Color', 'Weight']);
    assert.deepEqual(groups[0].choices.map(choice => choice.label), ['Multicolor', 'Black']);
    assert.deepEqual(groups[1].choices.map(choice => choice.label), weights);
    assert.ok(sku.note.startsWith(sku.attributes.Color + ' / ' + sku.attributes.Weight));
    for (const { name, choices } of groups) {
      assert.equal(choices.filter(choice => choice.id === sku.id).length, 1);
      for (const { id, label } of choices) {
        const next = accessoryOption(plates, id);
        assert.equal(next.id, id);
        assert.deepEqual(next.attributes, { ...sku.attributes, [name]: label });
      }
    }
  }
});

test('sets and walking pad colors use their own SKU labels and single-variant items omit controls', () => {
  for (const item of ADDON_CATALOG.filter(item => !item.attributes)) {
    const groups = accessoryGroups(item, item);
    if (!item.alternatives) assert.deepEqual(groups, []);
    else assert.deepEqual(groups, [{
      name: item.optionLabel,
      choices: [item, ...item.alternatives].map(({ id, note }) => ({ id, label: note })),
    }]);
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
  const shared = read('../src/PurchaseActions.tsx');
  const css = read('../src/purchase.css');
  const source = read('../src/ProductPage.tsx');
  const app = read('../src/App.tsx');
  for (const plan of ['plan1', 'plan2']) assert.ok(app.includes(`<ProductPage {...props} plan="${plan}"`));
  assert.match(source, /const actions = <PurchaseActions /);
  assert.match(source, /ref=\{atcRef\}>\{actions\}/);
  assert.match(source, /<PurchaseBar plan=\{plan\} sticky=\{sticky\}[^>]+>\s*\{actions\}\s*<\/PurchaseBar>/);
  assert.match(shared, /data-sticky-bar=\{plan\}.*'p1-sticky' : 'bg-white'/);
  assert.match(read('../src/plan-one.css'), /--p1-panel: #f7f7f7;[\s\S]*\.p1-sticky \{ background: var\(--p1-panel\)/);
  assert.match(shared, /Subtotal · Before coupon/);
  const buttons = [...shared.matchAll(/<Button\b[\s\S]*?<\/Button>/g)];
  assert.equal(buttons.length, 2);
  assert.match(buttons[0][0], /variant="outline".*>Add to cart/);
  assert.match(buttons[1][0], /variant="primary".*>Buy now/);
  for (const [button] of buttons) assert.match(button, /className="shrink-0"/);
  assert.match(css, /\.purchase-actions button:first-child \{ background: #fff; color: #1a1a1a;/);
  assert.match(css, /\.purchase-actions button:last-child \{ background: #000; color: #fff;/);
  assert.match(css, /\.purchase-actions button \{[^}]*min-height: 48px;[^}]*border-color: #1a1a1a;/);
});

test('Plan 1 artwork is local and ships intact under the Pages base path', () => {
  const sources = readdirSync(new URL('../src/', import.meta.url))
    .filter(name => /^(PlanOne.*\.tsx|ProductPage\.tsx|PackageBuilder\.tsx|plan-one.*\.css|addonGallery\.ts)$/.test(name))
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
    for (const asset of [...assets, LOGO, './assets/merach-icon.svg']) {
      const resolved = new URL(asset, `https://example.test${prefix}`);
      assert.ok(resolved.pathname.startsWith(`${prefix}assets/`), asset);
      assert.ok(existsSync(new URL(`../dist/${asset}`, import.meta.url)), asset);
    }
  }
});

test('Each plan observes complete inline actions and counts configured products once per line', () => {
  assert.equal(cartQuantity(1, { bench: { quantity: 2 }, plates: { quantity: 4 }, floor: undefined }), 3);
  const source = read('../src/purchase.ts');
  assert.match(source, /new IntersectionObserver/);
  assert.match(source, /entry\.isIntersecting && entry\.intersectionRatio === 1/);
  assert.match(source, /threshold: 1, rootMargin: `0px 0px -\$\{bottom\}px 0px`/);
  assert.match(source, /inert: fullyVisible && !barFocused/);
  assert.match(source, /new ResizeObserver/);
  const css = read('../src/purchase.css');
  assert.equal((css.match(/safe-area-inset-bottom/g) ?? []).length, 1);
  assert.match(css, /scroll-padding-bottom: var\(--purchase-height/);
  assert.match(css, /\[data-sticky-bar\]\[inert\] \{ visibility: hidden/);
  assert.match(css, /bottom: calc\(var\(--purchase-height\) \+ 12px\)/);
  assert.match(source, /observer\.disconnect\(\)/);
  assert.doesNotMatch(source, /getBoundingClientRect\(|addEventListener\(\s*['"]scroll/);
});

test('PDP text pairs meet AA, including package controls and pricing', () => {
  const luminance = (hex) => [0, 2, 4].map((start) => {
    const s = parseInt(hex.slice(start, start + 2), 16) / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  }).reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index], 0);
  for (const [fg, bg] of [
    ['0077A8', 'FFFFFF'], ['0077A8', 'F6F6F6'], ['5F646A', 'FFFFFF'],
    ['5F646A', 'F6F6F6'], ['5F646A', 'F9F8F5'], ['066A50', 'FFFFFF'],
    ['B93812', 'FFFFFF'], ['B93812', 'F8EBE7'], ['D32F2F', 'FFFFFF'], ['D32F2F', 'F6F6F6'],
    ['18181B', 'F6F6F6'], ['006B99', 'E7F8FF'], ['006B99', 'FFFFFF'], ['000000', '14C3FF'],
  ]) {
    const values = [luminance(fg), luminance(bg)].sort((a, b) => b - a);
    assert.ok((values[0] + 0.05) / (values[1] + 0.05) >= 4.5, `#${fg} on #${bg}`);
  }
});

test('production coupon, price, link and focus styles use readable foregrounds and opaque surfaces', () => {
  const css = ['purchase', 'plan-one', 'plan-one-addons'].map(file => read('../src/' + file + '.css')).join('\n');
  const rule = selector => {
    const start = css.indexOf(selector + ' {');
    assert.notEqual(start, -1, selector);
    return css.slice(start + selector.length + 2, css.indexOf('}', start)).toLowerCase();
  };
  const lum = hex => hex.slice(1).replace(/^(.)(.)(.)$/, '$1$1$2$2$3$3').match(/../g)
    .map(x => parseInt(x, 16) / 255).map(x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4)
    .reduce((n, x, i) => n + x * [.2126, .7152, .0722][i], 0);
  for (const [selector, foreground, surface] of [
    ['.p1-code', '#fff', '#00486a'], ['.p1-coupon .p1-copy', '#fff', '#0077a8'],
    ['.p1-event .p1-copy', '#0077a8', '#fff'], ['.purchase-saving', '#b93812', '#fff4f0'],
    ['.p1-tools b', '#000', 'var(--merach-primary)'],
    ['.p1-new', '#0077a8'], ['.p1-terms a', '#0077a8'], ['.p1-addon-more', '#0077a8'],
    ['.purchase-actions button:last-child', '#fff', '#000'],
    ['.purchase-actions button:first-child', '#1a1a1a', '#fff'],
  ]) {
    const declarations = rule(selector);
    assert.ok(declarations.includes('color: ' + foreground + ';'), selector);
    if (surface) assert.ok(declarations.includes('background: ' + surface + ';'), selector);
    const bg = surface === 'var(--merach-primary)' ? '#14c3ff' : surface ?? '#fff';
    const [light, dark] = [lum(foreground), lum(bg)].sort((a, b) => b - a);
    assert.ok((light + .05) / (dark + .05) >= 4.5, selector);
  }
  assert.ok(rule('.p1-coupon .p1-copy').includes('opacity: 1'));
  assert.equal((css.match(/background(?:-image)?: [^;]*url\('\/assets\/plan-one\/(?:deaedee136690bb2|100da4d0d7b43736|66d023a4c489b23c|dc59b2dbed0dd07a)\.png'\)/g) ?? []).length, 4);
  const link = read('../../../design-system/src/components/merach-ui/Link.tsx');
  assert.match(link, /hover:text-\[#006B99\]/);
  assert.doesNotMatch(link, /hover:opacity-/);
  assert.match(css, /input\[type=checkbox\]:focus-visible \+ span,[^{}]*\{\s*outline: 2px solid #006b99;/);
  assert.match(css, /@media \(forced-colors: active\)[\s\S]+outline: 2px solid Highlight/);
  for (const surface of ['#fff', '#f6f6f6', '#f7f7f7']) {
    for (const ink of ['#006b99', '#757575']) assert.ok((lum(surface) + .05) / (lum(ink) + .05) >= 3);
  }
});

test('one persistent subtotal announcement, model radios, linked panels and reduced motion', () => {
  const sources = tsx.map(file => read('../src/' + file)).join('\n');
  assert.equal((sources.match(/aria-live="polite" aria-atomic="true" data-subtotal/g) ?? []).length, 1);
  assert.equal((sources.match(/type="radio" name="p1-model"/g) ?? []).length, 1);
  assert.equal((sources.match(/content: item.key === view \? panel : null/g) ?? []).length, 1);
  assert.doesNotMatch(sources, /behavior:\s*['"]smooth|aria-label="[^"]*\p{Script=Han}/u);
  assert.match(read('../src/purchase.css'), /prefers-reduced-motion: reduce[\s\S]+scroll-behavior: auto[\s\S]+transition: none[\s\S]+animation: none/);
  assert.doesNotMatch(read('../src/pdp.css'), /font-weight: 800|0\.6s|600ms/);
});

test('both W60 Plus colors retain the exact official sequence and fallback to the default SKU', () => {
  const item = ADDON_CATALOG.find(item => item.id === '46968350310575');
  assert.ok(item);
  assert.equal(accessoryOption(item, 'unavailable'), item);
  for (const files of [
    ['46968350310575', 'walking-remote', 'walking-storage'],
    ['46968350277807', 'walking-workout', 'walking-home'],
  ]) {
    assert.deepEqual(addonGallery(item, accessoryOption(item, files[0])).map(x => x.src),
      files.map(file => './assets/plan-one/addons/' + file + '.webp'));
  }
});
