import * as T from 'three'
import { CFG } from './Constants.js'
import { gameState as g } from './GameState.js'
import { eventBus as bus } from './EventBus.js'
import { LevelBuilder } from '../level/LevelBuilder.js'
import { InputSystem } from '../systems/InputSystem.js'
import { sound } from '../systems/Sound.js'
import { step } from '../gameplay/Crane.js'
import { Menu } from '../ui/Menu.js'
const sin = Math.sin(CFG.pitch),
  cos = Math.cos(CFG.pitch)

export class Game {
  constructor() {
    const canvas = document.querySelector('canvas')
    this.renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false })
    this.scene = new T.Scene()
    this.scene.background = new T.Color(0x293848)
    this.camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 90)
    this.camera.rotation.x = -CFG.pitch
    this.scene.add(new T.HemisphereLight(0xfffaff, 0xb5c6e8, 1.75))
    const sun = new T.DirectionalLight(0xfff1dc, 2.05)
    sun.position.set(-5, 10, -3)
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = T.BasicShadowMap
    sun.castShadow = true
    sun.shadow.mapSize.set(512, 512)
    Object.assign(sun.shadow.camera, { left: -7, right: 7, bottom: -8, top: 8, near: 0.25, far: 25 })
    sun.shadow.bias = -0.00045
    sun.shadow.normalBias = 0.035
    sun.shadow.radius = 1.1
    this.scene.add(sun)
    this.world = new LevelBuilder(this.scene)
    this.time = 0
    this.resize()
    this.screen = (x, z, y = 0) => ({
      x: innerWidth / 2 + x * this.scale,
      y: this.cy + (z * sin - y * cos) * this.scale,
    })
    new InputSystem(canvas, (x, y) => ({
      x: (x - innerWidth / 2) / this.scale,
      z: ((y - this.cy) / this.scale + 0.66 * cos) / sin,
    }))
    sound()
    this.ui = new Menu(this.screen)
    bus.on('crane:start', () => {
      if (!g.elapsed) this.last = performance.now()
    })
    bus.on('game:restart', () => {
      g.reset(false)
      bus.emit('ui:clear')
      this.render()
    })
    bus.on('ui:clear', () => (this.last = performance.now()))
    window.addEventListener('resize', () => this.resize())
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && g.mode === 'play') {
        g.mode = 'pause'
        bus.emit('ui:clear')
        this.render()
      }
    })
    this.last = performance.now()
    const capture = import.meta.env.DEV && location.search.includes('capture')
    this.renderer.setAnimationLoop(() => {
      if (capture) return
      const now = performance.now()
      const dt = Math.max(0, (now - this.last) / 1000)
      this.last = now
      if (g.mode === 'pause' || g.mode === 'over') return
      if (g.mode === 'ready' && dt < 1 / 30) {
        this.last -= dt * 1000
        return
      }
      this.tick(dt)
    })
    this.render()
    window.render_game_to_text = () =>
      JSON.stringify({
        ...g,
        coords: 'screen px from top left',
        parts: g.parts.map((p) => ({ ...p, screen: this.screen(p.x, p.z, 0.66) })),
        bins: [-3.18, 0, 3.18].map((x) => this.screen(x, 4.25, 0.66)),
        calls: this.renderer.info.render.calls,
        triangles: this.renderer.info.render.triangles,
      })
    window.advanceTime = (ms) => {
      this.tick(ms / 1000)
      this.last = performance.now()
    }
  }
  resize() {
    const w = innerWidth,
      h = innerHeight,
      wide = h <= 570 && w > h
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, CFG.dpr, Math.sqrt(1400000 / (w * h))))
    this.renderer.setSize(w, h)
    this.scale = Math.min(w / (wide ? 21 : 11.55), (h - (wide ? 14 : 168)) / 12.32)
    this.cy = h / 2 + this.scale * 0.72
    const cam = this.camera,
      hh = h / this.scale / 2,
      hw = w / this.scale / 2
    Object.assign(cam, { top: hh, bottom: -hh, left: -hw, right: hw })
    cam.position.set(0, 30 * sin, 30 * cos - 0.72 / sin)
    cam.updateProjectionMatrix()
    if (this.ui) this.render()
  }
  tick(dt) {
    if (['ready', 'play'].includes(g.mode)) {
      this.time += dt
      step(dt)
    }
    this.render()
  }
  render() {
    this.world.draw(this.time)
    this.ui.draw()
    this.renderer.render(this.scene, this.camera)
  }
}
