import { eventBus as bus } from '../core/EventBus.js'
import { gameState as g } from '../core/GameState.js'
// Short one-shot electromagnetic and impact sounds only.
export function sound() {
  let ctx
  function ping(hz, end, time, type = 'sine', vol = 0.09) {
    if (!ctx || g.muted) return
    const o = ctx.createOscillator(),
      v = ctx.createGain(),
      now = ctx.currentTime
    o.type = type
    o.frequency.value = hz
    o.frequency.exponentialRampToValueAtTime(end, now + time)
    v.gain.setValueAtTime(vol, now)
    v.gain.exponentialRampToValueAtTime(0.0001, now + time)
    o.connect(v).connect(ctx.destination)
    o.start()
    o.stop(now + time)
  }
  bus.on('crane:start', () => {
    if (!window.AudioContext || g.muted) return
    ctx ??= new AudioContext()
    ctx.resume().catch(() => {})
    ping(100, 510, 0.24, 'triangle')
  })
  bus.on('crane:lift', () => ping(350, 90, 0.105, 'square', 0.045))
  bus.on('crane:release', () => ping(560, 130, 0.18))
  bus.on('crane:land', (f) =>
    f.points ? ping(690 + Math.min(5, g.combo) * 80, 1800, 0.32) : ping(170, 55, 0.43, 'triangle', 0.19),
  )
  bus.on('game:over', () => ping(400, 60, 0.75, 'triangle', 0.15))
}
