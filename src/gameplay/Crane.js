import { gameState as g, save } from '../core/GameState.js'
import { CFG, clamp, smooth, mix, binAt } from '../core/Constants.js'
import { eventBus as bus } from '../core/EventBus.js'

export function grab(i) {
  if (g.held || !['ready', 'play'].includes(g.mode)) return
  const p = g.parts[i]
  if (!p || p.refill > 0) return
  g.mode = 'play'
  g.held = { p, phase: 'reach', t: 0, from: { ...g.arm }, x: p.x, z: p.z, drop: false }
  g.focus = i
  bus.emit('crane:start')
}
function aim({ x, z }) {
  let h = g.held
  if (!h || h.drop || g.mode !== 'play') return
  h.x = clamp(x, -4.55, 4.55)
  h.z = clamp(z, -4, 5.9)
}
export function release(x, z) {
  const h = g.held
  if (!h || h.drop || g.mode !== 'play') return
  aim({ x, z })
  h.drop = true
  h.bin = binAt(h.x, h.z)
  h.precise = h.bin && Math.hypot(x - h.bin.x, z - h.bin.z) < CFG.center
}
bus
  .on('input:grab', grab)
  .on('input:aim', aim)
  .on('input:drop', (p) => release(p.x, p.z))

function land(h) {
  const p = h.p,
    ok = h.bin?.i === p.kind
  const bonus = p.i === g.bonus && ok
  let points = 0
  if (ok) {
    g.combo++
    g.peak = Math.max(g.combo, g.peak)
    g.chain = CFG.chain
    points = 100 * Math.min(g.combo, CFG.max) + (bonus ? 150 : 0) + (h.precise ? 50 : 0)
    g.score += points
    g.sorted++
    if (g.score > g.best) save('best', (g.best = g.score))
    if (bonus) g.bonus = (p.i + 5 + (g.sorted % 3)) % 9
    g.seed = (g.seed * 16807) % 2147483647
    p.kind = (p.kind + 1 + (g.seed % 2)) % 3
    p.refill = CFG.refill
    g.held = null
  } else {
    g.chain = g.combo = 0
    h.phase = 'return'
    h.from = { ...p }
    h.t = 0
  }
  g.feedback = {
    x: p.x,
    z: p.z,
    time: 1,
    points,
    tag: ok ? (bonus ? 'gold' : h.precise ? 'center' : 'good') : h.bin ? 'wrong' : 'miss',
  }
  bus.emit('crane:land', g.feedback)
}
function update(dt) {
  g.elapsed += dt
  g.left = Math.max(0, CFG.duration - g.elapsed)
  if (g.left < 1e-8) {
    g.left = 0
    g.mode = 'over'
    bus.emit('game:over')
    return
  }
  const h = g.held,
    a = g.arm
  if (g.chain > 0 && (g.chain -= dt) <= 0) g.chain = g.combo = 0
  if (g.feedback && (g.feedback.time -= dt) <= 0) g.feedback = null
  for (const p of g.parts) {
    if (h?.p === p) continue
    p.refill = Math.max(0, p.refill - dt)
    p.x =
      3 * ((p.i % 3) - 1) + 0.46 * Math.sin(g.elapsed * (1 + g.elapsed / 80)) * (p.i % 6 < 3 ? 1 : -1)
    p.z = Math.floor(p.i / 3) * 2.46 - 3.65
    p.y = 0
  }
  if (!h) {
    a.y += (2.1 - a.y) * dt * 6
    a.z += (-4.7 - a.z) * dt * 6
    a.x += -a.x * dt * 6
    a.tilt *= Math.exp(-dt * 5)
    return
  }
  h.t += dt
  const p = h.p,
    f = h.from
  if (h.phase === 'reach') {
    const t = smooth(Math.min(h.t / CFG.travel, 1))
    a.x = mix(f.x, p.x, t)
    a.z = mix(f.z, p.z, t)
    a.y = mix(f.y, 1, t) + 0.7 * Math.sin(t * Math.PI)
    if (t === 1) {
      h.home = { ...p }
      h.phase = 'swing'
      h.t = 0
      bus.emit('crane:lift')
    }
  } else if (h.phase === 'swing') {
    const t = smooth(Math.min(h.t / CFG.lift, 1))
    a.y = mix(1, CFG.hover, t)
    const dx = h.x - a.x,
      dz = h.z - a.z
    const ratio = 1 - Math.exp(-dt * 17 * t)
    a.x += dx * ratio
    a.z += dz * ratio
    a.speed += (-a.tilt * 135 - a.speed * 13 + clamp(dx, -2, 2) * 21) * dt
    a.tilt += a.speed * dt
    Object.assign(p, { x: a.x - a.tilt * 0.65, z: a.z, y: a.y - 1 })
    if (h.drop && t === 1 && Math.hypot(dx, dz) < 0.38) {
      h.phase = 'fall'
      h.from = { ...p }
      h.t = 0
      bus.emit('crane:release')
    }
  } else if (h.phase === 'fall') {
    const t = Math.min(h.t / CFG.fall, 1)
    p.y = mix(f.y, h.bin?.i === p.kind ? -0.38 : 0.18, t * t)
    p.x = mix(f.x, h.bin?.x ?? h.x, smooth(t))
    p.z = mix(f.z, h.bin?.z ?? h.z, smooth(t))
    if (t === 1) land(h)
  } else {
    const t = Math.min(h.t / CFG.back, 1)
    p.x = mix(f.x, h.home.x, smooth(t))
    p.z = mix(f.z, h.home.z, smooth(t))
    p.y = mix(f.y, 0, t) + 2.25 * Math.sin(t * Math.PI)
    if (t === 1) g.held = null
  }
}
export function step(seconds) {
  while (seconds > 1e-10 && g.mode === 'play') {
    const dt = Math.min(CFG.step, seconds)
    update(dt)
    seconds -= dt
  }
}
