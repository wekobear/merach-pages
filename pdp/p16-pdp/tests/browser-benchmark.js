// Run this script with ego-browser nodejs. Both URLs must serve production builds.
const task = await taskSpace('MERACH P16 performance');
const page = task.page('p1');
await page.cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
const install = () => {
  const metrics = window.pdpMetrics = { commits: [], scroll: [], reads: 0, observer: [] };
  window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = {
    supportsFiber: true,
    inject: () => 1,
    onCommitFiberRoot: (_, root) => {
      let work = 0;
      function walk(fiber) {
        if (!fiber) return;
        if ((fiber.flags & 1) && typeof fiber.type !== 'string') work++;
        if (fiber.child !== fiber.alternate?.child) walk(fiber.child);
        walk(fiber.sibling);
      }
      walk(root.current);
      metrics.commits.push(work);
    },
  };
  const listen = window.addEventListener.bind(window);
  const rect = Element.prototype.getBoundingClientRect;
  let inScroll = false;
  Element.prototype.getBoundingClientRect = function () {
    if (inScroll) metrics.reads++;
    return rect.call(this);
  };
  window.addEventListener = (type, listener, options) => listen(type, type === 'scroll' ? function (event) {
    const start = performance.now();
    inScroll = true;
    try { listener.call(this, event); }
    finally {
      inScroll = false;
      metrics.scroll.push(performance.now() - start);
    }
  } : listener, options);
  const NativeObserver = IntersectionObserver;
  window.IntersectionObserver = class extends NativeObserver {
    constructor(callback, options) {
      super((entries, observer) => {
        const start = performance.now();
        callback(entries, observer);
        metrics.observer.push(performance.now() - start);
      }, options);
    }
  };
};
await page.cdp('Page.addScriptToEvaluateOnNewDocument', { source: '(' + install.toString() + ')()' });
for (const url of ['http://127.0.0.1:5832/dist/', 'http://127.0.0.1:5832/after/']) {
  await page.goto(url);
  await page.waitForSelector('[data-pdp="plan2"]');
  const result = await page.evaluate(async () => {
    const metrics = window.pdpMetrics;
    const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
    const textButton = (root, expression) => Array.from(root.querySelectorAll('button'))
      .find(button => expression.test(button.textContent.trim()));
    const buy = plan => document.querySelector('[data-pdp="plan' + plan + '"] main');
    async function switchTo(plan) {
      const switcher = document.querySelector('[aria-label="Design plan switcher"]');
      textButton(switcher, new RegExp('^(?:Plan|方案) ' + plan + '$')).click();
      for (let i = 0; !buy(plan) && i < 180; i++) await frame();
      await frame();
      await frame();
      if (!buy(plan)) throw new Error('Plan did not load: ' + plan);
    }
    const plan2Nodes = document.querySelectorAll('#root *').length;
    metrics.commits.length = 0;
    const chooseElite = root => (root.querySelector('input[type=radio][value=elite]') ?? textButton(root, /P16 ELITE/)).click();
    chooseElite(buy(2));
    await frame();
    await frame();
    const plan2Update = metrics.commits.slice();
    await switchTo(1);
    const plan1Nodes = document.querySelectorAll('#root *').length;
    metrics.commits.length = 0;
    chooseElite(document.querySelector('#buy'));
    await frame();
    await frame();
    const plan1Update = metrics.commits.slice();
    const cta = textButton(document.querySelector('#buy'), /^Add to cart/);
    const target = cta.parentElement;
    const calls = metrics.scroll.length;
    const reads = metrics.reads;
    const observer = metrics.observer.length;
    const past = target.getBoundingClientRect().bottom + scrollY + 120;
    for (let index = 1; index <= 100; index++) {
      window.scrollTo({ top: past * index / 100, behavior: 'instant' });
      await frame();
    }
    await frame();
    const sticky = () => Boolean(document.querySelector('[data-sticky-bar="plan1"]:not([inert]), .fixed.bottom-5.opacity-100'));
    const stickyPast = sticky();
    const pastGeometry = [scrollY, target.getBoundingClientRect().bottom, innerWidth, innerHeight];
    const scroll = metrics.scroll.slice(calls);
    const observations = metrics.observer.slice(observer);
    const work = { scrollCalls: scroll.length, scrollMs: scroll.reduce((a, b) => a + b, 0), rectReads: metrics.reads - reads,
      observerCalls: observations.length, observerMs: observations.reduce((a, b) => a + b, 0) };
    window.scrollTo({ top: target.getBoundingClientRect().top + scrollY - 220, behavior: 'instant' });
    await frame();
    await frame();
    await frame();
    const stickyAtCTA = sticky();
    if (!stickyPast || stickyAtCTA) throw new Error('Sticky bar did not track the CTA');
    const updated = location.pathname.startsWith('/after/');
    if (updated) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      await frame();
      await frame();
      if (!sticky()) throw new Error('Missing first-screen purchase bar');
      window.scrollTo({ top: past, behavior: 'instant' });
      await frame();
      await frame();
      if (!sticky()) throw new Error('Sticky missed an instant jump');
      const plan1Bar = document.querySelector('[data-sticky-bar="plan1"]');
      if (plan1Bar.querySelectorAll('button').length !== 2) throw new Error('Missing purchase actions');
      if (getComputedStyle(plan1Bar).backgroundColor !== 'rgb(247, 247, 247)') throw new Error('Unexpected Plan 1 purchase bar background');
      const orderPrice = () => document.querySelector('.p1-order .p1-price strong').textContent;
      const checkQuote = (expected) => {
        if (orderPrice() !== expected || document.querySelector('.p1-sticky .purchase-price strong')?.textContent !== expected) {
          throw new Error('Inconsistent order and fixed-bar price. Expected ' + expected);
        }
      };
      const bench = document.querySelector('[data-group=gym] .p1-addon-check input');
      bench.click();
      await frame();
      checkQuote('$3,229.98');
      document.querySelector('.p1-addon-quantity button:last-child').click();
      await frame();
      checkQuote('$3,559.97');
      document.querySelector('.p1-addon-bulk').click();
      await frame();
      checkQuote('$4,539.94');
      document.querySelectorAll('.p1-addon-check input:checked').forEach(input => input.click());
      await frame();
      checkQuote('$2,899.99');
      await switchTo(2);
      const plan2 = buy(2);
      const plan2Bar = document.querySelector('[data-sticky-bar="plan2"]');
      if (getComputedStyle(plan2Bar).backgroundColor !== 'rgb(255, 255, 255)') throw new Error('Plan 2 sticky bar is not opaque white');
      const fourth = plan2.querySelector('.p16-gallery-strip button:nth-child(4)');
      fourth.click();
      await frame();
      if (fourth.getAttribute('aria-pressed') !== 'true') throw new Error('Gallery selection failed');
      plan2.querySelector('[data-package="custom"]').click();
      await frame();
      const designer = document.querySelector('dialog.p2-designer[open]');
      designer.querySelector('[data-product="bench"] input[type="checkbox"]').click();
      await frame();
      if (orderPrice() !== '$2,299.99') throw new Error('Draft affected the order');
      textButton(designer, /^Add to cart$/).click();
      await frame();
      if (orderPrice() !== '$2,629.98') throw new Error('Accessory price was not applied');
      if (designer.isConnected || !document.querySelector('[aria-label="Cart (1)"]')) throw new Error('Package was not added exactly once');
      if (!document.querySelector('.purchase-toast')?.textContent.includes('$2,629.98')) throw new Error('Cart notice had a stale price');
      textButton(plan2, /^Add to cart$/i).click();
      await frame();
      if (!document.querySelector('[aria-label="Cart (2)"]')) throw new Error('Cart did not increment');
      await switchTo(1);
      if (document.querySelector('#buy .p1-order .p1-price strong')?.textContent !== '$2,899.99') throw new Error('Plan 1 variant state was lost');
    }
    return { pastGeometry, plan2Nodes, plan1Nodes, plan1Update, plan2Update, stickyPast, stickyAtCTA, ...work };
  });
  console.log({ url, ...result });
}
