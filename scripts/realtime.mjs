import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const b = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const p = await b.newPage({ viewport: { width: 360, height: 640 }, hasTouch: true, isMobile: true })
  await p.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('test unavailable')
      },
    })
  })
  await p.goto('http://127.0.0.1:4182/index.html')
  const state = () => p.evaluate(() => JSON.parse(render_game_to_text()))
  await p.waitForFunction(() => window.render_game_to_text)
  await p.tap('#globe')
  await p.tap('#ru')
  assert.equal((await state()).lang, 'ru')
  await p.tap('#mute')
  assert.ok((await state()).muted)
  await p.evaluate(() => {
    document.addEventListener('pointerdown', () => (window.begin = performance.now()), { once: true })
    const observer = new MutationObserver(() => {
      if (!document.querySelector('#modal').hidden) window.finish = performance.now()
    })
    observer.observe(document.querySelector('#modal'), { attributes: true, attributeFilter: ['hidden'] })
  })
  const { parts, bins } = await state()
  const tap = ({ x, y }) => p.touchscreen.tap(x, y)
  await tap(parts[4].screen)
  await tap(bins[1])
  await p.waitForFunction(() => window.finish, {}, { timeout: 110000 })
  const elapsed = await p.evaluate(() => window.finish - window.begin)
  console.log('actual round ms', elapsed, 'score', (await state()).score)
  assert.equal((await state()).mode, 'over')
  assert.equal((await state()).score, 300)
  assert.ok(elapsed >= 89900 && elapsed < 93000)
  await p.screenshot({ path: 'artifacts/realtime.png' })
} finally {
  await b.close()
}
