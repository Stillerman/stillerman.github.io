// Run with playwright-core, Chrome and Playwright WebKit. Pass browser and site root as arguments.
const pw = require('playwright-core'),
  assert = require('node:assert/strict')
const engine = process.argv[2] || 'chromium',
  base = process.argv[3] || 'http://127.0.0.1:8080/'
;(async () => {
  const b = await pw[engine].launch(engine === 'chromium' ? { channel: 'chrome' } : {})
  const size = (width, height) => ({ width, height })
  const wide = engine === 'webkit',
    normal = process.env.MOTION === '1'
  const portrait = wide ? size(375, 630) : size(360, 740)
  const p = await b.newPage({
    ...pw.devices[wide ? 'iPhone 13' : 'Pixel 5'],
    viewport: portrait,
    deviceScaleFactor: 2,
    reducedMotion: normal ? 'no-preference' : 'reduce',
  })
  const errors = []
  p.setDefaultTimeout(6000)
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.log(e.message)
  })
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url() + ' ' + r.status())
  })
  const snap = async (n) => p.screenshot({ path: engine + '-' + n + '.png', scale: 'css' })
  const tap = (a, scope = '') =>
    p
      .locator(scope + ' [data-a="' + a + '"]:visible:enabled')
      .first()
      .tap()
  const state = () => p.evaluate(() => s)
  const ready = () => p.waitForFunction(() => !busy, null, { timeout: 20000 })
  const wait = (ms) => p.waitForTimeout(ms)
  const aim = async (i, line = false) => {
    await p.touchscreen.tap(
      ...(await p.evaluate(
        ([t, line]) => {
          const [x, y] = line ? port(t) : xy(t),
            r = canvas.getBoundingClientRect()
          return [r.x + (x * r.width) / 1600, r.y + (y * r.height) / 900]
        },
        [i, line],
      )),
    )
  }
  const play = async (idx, i, line = false) => {
    await tap('select ' + idx)
    await aim(i, line)
    assert.equal(await p.evaluate(() => target), i)
    await tap('play', '#guide')
    await ready()
  }
  try {
    await p.goto(base)
    await p.tap('#fireline')
    await p.waitForSelector('.titleType')
    assert.equal(await p.evaluate(() => innerWidth), portrait.width)
    await tap('campaign')
    await tap('launch')
    await wait(700)
    await p.tap('#brief')
    await p.tap('[data-touch=done]')
    await p.locator('[data-part]:visible').first().tap()
    await p.tap('[data-touch=done]')
    await aim(await p.evaluate(() => s.b.fire.findIndex((v) => v > 0)))
    await p.tap('[data-touch=done]')
    await tap('select 1')
    await p.tap('[data-touch=detail]')
    await p.tap('[data-touch=done]')
    await tap('play', '#guide')
    await ready()
    assert((await state()).b.keep)
    await wait(560)
    await tap('end')
    if (normal) {
      await wait(550)
      await snap('fires')
    }
    await ready()
    await wait(650)
    const saved = await state()
    assert.equal(saved.b.hand.length, 9)
    await p.locator('#hand .card').last().tap()
    await snap('nine')
    if (await p.locator('#touchSheet[open]').count()) await p.tap('[data-touch=done]')
    await p.reload()
    await p.waitForSelector('#hand')
    assert.deepEqual(await state(), saved)
    await tap('menu')
    await p.tap('#modal a[href="/"]')
    await p.tap('#fireline')
    await p.waitForSelector('#hand')
    assert.deepEqual(await state(), saved)
    console.log(engine, 'touch launch, inspection, play, nine-card hand, reload and resume passed')
    await tap('menu')
    await tap('school')
    await wait(700)
    await tap('select 0')
    await aim(7, true)
    assert.equal(await p.evaluate(() => preview.chain), 1)
    await snap('lesson')
    await p.setViewportSize(size(780, 350))
    await wait(330)
    await tap('reverse', '#guide')
    assert.equal(await p.evaluate(() => preview.chain), 3)
    await snap('reverse')
    await tap('play', '#guide')
    await ready()
    if (!wide) {
      await p.setViewportSize(portrait)
      await wait(350)
    }
    await play(0, 18)
    await play(0, 23)
    await tap('end')
    await ready()
    assert.equal((await state()).b.energy, 3)
    await play(0, 18)
    await play(2, 2, true)
    await play(4, 24)
    await play(4, 9, true)
    assert.equal((await state()).screen, 'reward')
    await snap('reward')
    await tap('take 0')
    await p.reload()
    await p.waitForSelector('.mapWindow')
    await snap('map')
    await tap('go 2', '.right')
    assert.equal(await p.evaluate(() => forecast(s).loss), 6)
    await play(3, 6)
    assert.equal(await p.evaluate(() => forecast(s).loss), 0)
    await tap('end')
    await ready()
    assert.equal((await state()).screen, 'graduated')
    await snap('grad')
    await tap('campaign')
    assert.deepEqual(await state(), saved)
    assert.deepEqual(errors, [])
    console.log(engine, 'rotation, complete school, reward, route, graduation, return to run passed')
  } catch (e) {
    await snap('failed')
    console.log(await p.evaluate(() => document.body.innerText.slice(-400)))
    throw e
  } finally {
    await b.close()
  }
})().catch((e) => {
  console.error(e.stack.slice(0, 700))
  process.exitCode = 1
})
