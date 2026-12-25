'use strict'
const assert = require('node:assert/strict')
const { pathToFileURL } = require('node:url')
const { join, resolve } = require('node:path')
const { homedir } = require('node:os')
const ds = resolve(
  process.env.MERACH_DS || join(homedir(), 'orca/workspaces/merach组件库/batch-1-core-components'),
)
const { chromium } = require(join(ds, 'node_modules/playwright'))
const input = resolve(process.argv[2] || join(__dirname, '../index.html'))
const anchors = 'shop hero stroke detail room fit res original display setup compare reviews spec faq'.split(' ')
const failures = []
const reprice = (s) => s.replace(/[\s,]+/g, '')
async function run(browser, width) {
  const phone = width < 768
  const context = await browser.newContext({
    viewport: { width, height: phone ? 844 : 960 },
    isMobile: phone,
    hasTouch: phone,
    reducedMotion: 'reduce',
    offline: true,
    serviceWorkers: 'block',
  })
  const page = await context.newPage()
  page.setDefaultTimeout(3000)
  const blocked = [],
    jsErrors = []
  await context.route('**/*', (route) => {
    const url = route.request().url()
    if (/^(file|blob|data|about):/.test(url)) return route.continue()
    blocked.push(url.slice(0, 140))
    return route.abort()
  })
  await context.addInitScript(() => {
    window.__attempts = 0
    HTMLMediaElement.prototype.play = async function () {
      window.__attempts++
      throw new Error('audio disabled in tests')
    }
  })
  page.on('pageerror', (e) => jsErrors.push(e.message))
  const section = (id) => page.locator('#' + id)
  const btn = (root, name) => root.getByRole('button', { name, exact: typeof name === 'string' }).first()
  const dialog = page.getByRole('dialog').first()
  const close = async () => {
    await page.keyboard.press('Escape')
    await dialog.waitFor({ state: 'hidden' })
  }
  const text = async (root, re) => assert.match(await root.innerText(), re)
  const focused = async (el) => assert(await el.evaluate((node) => node === document.activeElement), String(el))
  const selected = async (b) =>
    assert.equal(
      await b.evaluate((el) => el.getAttribute('aria-pressed') ?? el.getAttribute('aria-selected')),
      'true',
    )
  const choose = async (root, name) => {
    const b = root
      .locator('button')
      .filter({ hasText: new RegExp('^\\s*' + name + '\\s*$', 'i') })
      .first()
    await b.click()
    await selected(b)
  }
  const fill = async (root, name, v, commit = 'Enter') => {
    const s = root.getByRole('spinbutton', { name })
    await s.fill('' + v)
    await s.press(commit)
    // Permit fixed decimal places, but never a rounded value or a stale draft.
    assert.equal(Number(await s.inputValue()), v)
    assert.equal(await s.getAttribute('aria-valuenow'), String(v))
    if (commit === 'Tab') assert(!(await s.evaluate((el) => document.activeElement === el)))
  }
  const slider = async (root, name, key, n) => {
    const s = root.getByRole('slider', { name })
    await s.press(key)
    assert.equal(await s.getAttribute('aria-valuenow'), '' + n)
  }
  const jump = async (id) => {
    await page.waitForFunction((v) => location.hash === '#' + v, id)
  }
  const check = async (name, fn) => {
    try {
      await fn()
      console.log('PASS', width, name)
    } catch (e) {
      failures.push(width + ' ' + name)
      console.error('FAIL', width, name, (e.stack || String(e)).slice(0, 1000))
      await page.keyboard.press('Escape').catch(() => {})
    }
  }
  try {
    await page.goto(pathToFileURL(input).href, { waitUntil: 'load', timeout: 15000 })
    await page.evaluate(() => document.fonts.ready)
    await section('shop').waitFor({ timeout: 6000 })
    await check('14 anchors + viewport + original prices', async () => {
      for (const id of anchors) {
        const node = section(id)
        assert.equal(await node.count(), 1, id)
        assert(await node.isVisible(), id)
      }
      const dims = await page.evaluate(() => [innerWidth, document.documentElement.scrollWidth])
      assert.deepEqual(dims, [width, width])
      const shop = reprice(await section('shop').innerText())
      for (const word of ['NovaRowRS3', '$359.99', '$529.99', '$170']) assert(shop.includes(word), word)
      await text(section('spec'), /1540\s*×\s*750\s*×\s*315/)
    })
    await check('PDP design system metrics', async () => {
      const metrics = await page.evaluate(() => {
        const at = (s) => document.querySelector(s)
        const style = (s) => getComputedStyle(at(s))
        const box = (s) => at(s).getBoundingClientRect()
        return [
          box('#shop .mv3-wrap').width,
          box('.mv3-cta-pdp').height,
          style('.mv3-cta-pdp').borderRadius,
          style('#shop [data-price=pdp] strong').fontSize,
          box('.mv3-quantity').width,
          box('.mv3-quantity').height,
          box('.mv3-quantity button').width,
        ]
      })
      assert.deepEqual(metrics, [
        phone ? 358 : width === 1440 ? 1080 : 1440,
        phone ? 48 : 56,
        '6px',
        phone ? '24px' : '28px',
        136,
        46,
        44,
      ])
    })
    await check('review annotations + info + directory', async () => {
      const toggle = () => btn(page, /(隐藏|显示).*标注/)
      const initial = await toggle().innerText()
      const labels = () => page.getByText('创新组件', { exact: true }).filter({ visible: true }).count()
      if (initial.includes('显示')) await toggle().click()
      assert.equal(await labels(), 6)
      await toggle().click()
      assert.equal(await labels(), 0)
      await toggle().click()
      if (initial.includes('显示')) await toggle().click()
      await btn(page, /^(评审)?说明$/).click()
      await dialog.waitFor()
      await text(dialog, /评审|组件|示意/)
      await close()
      await btn(page, /模块目录/).click()
      await dialog.waitFor()
      const entries = dialog.locator('button:not(.mv3-dialog-close), a[href^="#"]').filter({ visible: true })
      assert.equal(await entries.count(), 14)
      await entries.last().click()
      await dialog.waitFor({ state: 'hidden' })
      await jump('faq')
    })
    await check('store search + navigation', async () => {
      const header = page.locator('.mv3-store-header')
      await btn(header, /search/i).click()
      await dialog.waitFor()
      await dialog.locator('input').first().fill('Compare')
      await dialog
        .locator('.mv3-store-results')
        .getByText(/Compare/i)
        .first()
        .click()
      await dialog.waitFor({ state: 'hidden' })
      await jump('compare')
      if (phone) {
        await header.locator('.mv3-store-menu').click()
        await dialog.waitFor()
        await close()
      }
    })
    await check('7 image pager + keyboard + loop', async () => {
      const s = section('shop'),
        marks = s.locator('.mv3-page:visible')
      assert.equal(await marks.count(), 7)
      await selected(marks.first())
      await marks.nth(2).click()
      await selected(marks.nth(2))
      await marks.nth(2).press('End')
      await selected(marks.last())
      await marks.last().press('ArrowRight')
      await selected(marks.first())
      const thumbs = s.locator('button[aria-label^="View image "]:not(.mv3-page):visible')
      if (await thumbs.count()) {
        assert.equal(await thumbs.count(), 7)
        await thumbs.last().click()
        await selected(marks.last())
        await marks.first().click()
        await selected(thumbs.first())
      }
    })
    await check('keyboard focus follows the photo in the gallery and after preview', async () => {
      const current = page.locator('.rs-slides [role=group][aria-hidden=false] [role=button]')
      const marks = page.locator('#shop .mv3-page:visible')
      await current.focus()
      for (const preview of [true, false]) {
        for (const [key, index] of [
          ['ArrowRight', 1],
          ['ArrowLeft', 0],
        ]) {
          if (preview) {
            await page.keyboard.press('Enter')
            await dialog.waitFor()
          }
          await page.keyboard.press(key)
          await selected(marks.nth(index))
          if (preview) {
            assert(
              await current
                .locator('img')
                .evaluate((img) => img.src === document.querySelector('dialog[open] img')?.src),
            )
            await close()
          }
          await focused(current)
        }
      }
    })
    await check('full-size dimension drawings match specifications; superseded assets removed', async () => {
      const open = ['60.6 × 29.5 × 28.3 in', '1540 × 750 × 720 mm']
      const both = [...open, '60.6 × 29.5 × 12.4 in', '1540 × 750 × 315 mm']
      const spec = (await section('spec').innerText()).replace(/\s+/g, ' ')
      for (const size of both) assert(spec.includes(size), size)
      const keys = await page
        .locator('#rs3-media')
        .evaluate((el) => Object.keys(JSON.parse(el.textContent).images))
      for (const key of ['115', '145']) assert(!keys.includes(key), 'Stale media ' + key)
      const drawing = async (trigger, sizes) => {
        await trigger.click()
        const src = await dialog.locator('img').evaluate(async (img) => {
          await img.decode()
          return img.src
        })
        assert(/^data:image\/svg\+xml(?:;[^,]*)?,/.test(src))
        const svg = decodeURIComponent(src.slice(src.indexOf(',') + 1))
        assert(svg.includes('<svg'))
        for (const size of sizes) assert(svg.includes(size), size)
        await close()
      }
      await page.locator('#shop .mv3-page:visible').nth(6).click()
      await drawing(btn(section('shop'), 'Enlarge product image'), open)
      await drawing(section('original').locator('[role=button][aria-haspopup=dialog]').nth(1), both)
    })
    await check('quantity + add twice + bag total + reset', async () => {
      const s = section('shop'),
        add = btn(s, /add to (cart|bag)/i),
        open = btn(page.locator('.mv3-store-header'), /bag|cart/i)
      const inc = btn(s, /increase|加一|增加/i),
        dec = btn(s, /decrease|减少/i)
      assert(await dec.isDisabled())
      await inc.click()
      await add.click()
      await dialog.waitFor()
      assert.match(reprice(await dialog.innerText()), /\$719\.98/)
      await btn(dialog, /continue browsing/i).click()
      await dialog.waitFor({ state: 'hidden' })
      await dec.click()
      await add.click()
      await dialog.waitFor()
      assert.match(reprice(await dialog.innerText()), /\$1079\.97/)
      await close()
      await open.click()
      await dialog.waitFor()
      assert.match(reprice(await dialog.innerText()), /\$1079\.97/)
      await btn(dialog, /clear bag/i).press('Enter')
      await text(dialog, /empty/i)
      await focused(btn(dialog, /continue browsing/i))
      await close()
      await focused(open)
    })
    await check('price and quantity in the sticky bar', async () => {
      await section('shop').evaluate((el) => el.scrollIntoView())
      await btn(section('shop'), 'Increase').click()
      await section('stroke').evaluate((el) => el.scrollIntoView())
      const dock = page.locator('.rs-dock')
      await dock.waitFor()
      assert(reprice(await dock.innerText()).includes('$719.98'))
      await btn(dock, 'Add to cart').click()
      await dialog.waitFor()
      assert(reprice(await dialog.innerText()).includes('$719.98'))
      await close()
      assert(await btn(dock, 'Add to cart').evaluate((el) => document.activeElement === el))
    })
    await check('01 stroke paths + motion stop', async () => {
      const s = section('stroke')
      for (const [label, pattern] of [
        ['Alternate', /other returns/i],
        ['Single', /one handle still/i],
        ['Bar', /parallel paths/i],
        ['Together', /both handles/i],
      ]) {
        await choose(s, label)
        await text(s, pattern)
      }
      const play = btn(s, /Play motion/i),
        pause = btn(s, /Pause motion/i)
      await play.click()
      await pause.click()
      await play.waitFor()
    })
    await check('3 image hotspots + Escape', async () => {
      const s = section('detail'),
        pins = s.locator('.mv3-hotspot-pin')
      assert.equal(await pins.count(), 3)
      for (let i = 0; i < 3; i++) {
        const pin = pins.nth(i)
        if ((await pin.getAttribute('aria-expanded')) !== 'true') await pin.click()
        const detail = s.locator('.mv3-hotspot-detail')
        await detail.waitFor()
        const frame = await s.locator('.mv3-hotspot-photo img').boundingBox()
        const r = await pin.boundingBox()
        assert(Math.abs(r.x + r.width / 2 - frame.x - frame.width * [0.88, 0.41, 0.8][i]) <= 1)
        assert(Math.abs(r.y + r.height / 2 - frame.y - frame.height * [0.38, 0.58, 0.58][i]) <= 1)
        assert((await detail.innerText()).includes(await pin.getAttribute('aria-label')))
        await page.keyboard.press('Escape')
        await detail.waitFor({ state: 'hidden' })
      }
    })
    await check('02 room 3×6 feet + rotation + folded dimensions', async () => {
      const s = section('room')
      await fill(s, /room width/i, 3)
      await fill(s, /room length/i, 6)
      await text(s, /frame fits/i)
      await btn(s, /rotate/i).click()
      await text(s, /outside the room/i)
      await btn(s, /rotate/i).click()
      await choose(s, 'Rowing')
      await text(s, /28\.3/)
      await choose(s, 'Folded')
      await text(s, /12\.4/)
      await text(s, /height only/i)
    })
    await check('02 room length and rotated width straddle 1540 mm without rounding', async () => {
      const s = section('room')
      await choose(s, 'Frame')
      await fill(s, /room width/i, 8)
      for (const commit of ['Enter', 'Tab']) {
        for (const length of [5, 5.3, 6, 5.05, 5.06]) {
          await fill(s, /room length/i, length, commit)
          await text(s, length * 304.8 < 1540 ? /outside the room/i : /frame fits/i)
        }
      }
      await fill(s, /room length/i, 5)
      await btn(s, /rotate/i).click()
      await text(s, /frame fits/i)
      await fill(s, /room width/i, 5.05, 'Tab')
      await text(s, /outside the room/i)
      await fill(s, /room width/i, 5.06)
      await text(s, /frame fits/i)
    })
    await check('03 weight limit on Enter and blur', async () => {
      const s = section('fit')
      for (const commit of ['Enter', 'Tab']) {
        for (const weight of [350, 350.4, 350.5, 351, 350.01]) {
          await fill(s, /weight/i, weight, commit)
          await text(s, weight > 350 ? /over the weight limit/i : /within the published range/i)
        }
      }
      await fill(s, /weight/i, 165)
    })
    await check('03 personal fit boundaries', async () => {
      const s = section('fit')
      await text(s, /within the published range/i)
      const track = s.getByRole('slider')
      await track.evaluate((el) => el.scrollIntoView({ block: 'center' }))
      const box = await track.boundingBox()
      assert(box.width >= 200 && box.height >= 44)
      await page.mouse.click(box.x + box.width * 0.85, box.y + box.height / 2)
      assert(Number(await track.getAttribute('aria-valuenow')) > 78)
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
      await fill(s, /weight/i, 350)
      await text(s, /within the published range/i)
      await fill(s, /weight/i, 351)
      await text(s, /over the weight limit/i)
      await slider(s, /height/i, 'Home', 54)
      await text(s, /outside the recommended/i)
      await fill(s, /weight/i, 165)
      for (let n = 55; n <= 59; n++) await slider(s, /height/i, 'ArrowRight', n)
      await text(s, /within the published range/i)
      await slider(s, /height/i, 'End', 84)
      await text(s, /outside the recommended/i)
    })
    await check('04 resistance + tempo persistence, no audio', async () => {
      const s = section('res')
      await slider(s, /resistance setting/i, 'ArrowRight', 9)
      await slider(s, /stroke rate/i, 'End', 34)
      await choose(s, 'Air')
      await text(s, /fan drag/i)
      await choose(s, 'Water')
      await text(s, /water resistance/i)
      await choose(s, 'Magnetic')
      await text(s, /9\s*\/\s*16/)
      await text(s, /34\s*SPM/i)
      await btn(s, /play sound/i).waitFor()
    })
    await check('05 metrics + screens + compatibility', async () => {
      const s = section('display'),
        cycle = btn(s, /cycle metric/i)
      await text(s, /08:42/)
      await cycle.click()
      await text(s, /2:25/)
      await choose(s, 'Tablet')
      await text(s, /own tablet/i)
      await choose(s, 'App')
      await text(s, /Kinomap/i)
      await choose(s, 'LCD')
      await text(s, /2:25/)
      await cycle.click()
      await text(s, /65 kcal/i)
      await cycle.click()
      await text(s, /08:42/)
      const select = s.getByRole('combobox')
      for (const [option, result] of [
        [/connect a workout app/i, /OS requirements/i],
        [/watch shows/i, /device for streaming/i],
        [/track strokes/i, /count and rate/i],
      ]) {
        await select.click()
        await page.getByRole('option', { name: option }).click()
        await text(s, result)
      }
    })
    await check('06 compare + return to purchase', async () => {
      const s = section('compare')
      await choose(s, 'Video')
      await text(s, /rotating screen/i)
      await choose(s, 'Budget')
      await text(s, /\$140/)
      assert(reprice(await s.innerText()).includes('$499.99'))
      await choose(s, 'Strokes')
      await text(s, /alternating/i)
      await s
        .getByText(/Choose RS3/i)
        .first()
        .click()
      await jump('shop')
    })
    await check('reviews + multiple open FAQ panels', async () => {
      const r = section('reviews')
      await choose(r, 'Setup')
      await text(r, /half an hour/i)
      await choose(r, 'Support')
      await text(r, /two weeks/i)
      await choose(r, 'Motion')
      await text(r, /independent handles/i)
      const faq = section('faq').locator('button[aria-expanded]')
      assert.equal(await faq.count(), 5)
      await faq.first().click()
      await faq.last().click()
      for (const b of [faq.first(), faq.last()]) assert.equal(await b.getAttribute('aria-expanded'), 'true')
      await text(section('faq'), /12\.4 inches/i)
      await faq.last().click()
      await faq.first().click()
    })
    if (phone)
      await check('390×568 single scroll skips CTA; dock and Change quantity remain usable', async () => {
        await page.setViewportSize({ width, height: 568 })
        await page.goto(pathToFileURL(input).href + '?viewport=390x568')
        await page.evaluate(() => document.fonts.ready)
        const dock = page.locator('.rs-dock')
        const actions = page.locator('#shop .rs-actions')
        assert((await actions.boundingBox()).y > 568)
        assert.equal(await page.evaluate(() => scrollY), 0)
        assert(!(await dock.isVisible()))
        await page.evaluate(() => scrollTo({ top: 776, behavior: 'instant' }))
        await dock.waitFor()
        assert.equal(await page.evaluate(() => scrollY), 776)
        await btn(dock, 'Add to cart').click()
        await dialog.waitFor()
        assert(reprice(await dialog.innerText()).includes('$359.99'))
        await close()
        await dock.locator('[aria-label^="Change quantity"]').click()
        await dock.waitFor({ state: 'hidden' })
        const quantity = section('shop').getByRole('spinbutton', { name: 'Quantity' })
        await focused(quantity)
        const box = await quantity.boundingBox()
        assert(box.y >= 0 && box.y + box.height <= 568)
        assert(
          await quantity.evaluate((el) => {
            const r = el.getBoundingClientRect()
            return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === el
          }),
        )
      })
    await check('no client errors, external traffic, or media playback', async () => {
      assert.deepEqual(jsErrors, [])
      assert.deepEqual(blocked, [])
      assert.equal(await page.evaluate(() => window.__attempts), 0)
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
    })
  } finally {
    await context.close()
  }
}
;(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  try {
    await Promise.all([390, 1440, 1920].map((width) => run(browser, width)))
  } finally {
    await browser.close()
  }
  if (failures.length) {
    console.error('Failures:', failures)
    process.exitCode = 1
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
