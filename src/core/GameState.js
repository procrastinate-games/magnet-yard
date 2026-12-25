import { CFG } from './Constants.js'
export function read(k) {
  try {
    return localStorage.getItem(CFG.save + k)
  } catch {}
}
export function save(k, v) {
  try {
    localStorage.setItem(CFG.save + k, v)
  } catch {}
}
class GameState {
  constructor() {
    this.best = Number(read('best')) || 0
    this.lang = read('locale') === 'ru' ? 'ru' : 'en'
    this.muted = read('mute') === '1'
    this.reset()
  }
  reset(ready = true) {
    Object.assign(this, {
      mode: ready ? 'ready' : 'play',
      left: CFG.duration,
      elapsed: 0,
      score: 0,
      sorted: 0,
      combo: 0,
      chain: 0,
      peak: 0,
      bonus: 4,
      held: null,
      focus: 4,
      keys: false,
      feedback: null,
      arm: { x: 0, z: -4.7, y: 2.1, tilt: 0, speed: 0 },
      initialBest: this.best,
      seed: 323,
      parts: [1, 0, 2, 2, 1, 0, 0, 2, 1].map((kind, i) => ({
        i,
        kind,
        x: 3 * ((i % 3) - 1),
        y: 0,
        z: Math.floor(i / 3) * 2.46 - 3.65,
        refill: 0,
      })),
    })
  }
}
export const gameState = new GameState()
