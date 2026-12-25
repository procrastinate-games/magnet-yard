import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import fs from 'node:fs'
import { once } from 'node:events'
import path from 'node:path'

fs.mkdirSync('artifacts/qa', { recursive: true })
const server = createServer((req, res) => {
  const file = path.resolve('.' + req.url)
  if (
    !file.startsWith(path.resolve('dist') + '/') &&
    file !== path.resolve('artifacts/Magnet-Yard.html')
  ) {
    res.writeHead(404).end()
    return
  }
  res.setHeader(
    'content-type',
    { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css' }[path.extname(file)] ||
      'application/octet-stream',
  )
  res.end(fs.readFileSync(file))
}).listen(0, '127.0.0.1')
await once(server, 'listening')
const host = 'http://127.0.0.1:' + server.address().port
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  for (const [width, height, file] of [
    [360, 720, 'artifacts/Magnet-Yard.html'],
    [360, 640, 'dist/index.html'],
    [960, 660, 'dist/index.html'],
  ]) {
    const mobile = width === 360
    const p = await browser.newPage({
      viewport: { width, height },
      hasTouch: mobile,
      isMobile: mobile,
      locale: 'ru-RU',
    })
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    const requests = []
    p.on('request', (r) => {
      if (r.url().startsWith('http')) requests.push(r.url())
    })
    const state = () => p.evaluate(() => JSON.parse(window.render_game_to_text()))
    const shot = async (label) => p.screenshot({ path: 'artifacts/qa/' + height + '-' + label + '.png' })
    const press = async (id) => (mobile ? p.tap('#' + id) : p.click('#' + id))
    const tick = async (ms) => p.evaluate((ms) => window.advanceTime(ms), ms)
    const tap = async ({ x, y }) => (mobile ? p.touchscreen.tap(x, y) : p.mouse.click(x, y))
    await p.goto(host + '/' + file)
    await p.waitForFunction(() => window.render_game_to_text)
    await p.evaluate(() => document.fonts.ready)
    assert.equal(await p.evaluate(() => !!document.querySelector('canvas').getContext('webgl2')), true)
    let s = await state()
    assert.equal(s.mode, 'ready')
    assert.equal(s.lang, 'en')
    assert.equal(s.left, 90)
    if (file.includes('html') && file.includes('artifacts')) assert.equal(requests.length, 1)
    await shot('ready')
    if (!mobile) {
      await p.focus('#globe')
      await p.keyboard.press('Enter')
    } else await press('globe')
    await press('ru')
    assert.equal((await state()).lang, 'ru')
    await shot('ru')
    await p.reload()
    await p.waitForFunction(() => window.render_game_to_text)
    assert.equal((await state()).lang, 'ru')
    const part = s.parts[4].screen,
      bin = s.bins[1]
    if (mobile) {
      const cdp = await p.context().newCDPSession(p)
      const touch = (type, point) =>
        cdp.send('Input.dispatchTouchEvent', { type, touchPoints: point ? [point] : [] })
      await touch('touchStart', part)
      await touch('touchMove', bin)
      await touch('touchEnd')
    } else {
      await p.mouse.move(part.x, part.y)
      await p.mouse.down()
      await p.mouse.move(bin.x, bin.y, { steps: 3 })
      await p.mouse.up()
    }
    await tick(1150)
    s = await state()
    console.log(
      width,
      height,
      file,
      'WebGL2',
      s.calls,
      'draws',
      s.triangles,
      'triangles, score',
      s.score,
    )
    assert.equal(s.score, 300)
    assert.equal(s.sorted, 1)
    await press('pause')
    s = await state()
    assert.equal(s.mode, 'pause')
    await press('globe')
    await shot('pause')
    await press('en')
    await tick(2000)
    assert.equal((await state()).left, s.left)
    await press('again')
    s = await state()
    const item = s.parts[2]
    await tap(item.screen)
    await tick(485)
    assert.equal((await state()).held.p.i, 2)
    await shot('holding')
    await tap(s.bins[item.kind])
    await tick(1000)
    s = await state()
    assert.equal(s.sorted, 2)
    await tap(s.parts[0].screen)
    await tap(s.bins[2])
    await tick(1550)
    assert.equal((await state()).combo, 0)
    assert.equal((await state()).sorted, 2)
    if (!mobile) {
      await p.keyboard.press('ArrowRight')
      await p.keyboard.press('Space')
      await p.keyboard.press('ArrowLeft')
      await p.keyboard.press('Space')
      await tick(1260)
      assert.equal((await state()).sorted, 3)
    }
    await tick(90000)
    s = await state()
    assert.equal(s.mode, 'over')
    await shot('end')
    await press('again')
    assert.equal((await state()).mode, 'play')
    assert.equal((await state()).score, 0)
    await p.reload()
    await p.waitForFunction(() => window.render_game_to_text)
    assert.equal((await state()).best, s.score)
    assert.equal((await state()).lang, 'en')
    if (mobile) {
      await p.setViewportSize({ width: 640, height: 360 })
      await press('globe')
      await press('ru')
      await tap((await state()).parts[0].screen)
      await tick(550)
      await shot('landscape')
      await tap((await state()).bins[1])
      await tick(1150)
      assert.equal((await state()).sorted, 1)
    }
    assert.deepEqual(errors, [])
    await p.close()
    console.log('passed', width, height)
  }
} finally {
  await browser.close()
  server.close()
}
