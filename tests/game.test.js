import test from 'node:test'
import assert from 'node:assert/strict'
import { gameState as g } from '../src/core/GameState.js'
import { grab, release, step } from '../src/gameplay/Crane.js'
import { BINS } from '../src/core/Constants.js'

test('clock, capture queue, mistakes and restart', () => {
  g.reset()
  step(15)
  assert.equal(g.left, 90)
  for (const [i, ok] of [
    [0, true],
    [1, true],
    [2, false],
  ]) {
    const p = g.parts[i],
      bin = BINS[(p.kind + Number(!ok)) % 3]
    grab(i)
    release(bin.x, bin.z)
    step(1.45)
    assert.equal(g.combo, ok ? i + 1 : 0)
    assert.equal(g.held, null)
  }
  assert.equal(g.sorted, 2)
  assert.ok(g.score >= 200)
  step(90)
  assert.equal(g.mode, 'over')
  grab(0)
  assert.equal(g.held, null)
  const best = g.best
  g.reset()
  assert.equal(g.score, 0)
  assert.equal(g.best, best)
  assert.ok(best > 0)
})

import { en, ru } from '../src/ui/locale.js'
test('locale parity', () => {
  assert.deepEqual(Object.keys(en).sort(), Object.keys(ru).sort())
  for (const key of Object.keys(en)) assert.ok(en[key] && ru[key])
})
test('bonus, precision, streak cap, expiry, pause, buzzer', () => {
  g.reset()
  for (let i = 0; i < 8; i++) {
    const p = g.parts[g.bonus],
      b = BINS[p.kind]
    const score = g.score
    grab(p.i)
    release(b.x + (i === 0 ? 1 : 0), b.z)
    step(1.1)
    assert.equal(g.score - score, Math.min(5, i + 1) * 100 + 150 + (i === 0 ? 0 : 50))
  }
  g.mode = 'pause'
  const t = g.left
  step(60)
  assert.equal(g.left, t)
  g.mode = 'play'
  step(4)
  assert.equal(g.combo, 0)
  step(g.left - 0.2)
  const score = g.score
  grab(0)
  const b = BINS[g.parts[0].kind]
  release(b.x, b.z)
  step(1)
  assert.equal(g.score, score)
  assert.equal(g.left, 0)
  assert.equal(g.mode, 'over')
})
