// Run with Playwright installed, against the PDP preview. See INVARIANTS.md.
import assert from 'node:assert/strict';
import { test, before, after } from 'node:test';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.PDP_URL || 'http://127.0.0.1:5188/';
const output = process.env.PDP_SCREENSHOTS;
let browser;
before(async () => {
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--enable-unsafe-swiftshader'] });
  if (output) await mkdir(output, { recursive: true });
});
after(() => browser.close());

async function open(t, plan, width, event = false) {
  const mobile = width < 768;
  const height = ({ 375: 812, 390: 844, 1280: 720, 1440: 900, 1920: 1080 })[width];
  const page = await browser.newPage({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile });
  const issues = [];
  page.setDefaultTimeout(5500);
  page.on('pageerror', e => issues.push(e.message));
  page.on('console', msg => { if (msg.type() === 'error') issues.push([msg.text(), msg.location().url]); });
  page.on('response', res => { if (res.status() >= 400) issues.push([res.status(), res.url()]); });
  t.after(async () => {
    await page.close();
    assert.deepEqual(issues, [], 'page, console or resource errors');
  });
  await page.goto(base + '?plan=' + plan + (event ? '&offer=event' : ''), { waitUntil: 'domcontentloaded' });
  await page.locator('[data-sticky-bar]').waitFor();
  await page.evaluate(() => document.fonts.ready);
  await settle(page);
  return page;
}

async function settle(page) {
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(resolve)))));
}
async function center(locator) {
  await locator.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await settle(locator.page());
}
async function focused(locator) {
  assert.ok(await locator.evaluate(el => el === document.activeElement), String(locator));
}
async function screenshot(page, name) {
  if (output) await page.screenshot({ path: join(output, name + '.png') });
}

async function targets(page) {
  const errors = await page.evaluate(() => {
    const failures = [];
    const scope = document.querySelector('dialog[open]') ?? document.querySelector('[data-pdp]:not([style*="display: none"])');
    for (const e of scope.querySelectorAll('button, input:not([type=checkbox]), select, summary, label:has(input[type=checkbox]), [role=button], a[href]')) {
      const r = e.getBoundingClientRect();
      if (e.matches('a') && matchMedia('(pointer: fine) and (min-width: 960px)').matches) continue;
      if (!r.width || !r.height || !e.checkVisibility() || e.closest('[inert]')) continue;
      if (r.width < 44 || r.height < 44) failures.push([e.ariaLabel || e.textContent.slice(0, 35), r.width, r.height]);
    }
    for (const e of scope.querySelectorAll('[aria-label], [aria-roledescription]')) {
      if (/\p{Script=Han}/u.test(e.ariaLabel + e.ariaRoleDescription)) failures.push(e.outerHTML.slice(0, 140));
    }
    if (document.documentElement.scrollWidth > innerWidth) failures.push('horizontal overflow');
    return failures;
  });
  assert.deepEqual(errors, []);
}

function ratio(foreground, background) {
  const luminance = rgb => rgb.match(/\d+/g).slice(0, 3).map(n => n / 255)
    .map(n => n <= .04045 ? n / 12.92 : ((n + .055) / 1.055) ** 2.4)
    .reduce((sum, v, i) => sum + v * [.2126, .7152, .0722][i], 0);
  const [light, dark] = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (light + .05) / (dark + .05);
}
async function readable(locator, background) {
  const [fg, bg, opacity] = await locator.evaluate(el => {
    const s = getComputedStyle(el);
    return [s.color, s.backgroundColor, s.opacity];
  });
  assert.equal(opacity, '1', String(locator));
  assert.ok(background || !bg.startsWith('rgba'), 'requires opaque surface ' + locator);
  assert.ok(ratio(fg, background ?? bg) >= 4.5, String(locator) + fg + bg);
  return [fg, bg];
}

async function spacing(page, width, plan) {
  const distances = await page.evaluate(() => {
    const sections = Array.from(document.querySelectorAll('.pdp-sections > section'));
    const first = document.querySelector('[data-section-nav], #buy');
    return sections.map((section, i) => {
      const prev = sections[i - 1];
      const content = Array.from(section.children).filter(el => !el.ariaHidden);
      const prior = prev?.lastElementChild ?? first;
      return [section.id, Math.round(content[0].getBoundingClientRect().top - prior.getBoundingClientRect().bottom)];
    });
  });
  const large = width >= 1680 ? 96 : width >= 768 ? 72 : 64;
  const medium = width >= 768 ? 64 : 32;
  assert.deepEqual(distances.map(([, gap]) => gap), plan === 1 ?
    [large, medium, medium, medium] : [large, large, medium, medium, medium, medium], JSON.stringify(distances));
}

async function checkButtons(page, group) {
  const buy = group.getByRole('button', { name: 'Buy now' });
  const add = group.getByRole('button', { name: 'Add to cart' });
  assert.deepEqual(await readable(buy), ['rgb(255, 255, 255)', 'rgb(0, 0, 0)']);
  assert.deepEqual(await readable(add), ['rgb(26, 26, 26)', 'rgb(255, 255, 255)']);
  assert.equal(await add.evaluate(el => getComputedStyle(el).borderTopColor), 'rgb(26, 26, 26)');
  await add.focus();
  await page.keyboard.press('Tab');
  await focused(buy);
  assert.equal(await buy.evaluate(el => getComputedStyle(el).outlineWidth), '3px');
  await readable(buy);
  await buy.hover();
  await page.waitForTimeout(225);
  await readable(buy);
  await page.mouse.down();
  await page.waitForTimeout(225);
  await readable(buy);
  await page.mouse.move(1, 1);
  await page.mouse.up();
  await page.waitForTimeout(225);
}

async function sticky(page, plan) {
  const bar = page.locator('[data-sticky-bar]');
  const inline = page.locator('main .purchase-actions');
  const barHeight = (await bar.boundingBox()).height;
  assert.match(await bar.innerText(), /P16 PRO[\s\S]*Before coupon[\s\S]*\$2,299\.99/);
  assert.deepEqual(await page.evaluate(() => [getComputedStyle(document.documentElement).scrollPaddingBottom,
    getComputedStyle(document.querySelector('[data-pdp]')).paddingBottom]), [barHeight+'px', barHeight+'px']);
  await checkButtons(page, bar);
  await center(inline);
  await focused(bar.locator('button').last());
  assert.ok(await bar.isVisible());
  await page.locator('main .purchase-actions button').first().focus();
  await page.waitForFunction(() => document.querySelector('[data-sticky-bar]').inert);
  assert.equal(await bar.isVisible(), false);
  await checkButtons(page, inline);
  // Partial intersections at either edge must keep the bar actionable.
  for (const edge of ['top', 'bottom', 'center']) {
    await inline.evaluate((el, edge) => {
      const r = el.getBoundingClientRect();
      const top = document.querySelector('[data-sticky-header]')?.offsetHeight ?? 0;
      const bottom = innerHeight - document.querySelector('[data-sticky-bar]').offsetHeight;
      const target = edge === 'top' ? top - 1 : edge === 'bottom' ? bottom - r.height + 1 : innerHeight / 2;
      window.scrollBy({ top: r.top - target, behavior: 'instant' });
    }, edge);
    await settle(page);
    assert.equal(await bar.isVisible(), edge !== 'center', edge);
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await settle(page);
  const extra = await page.addStyleTag({ content: '[data-sticky-bar] { padding-bottom: 34px !important }' });
  await settle(page);
  assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).scrollPaddingBottom), barHeight + 34 + 'px');
  await bar.locator('button').first().click();
  const toast = page.locator('.purchase-toast');
  await toast.waitFor();
  await page.waitForTimeout(220);
  const r = await toast.boundingBox();
  assert.ok(r.y + r.height <= (await bar.boundingBox()).y - 11);
  await targets(page);
  await toast.getByRole('button', { name: 'Dismiss notification' }).click();
  await focused(bar.locator('button').first());
  await extra.evaluate(el => el.remove());
  const cart = page.getByRole('button', { name: 'Cart (1)' });
  assert.ok(await cart.isVisible());
  if (plan === 1 && page.viewportSize().width < 768) await readable(cart.locator('b'));
}

async function gallery(page, plan) {
  const tabs = page.getByRole('tab');
  const panels = page.locator('[role=tabpanel]');
  assert.equal(await tabs.count(), 4);
  for (let i = 0; i < 4; i++) {
    const id = await tabs.nth(i).getAttribute('aria-controls');
    assert.ok(id);
    assert.equal(id, await panels.nth(i).getAttribute('id'));
    assert.equal(await panels.nth(i).getAttribute('aria-labelledby'), await tabs.nth(i).getAttribute('id'));
  }
  const zoom = page.locator(plan === 1 ? '.p16-gallery-zoom' : 'figure [role=button]');
  await center(zoom);
  await zoom.focus();
  await page.keyboard.press('Enter');
  await page.locator('dialog[open]').waitFor();
  await targets(page);
  await page.keyboard.press('Escape');
  await focused(zoom);
  await tabs.first().focus();
  await page.keyboard.press('ArrowRight');
  await focused(tabs.nth(1));
  assert.ok(await panels.nth(1).isVisible());
  await targets(page);
  if (plan === 1) {
    await page.getByRole('button', { name: 'Next detail photo' }).click();
    await page.getByRole('button', { name: 'Previous detail photo' }).click();
  }
  await tabs.nth(1).press('Home');
  await focused(tabs.first());
  const radios = page.getByRole('radio');
  assert.equal(await radios.count(), 2);
  await center(radios.first());
  const initial = await radios.first().boundingBox();
  await radios.first().focus();
  await page.keyboard.press('ArrowRight');
  await focused(radios.last());
  assert.ok(await radios.last().isChecked());
  assert.equal((await radios.first().boundingBox()).height, initial.height);
  assert.match(await page.locator('figure img').first().getAttribute('alt'), /ELITE/);
  await settle(page);
  assert.match(await page.locator('[data-subtotal]').innerText(), /P16 ELITE.*2,899\.99/);
  await radios.last().press('ArrowLeft');
  await focused(radios.first());
}

async function swipe(page) {
  const cdp = await page.context().newCDPSession(page);
  const r = await page.locator('.p1-addon-track').boundingBox();
  for (const [type, x] of [['touchStart', .8], ['touchMove', .5], ['touchMove', .2], ['touchEnd', 0]]) {
    await cdp.send('Input.dispatchTouchEvent', { type, touchPoints: x ? [{ x: r.x + r.width*x, y: r.y + r.height/2 }] : [] });
  }
  await cdp.detach();
}

async function accessories(page, plan, width) {
  const one = plan === 1;
  const mobile = width < 768;
  const total = page.locator('[data-subtotal]');
  const check = page.getByRole('checkbox', { name: /W60 Plus/ });
  const group = one ? page.locator('[data-group=cardio] .p1-addon-toggle') : page.locator('[aria-controls="package-cardio"]');
  await center(group);
  await group.click();
  await page.waitForTimeout(650);
  const row = page.locator('[data-product=walking]');
  const detail = one ? row.locator(mobile ? '.p1-addon-more' : '.p1-addon-photo') :
    page.getByRole('button', { name: 'MERACH UltraWalk W60 Plus' });
  const sku = page.getByRole('combobox', { name: /Color for .*W60 Plus/ });
  const select = async () => {
    await center(check.locator('..'));
    await check.focus();
    await page.keyboard.press('Space');
    await focused(check);
    await settle(page);
  };
  async function preview(gray) {
    const before = await total.innerText();
    await center(detail);
    await detail.click();
    await page.getByRole('dialog').waitFor();
    await page.waitForTimeout(210);
    await targets(page);
    if (one) {
      const modal = page.locator('.p1-addon-dialog');
      assert.equal(await modal.locator('.p1-addon-dialog-header').innerText(), 'Overview');
      assert.equal(await modal.getByRole('button').count(), 3);
      assert.match(await modal.innerText(), /magnetic remote.*12 incline levels/);
      const bounds = await modal.boundingBox();
      if (!mobile) assert.deepEqual([bounds.width, Math.round(bounds.height)], [560, 695]);
      const images = modal.locator('.p1-addon-slide img');
      const names = gray ? ['46968350277807', 'walking-workout', 'walking-home'] : ['46968350310575', 'walking-remote', 'walking-storage'];
      assert.deepEqual(await images.evaluateAll(imgs => imgs.map(el => el.src.split('/').pop())), names.map(name => name+'.webp'));
      await images.evaluateAll(imgs => Promise.all(imgs.map(el => el.decode())));
      await screenshot(page, 'W60-'+width+'-'+names[0]);
      const active = modal.locator('[role=group][aria-hidden=false] img');
      const next = modal.getByRole('button', { name: 'Next photo' });
      const prev = modal.getByRole('button', { name: 'Previous photo' });
      if (mobile) await swipe(page);
      else await next.click();
      await settle(page);
      assert.ok((await active.getAttribute('src')).includes(names[1]));
      await next.click();
      await focused(next);
      assert.equal(await next.getAttribute('aria-disabled'), 'true');
      await page.keyboard.press('ArrowLeft');
      await prev.click();
      await focused(prev);
      assert.equal(await prev.getAttribute('aria-disabled'), 'true');
      if (gray) await modal.getByRole('button', { name: 'Close' }).click();
      else await page.keyboard.press('Escape');
    } else await page.keyboard.press('Escape');
    await focused(detail);
    assert.equal(await total.innerText(), before);
  }
  await preview(false);
  if (one) {
    await sku.selectOption('46968350277807');
    assert.match(await total.innerText(), /2,299\.99/);
    await preview(true);
  }
  await select();
  await targets(page);
  assert.match(await total.innerText(), /2,649\.98/);
  await sku.selectOption('46968350277807');
  if (one) assert.equal(await sku.inputValue(), '46968350277807');
  const input = page.getByRole('spinbutton', { name: /W60 Plus/ });
  await center(input);
  assert.ok((await input.boundingBox()).width >= 44);
  const stepper = input.locator('../..');
  assert.equal((await stepper.boundingBox()).height, 46);
  assert.ok((await stepper.boundingBox()).width >= 128);
  await input.fill('4');
  await input.press('Enter');
  await focused(input);
  await settle(page);
  assert.match(await total.innerText(), /3,699\.95/);
  assert.match(await page.locator('main .purchase-saving').first().innerText(), /\$100/);
  assert.match(await page.locator('main .purchase-saving').last().innerText(), /\$200/);
  assert.match(await page.locator('main').innerText(), /25% down on machine · \$575\.00/);
  await stepper.locator('button').first().click();
  assert.equal(await input.inputValue(), '3');
  await stepper.locator('button').last().click();
  assert.equal(await input.inputValue(), '4');
  await input.fill('2');
  await input.press('Enter');
  await stepper.locator('button').first().press('Enter');
  await focused(input);
  assert.equal(await input.inputValue(), '1');
  await select();
  assert.match(await total.innerText(), /2,299\.99/);
}

async function anchors(page, plan) {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior), 'auto');
  const ids = plan === 1 ? ['offer', 'overview', 'box', 'specs'] : ['p2-overview','p2-compare','p2-box','p2-specs','p2-reviews'];
  for (const id of ids) {
    await page.locator('#'+id).evaluate(el => el.scrollIntoView());
    await settle(page);
    const state = await page.evaluate(id => {
      const h = (document.querySelector('[data-sticky-header]')?.offsetHeight ?? 0) + (document.querySelector('[data-section-nav]')?.offsetHeight ?? 0);
      const section = document.getElementById(id);
      return [getComputedStyle(section).scrollMarginTop, h+'px', section.getBoundingClientRect().top >= h - 1,
        document.querySelector('nav a[href="#'+id+'"][aria-current=location]') !== null];
    }, id);
    assert.deepEqual(state, [state[1], state[1], true, true], id + JSON.stringify(state));
  }
  if (plan === 2) {
    const image = page.locator('.p16-bento-bg').first();
    await image.locator('..').hover();
    assert.deepEqual(await image.evaluate(el => [getComputedStyle(el).transform, getComputedStyle(el).transitionDuration]), ['none', '0s']);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await settle(page);
  if (plan === 1 && page.viewportSize().width < 768) {
    const menu = page.locator('.p1-menu');
    await menu.click();
    await targets(page);
    await page.locator('#p1-nav a').first().press('Escape');
    await focused(menu);
  }
}

for (const width of [390,375,1440,1920]) for (const plan of [1,2]) {
  test(`Plan ${plan} at ${width}: layout, controls, price, focus, dialogs, anchors and motion`, async t => {
    const page = await open(t, plan, width);
    await screenshot(page, 'plan-'+plan+'-'+width);
    if (width < 768) await targets(page);
    await spacing(page, width, plan);
    await sticky(page, plan);
    await gallery(page, plan);
    await accessories(page, plan, width);
    await anchors(page, plan);
  });
}

for (const width of [390,1440]) for (const event of [false,true]) {
  test(`Coupon at ${width}, event=${event}: artwork, missing image, focus and copy`, async t => {
    const page = await open(t, 1, width, event);
    const coupon = page.locator('.p1-coupon');
    const copy = coupon.getByRole('button');
    const original = await page.locator('[data-subtotal]').textContent();
    await center(coupon);
    const file = event ? (width < 768 ? '66d023a4c489b23c' : 'dc59b2dbed0dd07a')
      : (width < 768 ? 'deaedee136690bb2' : '100da4d0d7b43736');
    assert.ok((await coupon.evaluate(el => getComputedStyle(el).backgroundImage)).includes(file));
    for (const missing of [false, true]) {
      if (missing) await page.addStyleTag({ content: '.p1-coupon { background-image: none !important; } .p1-coupon-art { display: none }' });
      await readable(coupon.locator('.p1-code'));
      await readable(copy);
      await copy.hover();
      await page.waitForTimeout(230);
      await readable(copy);
      await copy.press('Shift+Tab');
      await page.keyboard.press('Tab');
      await focused(copy);
      await readable(copy);
      assert.notEqual(await copy.evaluate(el => getComputedStyle(el).outlineStyle), 'none');
      await screenshot(page, 'coupon-'+width+'-'+event+'-'+missing);
    }
    // Exercise Clipboard success and failure without touching the user's clipboard.
    await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
      writeText: text => { window.copiedCode = text; },
    } }));
    await copy.click();
    assert.equal(await copy.innerText(), 'Copied');
    assert.equal(await page.evaluate(() => window.copiedCode), 'WDAERO');
    await page.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject(Error('denied')); });
    await copy.click();
    assert.equal(await copy.innerText(), 'Select code');
    assert.equal(await page.locator('[data-subtotal]').textContent(), original);
  });
}

for (const width of [375,1440]) {
  test(`Switch plans at ${width}, preserve Plan 1 and reset Plan 2, forced colors and link hover`, async t => {
    const page = await open(t, 2, width);
    const subtotal = await page.locator('[data-subtotal]').elementHandle();
    const selector = '[data-plan-switch]:visible';
    const toPlan = async n => {
      await page.evaluate(() => scrollTo({top:0,behavior:'instant'}));
      if (n === 2 && width < 768) await page.locator('.p1-menu').click();
      await page.locator(selector).getByRole('button', {name:'Plan '+n}).click();
      await page.locator('[data-pdp="plan'+n+'"]').waitFor({state:'visible'});
      await settle(page);
      await focused(n === 1 && width < 768 ? page.locator('.p1-menu') : page.locator(selector+' [aria-pressed=true]'));
      assert.ok(await subtotal.evaluate(el => el === document.querySelector('[data-subtotal]')));
    };
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const links = page.locator('#p2-buy a').filter({hasText: /HSA|Learn more/});
    assert.equal(await links.count(), 2);
    for (const link of await links.all()) {
      await center(link);
      await link.hover();
      await readable(link, 'rgb(246, 246, 246)');
    }
    await page.getByRole('radio').last().check();
    await toPlan(1);
    await page.getByRole('radio').last().check();
    await toPlan(2);
    assert.ok(await page.getByRole('radio').first().isChecked());
    await toPlan(1);
    assert.ok(await page.getByRole('radio').last().isChecked());
    await page.emulateMedia({forcedColors:'active'});
    const menu = page.locator('[data-sticky-bar]:visible button').last();
    await menu.press('Shift+Tab');
    await page.keyboard.press('Tab');
    await focused(menu);
    assert.notEqual(await menu.evaluate(el => getComputedStyle(el).outlineStyle), 'none');
  });
}

for (const plan of [1,2]) {
  test(`Plan ${plan}, 1280 × 720 short desktop has reachable gallery controls`, async t => {
    const page = await open(t,plan,1280);
    const tabs = page.getByRole('tablist');
    await page.evaluate(() => scrollTo({ top: 1100, behavior:'instant' }));
    await settle(page);
    const r = await tabs.boundingBox();
    assert.ok(r.y >= 0 && r.y+r.height <= (await page.locator('[data-sticky-bar]').boundingBox()).y, JSON.stringify(r));
    await screenshot(page, 'short-'+plan);
  });
}

for (const plan of [1, 2]) {
  test(`Plan ${plan}: quantities, tabular figures, bulk focus and text enlargement`, async t => {
    const page = await open(t,plan,375);
    const group = page.locator(plan === 1 ? '[data-group=gym]' : '#package-gym');
    const bulk = group.getByRole('button', { name: /Select all/ });
    await center(bulk);
    await bulk.press('Enter');
    await settle(page);
    const complete = group.getByRole('button', {name:'All items selected'});
    await focused(complete);
    assert.equal(await complete.getAttribute('aria-disabled'), 'true');
    const value = await page.locator('[data-subtotal]').textContent();
    await complete.press('Enter');
    assert.equal(await page.locator('[data-subtotal]').textContent(), value);
    await targets(page);
    const plate = group.getByRole('combobox').first();
    await plate.selectOption('50803502874799');
    const quantity = group.getByRole('spinbutton').nth(1);
    await quantity.fill('999');
    await quantity.press('Enter');
    await settle(page);
    assert.equal(await quantity.inputValue(), '999');
    assert.match(await page.locator('[data-subtotal]').textContent(), /62,809\.97/);
    assert.deepEqual(await page.evaluate(() => {
      const bad = [];
      const iter = document.createTreeWalker(document.querySelector('[data-pdp]'), NodeFilter.SHOW_TEXT);
      while (iter.nextNode()) {
        const text = iter.currentNode;
        if (/\$\d|25%|×\d/.test(text.data) && !getComputedStyle(text.parentElement).fontVariantNumeric.includes('tabular-nums')) bad.push(text.data);
      }
      return bad;
    }), []);
    await page.addStyleTag({ content: 'html {font-size: 125%} [data-pdp] .purchase-label, [data-pdp] .purchase-saving, [data-pdp] .p1-addon-sku, [data-pdp] .p1-code {font-size: 18px; line-height: 1.4}' });
    await settle(page);
    await center(plate);
    await screenshot(page,'expanded-'+plan);
    assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('.purchase-actions button,.purchase-label,.purchase-saving,.p1-code,.p1-addon-sku,.purchase-bar')]
      .filter(el => el.clientWidth && (el.scrollWidth > el.clientWidth+1 || el.scrollHeight > el.clientHeight+1))
      .map(el=>el.innerText)), []);
  });
}

for (const plan of [1, 2]) {
  test(`Plan ${plan}: keyboard, media fallback, seven add-on previews and no quote mutation`, async t => {
    const page = await open(t,plan,390);
    await page.emulateMedia({reducedMotion:'reduce'});
    const body = page.locator('[data-subtotal]');
    const initial = await body.textContent();
    const hero = page.locator('figure [role=button]');
    await hero.locator('img').evaluate(el => el.dispatchEvent(new Event('error')));
    assert.equal(await hero.locator('[role=img]').getAttribute('aria-label'), 'MERACH P16 PRO');
    await page.getByRole('radio').last().check();
    await hero.locator('img').evaluate(el => el.decode());
    await page.getByRole('radio').first().check();
    const tab = page.getByRole('tab').first();
    await tab.press('End');
    await page.locator('model-viewer').waitFor({state:'attached',timeout:15000});
    await page.getByRole('tab').last().press('ArrowLeft');
    assert.ok(await page.locator('video').isVisible());
    await page.getByRole('tab').nth(2).press('Home');
    const all = page.getByText(/All individual add-ons/);
    await center(all);
    await all.click();
    const buttons = page.locator(plan === 1 ? '[data-group=all] .p1-addon-photo' : 'details[open] button[aria-haspopup=dialog]');
    assert.equal(await buttons.count(), 7);
    for (const opener of await buttons.all()) {
      await center(opener);
      await opener.press('Enter');
      await page.getByRole('dialog').waitFor();
      if (plan === 1) {
        const carousel = page.locator('.p1-addon-carousel');
        await carousel.locator('img').evaluateAll(imgs => Promise.all(imgs.map(img=>img.decode())));
        assert.equal(await carousel.locator('[aria-live]').evaluate(el=>getComputedStyle(el).transitionDuration),'0s');
        await page.keyboard.press('Shift+Tab');
        await focused(page.getByRole('button', {name:'Next photo'}));
        await page.keyboard.press('Tab');
        await focused(page.getByRole('button', {name:'Close',exact:true}));
      }
      await page.mouse.click(4,4);
      await focused(opener);
      assert.equal(await body.textContent(), initial);
    }
  });
}
