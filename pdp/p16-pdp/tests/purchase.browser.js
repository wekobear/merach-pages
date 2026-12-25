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
    const scope = document.querySelector('dialog[open]:not(:has(dialog[open]))') ?? document.querySelector('[data-pdp]');
    // MERACH checkboxes and radio pills expose native inputs through their full labels.
    for (const e of scope.querySelectorAll('button, input:not([type=checkbox],[type=radio]), select, summary, label:has(input:is([type=checkbox],[type=radio])), [role=button], a[href]')) {
      const r = e.getBoundingClientRect();
      if (e.matches('a') && matchMedia('(pointer: fine) and (min-width: 960px)').matches) continue;
      if (!r.width || !r.height || !e.checkVisibility() || e.closest('[inert]')) continue;
      if (r.width < 44 || r.height < 44) failures.push([e.ariaLabel || e.textContent.slice(0, 35), r.width, r.height]);
    }
    for (const e of scope.querySelectorAll('[aria-label], [aria-roledescription]')) {
      if (/\p{Script=Han}/u.test(e.ariaLabel + e.ariaRoleDescription)) failures.push(e.outerHTML.slice(0, 140));
    }
    if (document.documentElement.scrollWidth > innerWidth) failures.push('horizontal overflow');
    for (const el of scope.querySelectorAll('.p2-panel, .p2-catalog, .p2-option, .p2-footer, .p2-detail-options')) {
      if (el.scrollWidth > el.clientWidth + 1) failures.push([el.className, el.scrollWidth, el.clientWidth]);
    }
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

async function spacing(page, width) {
  const distances = await page.evaluate(() => {
    const sections = Array.from(document.querySelectorAll('.pdp-sections > section'));
    const first = document.querySelector('#buy');
    return sections.map((section, i) => {
      const prev = sections[i - 1];
      const content = Array.from(section.children).filter(el => !el.ariaHidden);
      const prior = prev?.lastElementChild ?? first;
      return [section.id, Math.round(content[0].getBoundingClientRect().top - prior.getBoundingClientRect().bottom)];
    });
  });
  const large = width >= 1680 ? 96 : width >= 768 ? 72 : 64;
  const medium = width >= 768 ? 64 : 32;
  assert.deepEqual(distances.map(([, gap]) => gap), [large, medium, medium, medium], JSON.stringify(distances));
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
  assert.equal(await bar.evaluate(el => getComputedStyle(el).backgroundColor), plan === 1 ? 'rgb(247, 247, 247)' : 'rgb(255, 255, 255)');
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
      const bottom = innerHeight - document.querySelector('[data-sticky-bar]').offsetHeight;
      const target = edge === 'top' ? -1 : edge === 'bottom' ? bottom - r.height + 1 : innerHeight / 2;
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
  if (page.viewportSize().width < 768) await readable(cart.locator('b'));
}

async function gallery(page) {
  const tabs = page.getByRole('tab');
  const panels = page.locator('[role=tabpanel]');
  assert.equal(await tabs.count(), 4);
  for (let i = 0; i < 4; i++) {
    const id = await tabs.nth(i).getAttribute('aria-controls');
    assert.ok(id);
    assert.equal(id, await panels.nth(i).getAttribute('id'));
    assert.equal(await panels.nth(i).getAttribute('aria-labelledby'), await tabs.nth(i).getAttribute('id'));
  }
  const zoom = page.locator('.p16-gallery-zoom');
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
  await page.getByRole('button', { name: 'Next detail photo' }).click();
  await page.getByRole('button', { name: 'Previous detail photo' }).click();
  await tabs.nth(1).press('Home');
  await focused(tabs.first());
  const radios = page.locator('.p1-model').getByRole('radio');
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

async function panelPosition(panel) {
  const { width, height } = panel.page().viewportSize();
  const box = await panel.boundingBox();
  assert.ok(Math.abs(box.x + box.width / 2 - width / 2) <= 1, JSON.stringify(box));
  if (width < 680) assert.ok(Math.abs(box.y + box.height - height) <= 1, JSON.stringify(box));
  else assert.ok(Math.abs(box.y + box.height / 2 - height / 2) <= 1, JSON.stringify(box));
}

async function openDesigner(page) {
  const trigger = page.locator('#packages [data-package=custom]');
  await center(trigger);
  if (page.viewportSize().width < 768) await trigger.tap();
  else await trigger.press('Enter');
  const dialog = page.locator('dialog.p2-designer[open]');
  await dialog.waitFor();
  // Measure tap targets at their actual size after the panel's entrance animation.
  await dialog.locator('.p2-panel').evaluate(el => Promise.all(el.getAnimations().map(animation => animation.finished)));
  assert.ok(await dialog.evaluate(el => el.contains(document.activeElement)));
  await panelPosition(dialog.locator('.p2-panel'));
  assert.equal(await dialog.getByRole('checkbox').count(), 7);
  assert.equal(await dialog.locator('.p2-option button.p2-title').count(), 7);
  assert.deepEqual(await dialog.locator('.p2-actions button').allTextContents(), ['Add to cart']);
  return dialog;
}

async function addPackage(dialog, expectedCount) {
  const page = dialog.page();
  const amount = await dialog.locator('.p2-total strong').innerText();
  const add = dialog.getByRole('button', {name: 'Add to cart', exact: true});
  if (page.viewportSize().width < 680) await add.tap();
  else await add.click();
  await dialog.waitFor({state: 'detached'});
  await focused(page.locator('[data-package=custom]'));
  const toast = page.locator('.purchase-toast');
  await toast.waitFor();
  assert.ok((await toast.innerText()).includes(amount), 'Cart notice must reflect the new quote: ' + amount);
  assert.ok(await page.getByRole('button', { name: 'Cart (' + expectedCount + ')' }).isVisible());
  assert.equal(await page.locator('.p1-order .p1-price strong').innerText(), amount);
  await toast.getByRole('button', {name: 'Dismiss notification'}).click();
  await settle(page);
}

async function deselectAll(dialog) {
  for (const box of await dialog.getByRole('checkbox').all()) {
    if (await box.isChecked()) await box.press('Space');
  }
  assert.equal(await dialog.locator('input:checked').count(), 0);
}

async function addThreeAccessories(page) {
  const dialog = await openDesigner(page);
  for (const key of ['bench', 'plates', 'bar']) {
    await dialog.locator('[data-product=' + key + ']').getByRole('checkbox').press('Space');
  }
  await addPackage(dialog, 1);
}

async function accessories(page, plan, width) {
  const mobile = width < 768;
  const total = page.locator('[data-subtotal]');
  const check = page.getByRole('checkbox', { name: /W60 Plus/ });
  if (plan === 1) {
    const group = page.locator('[data-group=cardio] .p1-addon-toggle');
    await center(group);
    await group.click();
    await page.waitForTimeout(650);
  }
  const designer = plan === 2 ? await openDesigner(page) : null;
  const quote = designer ? designer.locator('.p2-total strong') : total;
  const row = page.locator('[data-product=walking]');
  const photo = row.locator(designer ? '.p2-photo' : mobile ? '.p1-addon-more' : '.p1-addon-photo');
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
    const draft = await quote.innerText();
    const checked = await check.isChecked();
    const detail = designer && gray ? row.locator('.p2-title') : photo;
    await center(detail);
    if (designer && mobile) await detail.tap();
    else await detail.click();
    const modal = page.locator('.p1-addon-dialog');
    await modal.waitFor();
    await modal.evaluate(el => Promise.all(el.getAnimations().map(animation => animation.finished)));
    await targets(page);
    assert.equal(await modal.locator('.p1-addon-dialog-header').innerText(), 'Overview');
    assert.equal(await modal.getByRole('button').count(), 3);
    assert.match(await modal.innerText(), /magnetic remote.*12 incline levels/);
    const bounds = await modal.boundingBox();
    if (designer) {
      await panelPosition(modal);
      assert.equal(await page.locator('dialog[open]').count(), 2);
      assert.equal(await modal.getByRole('checkbox', {name: 'Include in package'}).isChecked(), checked);
      assert.ok(await modal.getByRole('radio', {name: gray ? 'Grey' : 'Silver'}).isChecked());
      assert.ok(bounds.height <= page.viewportSize().height);
    } else {
      assert.equal(await modal.locator('.p2-detail-options').count(), 0);
      if (!mobile) assert.deepEqual([bounds.width, Math.round(bounds.height)], [560, 695]);
    }
    const images = modal.locator('.p1-addon-slide img');
    const names = gray ? ['46968350277807', 'walking-workout', 'walking-home'] : ['46968350310575', 'walking-remote', 'walking-storage'];
    assert.deepEqual(await images.evaluateAll(imgs => imgs.map(el => el.src.split('/').pop())), names.map(name => name+'.webp'));
    await images.evaluateAll(imgs => Promise.all(imgs.map(el => el.decode())));
    await screenshot(page, 'W60-'+plan+'-'+width+'-'+names[0]);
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
    await focused(detail);
    if (designer) assert.ok(await designer.isVisible());
    assert.equal(await check.isChecked(), checked);
    assert.equal(await quote.innerText(), draft);
    assert.equal(await total.innerText(), before);
  }
  await preview(false);
  if (designer) await select();
  await sku.selectOption('46968350277807');
  assert.match(await total.innerText(), /2,299\.99/);
  await preview(true);
  if (!designer) await select();
  await targets(page);
  assert.match(await quote.innerText(), /2,649\.98/);
  assert.equal(await sku.inputValue(), '46968350277807');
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
  assert.match(await quote.innerText(), /3,699\.95/);
  if (designer) {
    assert.match(await total.innerText(), /2,299\.99/);
    // The sticky action in this test has already added one machine.
    await addPackage(designer, 2);
    assert.match(await total.innerText(), /3,699\.95/);
    assert.match(await page.locator('.p1-order').innerText(), /Grey ×4/);
  }
  assert.match(await page.locator('.p1-intro .purchase-saving').innerText(), /\$100/);
  assert.match(await page.locator('.p1-order .purchase-saving').innerText(), /\$200/);
  assert.match(await page.locator('main').innerText(), /25% down on machine · \$575\.00/);
  if (designer) {
    await openDesigner(page);
    assert.equal(await sku.inputValue(), '46968350277807');
    assert.equal(await input.inputValue(), '4');
    await center(input);
  }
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
  if (designer) await addPackage(designer, 3);
  await settle(page);
  assert.match(await total.innerText(), /2,299\.99/);
}

async function anchors(page) {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior), 'auto');
  const ids = ['offer', 'overview', 'box', 'specs'];
  for (const id of ids) {
    await page.locator('#'+id).evaluate(el => el.scrollIntoView());
    await settle(page);
    const state = await page.evaluate(id => {
      const section = document.getElementById(id);
      return [section.getBoundingClientRect().top >= -1,
        document.querySelector('nav a[href="#'+id+'"][aria-current=location]') !== null];
    }, id);
    assert.deepEqual(state, [true, true], id + JSON.stringify(state));
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await settle(page);
  if (page.viewportSize().width < 768) {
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
    await spacing(page, width);
    await sticky(page, plan);
    await gallery(page);
    await accessories(page, plan, width);
    await anchors(page);
  });
}

for (const width of [390, 1280, 1440]) {
  test(`Plan 2 at ${width}: packages, draft isolation, motion, checkout and cart`, async t => {
    const page = await open(t, 2, width);
    const packages = page.locator('#packages');
    const custom = packages.locator('[data-package=custom]');
    const models = page.locator('.p1-model').getByRole('radio');
    const order = page.locator('.p1-order');
    const cart = count => page.getByRole('button', { name: 'Cart (' + count + ')' });
    assert.deepEqual(await packages.locator('button').evaluateAll(buttons =>
      buttons.map(button => button.dataset.package)), ['custom']);
    assert.equal(await packages.getByRole('heading').innerText(), 'Choose your package.');
    const cards = await page.locator('.p1-model').evaluateAll(labels =>
      labels.map(label => label.getBoundingClientRect().bottom));
    const section = await packages.boundingBox();
    const gifts = await page.getByRole('heading', {name: /^Free gifts/}).boundingBox();
    assert.equal(cards.length, 2);
    assert.ok(Math.max(...cards) <= section.y && section.y + section.height <= gifts.y,
      'The package selector should follow both model cards and precede Free gifts');
    async function committed(price, items) {
      await settle(page);
      assert.equal(await custom.getAttribute('aria-pressed'), String(items > 0));
      assert.equal(await order.locator('li').count(), items);
      assert.equal(await order.locator('.p1-price strong').innerText(), price);
      assert.equal(await page.locator('[data-sticky-bar] .purchase-price strong').textContent(), price);
      assert.ok((await page.locator('[data-subtotal]').textContent()).includes(price));
    }
    await committed('$2,299.99', 0);
    await center(custom);
    await screenshot(page, 'packages-' + width);
    const motion = () => custom.evaluate(el => getComputedStyle(el).animationName);
    assert.notEqual(await motion(), 'none');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await settle(page);
    assert.equal(await motion(), 'none');
    const initial = await openDesigner(page);
    const products = initial.locator('.p2-catalog .p2-option');
    assert.deepEqual(await products.evaluateAll(rows => rows.map(el => el.dataset.product)),
      ['bench', 'plates', 'floor', 'bar', 'walking', 'rower', 'bike']);
    // Each option must scroll clear of the fixed header and total, including on a short screen.
    for (const row of await products.all()) {
      const label = row.locator('.p2-check');
      await center(label);
      assert.ok(await label.evaluate(el => {
        const r = el.getBoundingClientRect();
        return el.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2));
      }), await label.innerText());
    }
    await page.keyboard.press('Escape');
    await initial.waitFor({state:'detached'});
    await addThreeAccessories(page);
    await committed('$3,509.96', 3);
    assert.match(await order.innerText(), /P18/);
    assert.match(await order.innerText(), /260 lb/);
    assert.match(await order.innerText(), /Barbell/);
    const existing = await openDesigner(page);
    assert.equal(await existing.locator('input:checked').count(), 3);
    await deselectAll(existing);
    await page.keyboard.press('Escape');
    await existing.waitFor({state:'detached'});
    assert.ok(await cart(1).isVisible());
    await committed('$3,509.96', 3);
    await models.last().check();
    await committed('$4,109.96', 3);
    await models.first().check();
    await openDesigner(page);
    await deselectAll(existing);
    await addPackage(existing, 2);
    await committed('$2,299.99', 0);

    const dialog = await openDesigner(page);
    const add = dialog.getByRole('button', {name: 'Add to cart', exact: true});
    const close = dialog.getByRole('button', {name: 'Close package designer'});
    const draft = dialog.locator('.p2-total');
    const option = name => dialog.locator('.p2-option[data-product=' + name + ']');
    await targets(page);
    await close.press('Shift+Tab');
    await focused(add);
    await page.keyboard.press('Tab');
    await focused(close);
    await option('bench').getByRole('checkbox').press('Space');
    assert.match(await draft.innerText(), /2,629\.98/);
    await page.keyboard.press('Escape');
    await dialog.waitFor({state:'detached'});
    assert.ok(await cart(2).isVisible());
    await focused(custom);
    await committed('$2,299.99', 0);

    await openDesigner(page);
    assert.equal(await dialog.locator('input:checked').count(), 0);
    for (const key of ['bench', 'plates', 'walking']) {
      const label = option(key).locator('.p2-check');
      await center(label);
      if (width < 768) await label.tap();
      else await label.click();
    }
    await option('plates').getByRole('combobox').selectOption('50803502874799');
    await option('walking').getByRole('combobox').selectOption('46968350277807');
    await option('plates').getByRole('spinbutton').press('ArrowUp');
    assert.match(await draft.innerText(), /3,099\.95/);
    assert.match(await draft.innerText(), /4 add-ons/);
    const thumbs = dialog.locator('.p2-lineup img');
    assert.deepEqual(await thumbs.evaluateAll(imgs => imgs.map(img => img.src.split('/').pop())),
      ['50794492887215.webp', '50803502874799.webp', '46968350277807.webp']);
    await thumbs.evaluateAll(imgs => Promise.all(imgs.map(img => img.decode())));
    await targets(page);
    await screenshot(page, 'designer-' + width);
    await committed('$2,299.99', 0);
    await addPackage(dialog, 3);
    await committed('$3,099.95', 3);
    assert.match(await custom.innerText(), /4 add-ons/);
    assert.match(await order.innerText(), /Black .*10 lb Grey ×2/);
    assert.match(await order.innerText(), /Grey ×1/);
    assert.match(await order.locator('.purchase-saving').innerText(), /\$150/);
    await models.last().check();
    await committed('$3,699.95', 3);
    assert.match(await order.locator('.purchase-saving').innerText(), /\$200/);
    await openDesigner(page);
    assert.equal(await option('plates').getByRole('spinbutton').inputValue(), '2');
    assert.equal(await option('walking').getByRole('combobox').inputValue(), '46968350277807');
    await deselectAll(dialog);
    assert.equal(await dialog.locator('input:checked').count(), 0);
    assert.equal(await thumbs.count(), 0);
    assert.match(await draft.innerText(), /2,899\.99/);
    await close.click();
    await focused(custom);
    await committed('$3,699.95', 3);

    const actions = order.locator('.purchase-actions');
    await center(actions);
    const toast = page.locator('.purchase-toast');
    assert.ok(await cart(3).isVisible());
    for (const [button, count] of [['Buy now', 3], ['Add to cart', 4]]) {
      await actions.getByRole('button', {name: button}).click();
      await toast.waitFor();
      assert.match(await toast.innerText(), /3,699\.95/);
      assert.ok(await cart(count).isVisible());
      await toast.getByRole('button', {name: 'Dismiss notification'}).click();
    }
    await openDesigner(page);
    await deselectAll(dialog);
    await addPackage(dialog, 5);
    await committed('$2,899.99', 0);
    assert.match(await order.innerText(), /Includes both free gifts/);
  });
}

for (const width of [390, 1440]) {
  test(`Plan 2 at ${width}: packages, preview and configure accessory variants in the detail dialog`, async t => {
    const page = await open(t, 2, width);
    await page.emulateMedia({reducedMotion: 'reduce'});
    const dialog = await openDesigner(page);
    const detail = dialog.locator('.p1-addon-dialog');
    const include = detail.getByRole('checkbox', {name: 'Include in package'});
    const total = dialog.locator('.p2-total strong');
    const row = product => dialog.locator('.p2-option[data-product=' + product + ']');
    const radio = name => detail.getByRole('radio', {name, exact: true});
    async function inspect(product) {
      const trigger = row(product).locator('.p2-title');
      await center(trigger);
      if (width < 680) await trigger.tap();
      else await trigger.click();
      await detail.waitFor();
      await panelPosition(detail);
      await targets(page);
    }
    async function choose(name) {
      const label = radio(name).locator('..');
      if (width < 680) await label.tap();
      else await label.click();
      assert.ok(await radio(name).isChecked());
    }
    async function checkSku(product, skuId, price) {
      await settle(page);
      const active = detail.locator('[role=group][aria-hidden=false] img');
      await active.evaluate(img => img.decode());
      assert.ok((await active.getAttribute('src')).endsWith(skuId + '.webp'));
      assert.ok((await detail.locator('.p2-detail-price').innerText()).includes(price));
      assert.ok((await row(product).locator('.p2-unit').innerText()).includes(price));
      assert.ok((await row(product).locator('.p2-photo img').getAttribute('src')).endsWith(skuId + '.webp'));
    }

    await inspect('plates');
    assert.equal(await detail.getByRole('radiogroup').count(), 2);
    for (const lb of [10, 15, 25, 35, 45, 100, 260]) assert.ok(await radio(lb + ' lb').isVisible());
    assert.ok(await radio('Multicolor').isChecked());
    assert.ok(await radio('260 lb').isChecked());
    await detail.getByRole('button', {name: 'Next photo'}).click();
    await radio('Multicolor').press('ArrowRight');
    assert.ok(await radio('Black').isChecked());
    assert.ok(await radio('260 lb').isChecked());
    await checkSku('plates', '50803503071407', '$629.99');
    await choose('10 lb');
    assert.ok(await radio('Black').isChecked());
    await checkSku('plates', '50803502874799', '$59.99');
    assert.equal(await include.isChecked(), false);
    assert.equal(await total.innerText(), '$2,299.99');
    await screenshot(page, 'plate-options-' + width);
    await page.keyboard.press('Escape');
    await row('plates').getByRole('checkbox').press('Space');
    assert.equal(await row('plates').getByRole('combobox').inputValue(), '50803502874799');
    await row('plates').getByRole('spinbutton').press('ArrowUp');
    assert.equal(await total.innerText(), '$2,419.97');
    await inspect('plates');
    assert.ok(await include.isChecked());
    await choose('Multicolor');
    assert.ok(await radio('10 lb').isChecked());
    await checkSku('plates', '50803502645423', '$79.99');
    assert.equal(await total.innerText(), '$2,459.97');
    await page.keyboard.press('Escape');
    assert.equal(await row('plates').getByRole('spinbutton').inputValue(), '2');
    assert.equal(await row('plates').getByRole('combobox').inputValue(), '50803502645423');

    for (const [product, initial, next, sku, price, subtotal] of [
      ['floor', '6 interlocking tiles', '6 edge ramps + 1 corner', '50811797831855', '$79.99', '$2,539.96'],
      ['walking', 'Silver', 'Grey', '46968350277807', '$349.99', '$2,889.95'],
    ]) {
      await inspect(product);
      assert.equal(await detail.getByRole('radiogroup').count(), 1);
      assert.ok(await radio(initial).isChecked());
      await choose(next);
      await checkSku(product, sku, price);
      assert.equal(await include.isChecked(), false);
      await include.press('Space');
      assert.equal(await total.innerText(), subtotal);
      await detail.getByRole('button', {name:'Close', exact:true}).click();
      assert.equal(await row(product).getByRole('combobox').inputValue(), sku);
    }
    assert.equal(await page.locator('.p1-order li').count(), 0);
    await addPackage(dialog, 1);
    const order = page.locator('.p1-order');
    assert.match(await order.innerText(), /Multicolor .*10 lb Grey ×2/);
    assert.match(await order.innerText(), /6 edge ramps \+ 1 corner ×1/);
    assert.match(await order.innerText(), /Grey ×1/);

    // Dismissing the detail retains the draft. Dismissing the designer discards it.
    await openDesigner(page);
    await inspect('plates');
    await choose('Black');
    await page.keyboard.press('Escape');
    assert.equal(await total.innerText(), '$2,849.95');
    await page.keyboard.press('Escape');
    await dialog.waitFor({state: 'detached'});
    assert.ok(await page.getByRole('button', {name: 'Cart (1)'}).isVisible());
    await openDesigner(page);
    assert.equal(await total.innerText(), '$2,889.95');
    assert.equal(await row('plates').getByRole('combobox').inputValue(), '50803502645423');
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
      if (width < 768) await page.locator('.p1-menu').click();
      await page.locator(selector).getByRole('button', {name:'Plan '+n}).click();
      await page.locator('[data-pdp="plan'+n+'"]').waitFor({state:'visible'});
      await settle(page);
      await focused(width < 768 ? page.locator('.p1-menu') : page.locator(selector+' [aria-pressed=true]'));
      assert.ok(await subtotal.evaluate(el => el === document.querySelector('[data-subtotal]')));
    };
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const links = page.locator('#buy .p1-intro a').filter({hasText: /HSA|Learn more/});
    assert.equal(await links.count(), 2);
    for (const link of await links.all()) {
      await center(link);
      await link.hover();
      await readable(link, 'rgb(246, 246, 246)');
    }
    const models = page.locator('.p1-model').getByRole('radio');
    await models.last().check();
    await addThreeAccessories(page);
    assert.match(await subtotal.textContent(), /4,109\.96/);
    assert.equal(await page.locator('[data-package=custom]').getAttribute('aria-pressed'), 'true');
    await toPlan(1);
    assert.equal(await page.locator('#packages').count(), 0);
    await models.last().check();
    const bench = page.locator('[data-product=bench] input[type=checkbox]');
    await bench.press('Space');
    await page.locator('main .purchase-actions button').first().press('Enter');
    await toPlan(2);
    assert.equal(await page.locator('[data-package=custom]').getAttribute('aria-pressed'), 'false');
    assert.ok(await models.first().isChecked());
    assert.match(await subtotal.textContent(), /2,299\.99/);
    assert.ok(await page.getByRole('button', { name: 'Cart (0)' }).isVisible());
    await toPlan(1);
    assert.ok(await models.last().isChecked());
    assert.ok(await bench.isChecked());
    assert.match(await subtotal.textContent(), /3,229\.98/);
    assert.ok(await page.getByRole('button', { name: 'Cart (2)' }).isVisible());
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
    const group = plan === 1 ? page.locator('[data-group=gym]') : await openDesigner(page);
    if (plan === 1) {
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
    } else {
      for (const name of ['bench', 'plates', 'floor', 'bar']) {
        await group.locator('[data-product='+name+']').getByRole('checkbox').press('Space');
      }
    }
    await targets(page);
    const plate = group.locator('[data-product=plates]').getByRole('combobox');
    await plate.selectOption('50803502874799');
    const quantity = group.locator('[data-product=plates]').getByRole('spinbutton');
    await quantity.fill('999');
    await quantity.press('Enter');
    await settle(page);
    assert.equal(await quantity.inputValue(), '999');
    const quote = plan === 1 ? page.locator('[data-subtotal]') : group.locator('.p2-total strong');
    assert.match(await quote.innerText(), /62,809\.97/);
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
    if (plan === 2) {
      await targets(page);
      await addPackage(group, 1);
      assert.match(await page.locator('[data-subtotal]').textContent(), /62,809\.97/);
    }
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
    await page.locator('.p1-model').getByRole('radio').last().check();
    await hero.locator('img').evaluate(el => el.decode());
    await page.locator('.p1-model').getByRole('radio').first().check();
    const tab = page.getByRole('tab').first();
    await tab.press('End');
    await page.locator('model-viewer').waitFor({state:'attached',timeout:15000});
    await page.getByRole('tab').last().press('ArrowLeft');
    assert.ok(await page.locator('video').isVisible());
    await page.getByRole('tab').nth(2).press('Home');
    if (plan === 1) {
      const all = page.getByText(/All individual add-ons/);
      await center(all);
      await all.click();
    } else await openDesigner(page);
    const buttons = page.locator(plan === 1 ? '[data-group=all] .p1-addon-photo' : '.p2-option :is(.p2-photo, .p2-title)');
    assert.equal(await buttons.count(), plan === 1 ? 7 : 14);
    for (const opener of await buttons.all()) {
      await center(opener);
      await opener.press('Enter');
      const modal = page.locator('.p1-addon-dialog');
      await modal.waitFor();
      if (plan === 2) await panelPosition(modal);
      const carousel = modal.locator('.p1-addon-carousel');
      await carousel.locator('img').evaluateAll(imgs => Promise.all(imgs.map(img=>img.decode())));
      assert.equal(await carousel.locator('[aria-live]').evaluate(el=>getComputedStyle(el).transitionDuration),'0s');
      const hasOptions = plan === 2 && await opener.evaluate(el =>
        ['plates', 'floor', 'walking'].includes(el.closest('[data-product]').dataset.product));
      assert.equal(await modal.locator('.p2-detail-options').count(), hasOptions ? 1 : 0);
      await page.keyboard.press('Shift+Tab');
      await focused(hasOptions ? modal.getByRole('checkbox', {name: 'Include in package'})
        : modal.getByRole('button', {name:'Next photo'}));
      await page.keyboard.press('Tab');
      await focused(modal.getByRole('button', {name:'Close',exact:true}));
      if (plan === 2) await page.keyboard.press('Escape');
      else await page.mouse.click(4,4);
      await focused(opener);
      if (plan === 2) {
        assert.ok(await page.locator('dialog.p2-designer[open]').isVisible());
        assert.equal(await page.locator('.p2-check input:checked').count(), 0);
        assert.equal(await page.locator('.p2-total strong').innerText(), '$2,299.99');
      }
      assert.equal(await body.textContent(), initial);
    }
  });
}
