import { chromium } from 'playwright-core'
import fs from 'node:fs'
import { execFileSync } from 'node:child_process'
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
const out = 'artifacts/frames'
fs.mkdirSync(out, { recursive: true })
try {
  const p = await browser.newPage({ viewport: { width: 720, height: 720 } })
  p.on('pageerror', console.error)
  await p.goto('http://127.0.0.1:4183/?capture')
  await p.waitForFunction(() => window.render_game_to_text)
  await p.evaluate(() => document.fonts.ready)
  const state = () => p.evaluate(() => JSON.parse(window.render_game_to_text()))
  const advance = (ms) => p.evaluate((ms) => window.advanceTime(ms), ms)
  const shot = async (n) => {
    await advance(1000 / 16)
    await p.screenshot({ path: out + '/' + n + '.jpg', type: 'jpeg', quality: 94 })
  }
  let n = 0
  if (!process.argv.includes('--cover')) {
    for (let i = 0; i < 11; i++) await shot(n++)
    for (const id of [4, 2, 6, 0]) {
      const { parts, bins } = await state()
      const a = parts[id].screen,
        b = bins[parts[id].kind]
      await p.mouse.move(a.x, a.y)
      await p.mouse.down()
      for (let j = 0; j < 6; j++) await shot(n++)
      for (let j = 1; j <= 9; j++) {
        const t = j / 9
        await p.mouse.move(a.x + (b.x - a.x) * t + Math.sin(t * Math.PI) * 29, a.y + (b.y - a.y) * t)
        await shot(n++)
      }
      await p.mouse.up()
      for (let j = 0; j < 13; j++) await shot(n++)
      console.log('frame', n, 'score', (await state()).score)
    }
    execFileSync('ffmpeg', [
      '-loglevel',
      'error',
      '-y',
      '-framerate',
      '16',
      '-i',
      out + '/%d.jpg',
      '-pix_fmt',
      'yuv420p',
      '-c:v',
      'libx264',
      '-movflags',
      '+faststart',
      '-crf',
      '17',
      'artifacts/Magnet-Yard-preview.mp4',
    ])
    await p.reload()
    await p.waitForFunction(() => window.render_game_to_text)
  }
  await p.setViewportSize({ width: 960, height: 756 })
  await p.waitForTimeout(300)
  await p.addStyleTag({ content: 'header,footer,#version{display:none!important}' })
  const { parts, bins } = await state()
  const a = parts[3].screen,
    b = bins[2]
  await p.mouse.move(a.x, a.y)
  await p.mouse.down()
  await advance(450)
  await p.mouse.move(b.x, b.y)
  await advance(61)
  await p.screenshot({ path: 'artifacts/cover.png', clip: { x: 0, y: 78, width: 960, height: 600 } })
  execFileSync('ffmpeg', [
    '-loglevel',
    'error',
    '-y',
    '-i',
    'artifacts/cover.png',
    '-quality',
    '94',
    'public/cover.webp',
  ])
} finally {
  await browser.close()
}
