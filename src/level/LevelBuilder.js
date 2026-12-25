import * as T from 'three'
import { add, group, box, cyl, ring, bake, shadow, finish } from './Factory.js'
import { BINS, binAt, CFG } from '../core/Constants.js'
import { gameState as g } from '../core/GameState.js'
import { eventBus as bus } from '../core/EventBus.js'

const ink = 0x172638,
  iron = 0x394b60,
  alloy = 0x8498a8,
  gold = 0xffb719,
  bright = 0xffde55,
  white = 0xfff9df,
  black = 0x0b1722
function stripes(o, x, y, z, count, step = 0.32) {
  for (let i = 0; i < count; i++)
    box(o, ink, x + (i - (count - 1) / 2) * step, y, z, step * 0.48, 0.023, 0.34).rotation.y = -0.48
}
function symbol(o, i, x, y, z, s, col) {
  if (i === 0) {
    const t = group(o, x, y, z)
    for (let j = 0; j < 3; j++) {
      const seg = group(t)
      seg.rotation.y = (j * Math.PI * 2) / 3
      box(seg, col, 0, 0, s * 0.255, s * 0.99, 0.054, s * 0.22, 0.025)
    }
  } else if (i === 1) ring(o, col, x, y, z, s * 0.405, s * 0.105)
  else box(o, col, x, y, z, s * 0.695, 0.055, s * 0.695, 0.03).rotation.y = 0.7854
}
function toy(b) {
  const o = new T.Group()
  if (b.i === 0) {
    cyl(o, b.dark, 0, 0.18, 0, 0.74, 0.34, 6)
    cyl(o, b.paint, 0, 0.51, 0, 0.83, 0.5, 6)
    cyl(o, b.edge, 0, 0.75, 0, 0.77, 0.09, 6)
    cyl(o, b.paint, 0, 0.83, 0, 0.71, 0.12, 6)
    for (let j = 0; j < 6; j++) {
      const t = group(o)
      t.rotation.y = ((j + 0.5) * Math.PI) / 3
      box(t, b.dark, 0, 0.39, 0.71, 0.24, 0.25, 0.13, 0.025)
    }
  } else if (b.i === 1) {
    cyl(o, b.dark, 0, 0.47, 0, 0.61, 0.89)
    cyl(o, b.paint, 0, 0.48, 0, 0.655, 0.73)
    for (const y of [0.13, 0.35, 0.76]) ring(o, b.edge, 0, y, 0, 0.646, 0.045)
    cyl(o, b.paint, 0, 0.88, 0, 0.65, 0.1)
    ring(o, b.dark, 0, 0.92, 0, 0.6, 0.04)
  } else {
    box(o, b.dark, 0, 0.42, 0, 1.28, 0.8, 1.25, 0.1)
    box(o, b.paint, 0, 0.61, 0, 1.32, 0.62, 1.3, 0.09)
    for (const x of [-0.54, 0.54]) {
      box(o, b.edge, x, 0.51, 0, 0.12, 0.87, 1.35, 0.04)
      for (const z of [-0.49, 0.49]) cyl(o, ink, x, 0.955, z, 0.04, 0.034, 6)
    }
    box(o, ink, 0, 0.46, 0.66, 0.48, 0.16, 0.06, 0.02)
  }
  symbol(o, b.i, 0, 0.965, 0, 0.91, white)
  bake(o)
  return o
}
function yard(o) {
  box(o, 0x344656, 0, -0.96, 0, 80, 0.5, 80)
  for (let i = -5; i <= 5; i++) {
    box(o, iron, i * 5, -0.69, 0, 0.06, 0.02, 55)
    box(o, ink, 0, -0.69, i * 4, 50, 0.02, 0.055)
  }
  for (const s of [-1, 1]) {
    for (let i = -6; i <= 6; i++) box(o, 0x61717a, 6.65 * s, -0.68, 2 * i, 0.09, 0.03, 1)
    for (let i = -3; i <= 3; i++) {
      const rack = group(o, s * (9 + Math.cos(i) * 0.45), -0.7, i * 4.6)
      rack.rotation.y = 0.12 * s + (i % 3) * 0.07
      const color = [0x28707c, 0x9f5435, 0x51637c][Math.abs(i + s + 3) % 3]
      if ((i + s + 6) % 3 === 0) {
        for (let j = 0; j < 3; j++) {
          const x = j === 0 ? -0.64 : 0.66,
            z = j === 2 ? -1 : 0.5
          cyl(rack, black, x, 0.6, z, 0.74, 1.18, 12)
          for (let k = 0; k < 3; k++) ring(rack, ink, x, 0.28 + k * 0.46, z, 0.56, 0.235, 14)
          cyl(rack, alloy, x, 1.19, z, 0.37, 0.09, 10)
          cyl(rack, black, x, 1.24, z, 0.24, 0.1, 10)
        }
      } else {
        box(rack, ink, 0.18, 0.01, 0.18, 3.8, 0.12, 4.24)
        box(rack, color, 0, 0.9, 0, 3.25, 1.8, 3.85, 0.06)
        for (let k = -4; k <= 4; k++) box(rack, color, k * 0.32, 1, 0, 0.14, 1.78, 3.98)
        for (const z of [-1.9, 1.9]) box(rack, iron, 0, 1.86, z, 3.32, 0.16, 0.18)
        for (const x of [-1.6, 1.6]) box(rack, alloy, x, 1.8, 0, 0.13, 0.2, 3.9)
      }
    }
    for (let j = -2; j <= 2; j++) {
      const x = s * 5.98,
        z = 3.35 * j + 0.48
      box(o, ink, x, -0.62, z, 0.71, 0.14, 0.71, 0.06)
      cyl(o, 0xee671b, x, -0.4, z, 0.3, 0.44, 8)
      cyl(o, white, x, -0.125, z, 0.22, 0.15, 8)
      cyl(o, 0xef7221, x, 0.08, z, 0.155, 0.27, 8)
    }
    for (let k = -2; k <= 2; k++) {
      const x = k * 2.35,
        z = 7.6 * s
      box(o, iron, x, -0.17, z, 0.18, 1.16, 0.19)
      box(o, gold, x, 0.44, z, 0.22, 0.16, 0.22)
    }
    for (const y of [-0.2, 0.25]) box(o, alloy, 0, y, 7.6 * s, 9.55, 0.09, 0.1)
  }
  // Incoming freight at the rear edge, visible on tall phones.
  for (const s of [-1, 1]) {
    const pallet = group(o, 3.8 * s, -0.62, -9.6)
    pallet.rotation.y = -0.12 * s
    box(pallet, ink, 0, 0, 0, 4, 0.2, 3.2)
    for (let i = -3; i <= 3; i++) box(pallet, 0x966d50, i * 0.56, 0.22, 0, 0.49, 0.28, 3.15)
    for (let i = -1; i <= 1; i++) {
      const tube = group(pallet, i * 0.98, 0.86, 0)
      tube.rotation.x = Math.PI / 2
      cyl(tube, 0x5c7285, 0, 0, 0, 0.46, 3.21, 12)
      cyl(tube, ink, 0, 1.61, 0, 0.37, 0.025, 12)
      for (const q of [-1, 1]) ring(tube, 0xba7c26, 0, q, 0, 0.46, 0.046, 14)
    }
    const rack = group(o, 4 * s, -0.7, 10)
    rack.rotation.y = 0.18 * s
    box(rack, ink, 0, 0.12, 0, 3.6, 0.24, 3.5)
    for (let i = 0; i < 4; i++) {
      const drum = group(rack, ((i % 2) - 0.5) * 1.62, 0, (Math.floor(i / 2) - 0.5) * 1.63)
      cyl(drum, 0x23727c, 0, 0.92, 0, 0.72, 1.62)
      for (const y of [0.6, 1.22, 1.72]) ring(drum, iron, 0, y, 0, 0.72, 0.05)
      cyl(drum, alloy, 0.32, 1.77, 0, 0.12, 0.12, 8)
    }
  }
  box(o, black, 0, -0.56, 0.42, 11.38, 0.36, 12.12, 0.15)
  box(o, iron, 0, -0.28, 0.18, 10.96, 0.5, 11.85, 0.16)
  box(o, ink, 0, -0.06, -1.23, 10, 0.08, 7.97)
  for (let i = 0; i < 3; i++) {
    const z = -3.65 + 2.46 * i
    box(o, 0x465b68, 0, -0.08, z, 9.72, 0.16, 2.38, 0.06)
    for (let j = -5; j <= 5; j++) {
      box(o, 0x526970, j * 0.876, 0.002, z, 0.025, 0.01, 2.34)
      for (const t of [-1, 1]) box(o, 0x8da099, j * 0.876 + 0.4, 0.007, z + t * 1.07, 0.27, 0.01, 0.048)
    }
    for (const x of [-4.47, 4.47])
      for (const s of [-1, 1])
        box(o, 0x9aacaa, x, 0.01, z + s * 0.14, 0.11, 0.015, 0.42).rotation.y =
          s * (i === 1 ? -0.7 : 0.7)
  }
  for (const s of [-1, 1]) {
    box(o, ink, 5.08 * s, 0.14, 0.14, 0.65, 0.4, 11.84, 0.12)
    box(o, alloy, 5.12 * s, 0.36, 0.15, 0.23, 0.12, 11.47, 0.05)
    for (let k = -5; k <= 5; k++) {
      box(o, iron, 5.12 * s, 0.44, k, 0.46, 0.11, 0.26, 0.04)
      cyl(o, alloy, 5.12 * s, 0.51, k, 0.084, 0.08, 6)
    }
    for (const z of [-5.25, 5.48]) {
      box(o, gold, 5.07 * s, 0.48, z, 0.7, 0.52, 0.86, 0.06)
      box(o, ink, 5.07 * s, 0.74, z, 0.73, 0.02, 0.28)
    }
    box(o, gold, 5.05 * s, 1.7, -5.24, 0.47, 3, 0.44, 0.06)
    box(o, iron, 5.05 * s, 2, -5, 0.24, 2.6, 0.09)
  }
  box(o, ink, 0, 3.05, -5.25, 10.83, 0.56, 0.65, 0.08)
  box(o, gold, 0, 3.25, -5.25, 10.97, 0.46, 0.72, 0.07)
  stripes(o, 0, 3.49, -5.25, 27, 0.37)
  box(o, alloy, 0, 3.13, -4.88, 10.81, 0.12, 0.08)
  box(o, gold, 0, 0.12, 6.12, 9.57, 0.29, 0.45, 0.05)
  stripes(o, 0, 0.28, 6.12, 24, 0.39)
}
function hopper(o, b) {
  const { paint: c, dark: d, edge: e, i } = b
  box(o, d, 0, 0.075, 0, 3.02, 0.16, 2.68, 0.07)
  box(o, ink, 0, 0.17, 0, 2.72, 0.15, 2.42, 0.07)
  box(o, black, 0, 0.25, 0, 2.39, 0.05, 2, 0.02)
  for (const s of [-1, 1]) {
    box(o, d, 1.38 * s, 0.54, 0, 0.23, 1.07, 2.6, 0.04)
    box(o, c, 1.38 * s, 1.07, 0, 0.25, 0.15, 2.69, 0.06)
    box(o, d, 0, 0.55, s * 1.22, 2.82, 1, 0.21)
    box(o, c, 0, 1.07, s * 1.23, 2.99, 0.18, 0.26, 0.07)
    box(o, e, 0, 1.16, s * 1.23, 2.74, 0.026, 0.057)
    box(o, c, 0.96 * s, 0.54, 1.34, 0.17, 0.91, 0.12, 0.03)
  }
  symbol(o, i, 0, 0.34, -0.24, 1.32, e)
  box(o, c, 0, 0.57, 1.38, 1.34, 0.86, 0.18, 0.07)
  const tag = group(o, 0, 0.59, 1.54)
  tag.rotation.x = 1.45
  symbol(tag, i, 0, 0, 0, 0.57, white)
}
function magnet(o) {
  cyl(o, ink, 0, 0.07, 0, 0.75, 0.22)
  cyl(o, gold, 0, 0.31, 0, 0.82, 0.39)
  for (let i = 0; i < 12; i++) {
    const n = group(o)
    n.rotation.y = (i * Math.PI) / 6
    box(n, ink, 0, 0.32, 0.808, 0.19, 0.37, 0.05).rotation.z = -0.42
  }
  cyl(o, bright, 0, 0.55, 0, 0.77, 0.13)
  cyl(o, iron, 0, 0.69, 0, 0.58, 0.17)
  cyl(o, ink, 0, 0.82, 0, 0.4, 0.18)
  ring(o, 0x42ffef, 0, 0.82, 0, 0.43, 0.045)
  box(o, gold, 0, 1, 0, 0.52, 0.45, 0.46, 0.08)
  cyl(o, alloy, 0, 1, 0.245, 0.14, 0.12, 8).rotation.x = Math.PI / 2
}
export class LevelBuilder {
  constructor(scene) {
    const base = group(scene)
    yard(base)
    bake(base)
    this.bins = BINS.map((b) => {
      const o = group(scene, b.x, 0, b.z)
      hopper(o, b)
      bake(o)
      shadow(o, 4.3, 4)
      return o
    })
    const models = BINS.map(toy)
    this.scrap = g.parts.map(() => {
      const o = group(scene)
      return { o, models: models.map((m) => add(o, m.clone())), shade: shadow(scene, 2.55, 2.38) }
    })
    this.magnet = group(scene)
    magnet(this.magnet)
    bake(this.magnet)
    this.car = group(scene)
    box(this.car, ink, 0, 0, 0, 1.83, 0.77, 1.05, 0.14)
    box(this.car, gold, 0, 0.11, 0.1, 1.62, 0.76, 1.16, 0.12)
    for (const x of [-0.51, 0, 0.51]) box(this.car, ink, x, 0.5, 0.1, 0.17, 0.04, 0.52)
    bake(this.car)
    this.rope = group(scene)
    for (const x of [-0.13, 0.13]) cyl(this.rope, ink, x, 0.5, 0, 0.046, 1, 8)
    bake(this.rope)
    this.glow = group(scene)
    ring(this.glow, bright, 0, 0, 0, 1.02, 0.062)
    for (let i = 0; i < 8; i++) {
      let m = group(this.glow)
      m.rotation.y = (i * Math.PI) / 4
      box(m, bright, 0, 0, 1.18, 0.08, 0.05, 0.16)
    }
    bake(this.glow)
    this.badges = BINS.map((b) => {
      const o = group(scene)
      cyl(o, ink, 0, 0, 0, 0.55, 0.09)
      cyl(o, b.paint, 0, 0.054, 0, 0.49, 0.06)
      symbol(o, b.i, 0, 0.11, 0, 0.71, white)
      bake(o)
      return o
    })
    this.pointer = group(scene)
    ring(this.pointer, white, 0, 0, 0, 1, 0.05)
    bake(this.pointer)
    this.pool = new T.InstancedMesh(new T.BoxGeometry(0.12, 0.12, 0.12), new T.MeshBasicMaterial(), 28)
    this.pool.frustumCulled = false
    scene.add(this.pool)
    this.tmp = new T.Object3D()
    bus.on('crane:land', (f) => {
      if (f.points)
        for (let i = 0; i < 28; i++)
          this.pool.setColorAt(i, new T.Color([white, gold, BINS[binAt(f.x, f.z).i].edge][i % 3]))
      if (this.pool.instanceColor) this.pool.instanceColor.needsUpdate = true
    })
    base.children[0].receiveShadow = true
    for (const obj of [...this.bins, ...models, this.magnet, this.car])
      obj.traverse((m) => (m.castShadow = true))
    for (const { o } of this.scrap) o.traverse((m) => (m.castShadow = true))
    finish()
  }
  draw(t) {
    const a = g.arm,
      h = g.held,
      f = g.feedback
    for (const p of g.parts) {
      const { o, models, shade } = this.scrap[p.i]
      o.position.set(p.x, p.y, p.z)
      o.scale.setScalar(Math.max(0.001, 1 - (p.refill / CFG.refill) ** 2))
      o.rotation.y = 0.31 * Math.sin(p.i * 4.3 + t * 0.77)
      o.rotation.z = h?.p === p && h.phase === 'swing' ? -a.tilt : 0
      models.forEach((v, i) => (v.visible = i === p.kind))
      shade.position.set(p.x + 0.09, 0.035, p.z + 0.15)
      shade.visible = p.z < 2.66 && p.refill < 0.35
    }
    this.magnet.position.set(a.x, a.y, a.z)
    this.magnet.rotation.z = -a.tilt
    this.car.position.set(a.x, 3.4, -5.25)
    this.rope.position.set(a.x, a.y + 1, a.z)
    const dz = a.z + 5.25,
      dy = 2.4 - a.y
    this.rope.scale.y = Math.hypot(dz, dy)
    this.rope.rotation.x = -Math.atan2(dz, dy)
    const b = g.parts[g.bonus]
    this.glow.visible = h?.p !== b
    this.glow.position.set(b.x, 0.09, b.z)
    this.glow.rotation.y = t
    this.glow.scale.setScalar(0.97 + 0.05 * Math.sin(t * 5))
    this.badges.forEach((v, i) => {
      v.visible = !!(h && h.p.kind === i && h.phase === 'swing')
      v.position.set(a.x + (a.x > 3 ? -1 : 1) * 0.92, a.y + 1.18, a.z + 0.27)
      v.rotation.x = 0.59
    })
    const target = h ? binAt(h.x, h.z) : null
    this.pointer.visible = !!((h && !h.drop) || (g.keys && !h))
    const p = h || g.parts[g.focus]
    this.pointer.position.set(p.x, p.z > 2.65 ? 1.32 : 0.075, p.z)
    this.pointer.scale.setScalar(target && target.i === h.p.kind ? 0.69 : 1)
    this.bins.forEach((o, i) => {
      const active = target?.i === i
      o.scale.y = active ? 1.14 : 1
      o.position.y =
        f?.points && Math.abs(f.x - o.position.x) < 1 ? 0.18 * Math.sin(f.time * 22) * f.time ** 6 : 0
    })
    const u = f ? 1 - f.time : 1
    this.pool.count = f?.points && u < 0.72 ? 28 : 0
    for (let i = 0; i < this.pool.count; i++) {
      const angle = i * 2.4,
        r = u * (1.9 + (i % 5) * 0.59),
        m = this.tmp
      m.position.set(
        f.x + r * Math.cos(angle),
        1 + u * (6 + (i % 6)) - 15 * u * u,
        f.z + r * Math.sin(angle),
      )
      m.rotation.set(i, u * 12, u * 9)
      m.scale.set(1, 1.6, 0.55).multiplyScalar(1.35 - u * 1.7)
      m.updateMatrix()
      this.pool.setMatrixAt(i, m.matrix)
    }
    if (this.pool.count) this.pool.instanceMatrix.needsUpdate = true
  }
}
