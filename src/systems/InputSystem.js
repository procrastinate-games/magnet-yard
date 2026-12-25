import { gameState as g } from '../core/GameState.js'
import { BINS, CFG, clamp } from '../core/Constants.js'
import { eventBus as bus } from '../core/EventBus.js'

export class InputSystem {
  constructor(canvas, project) {
    let active = null
    const point = (e) => project(e.clientX, e.clientY)
    canvas.onpointerdown = (e) => {
      if (!e.isPrimary || e.button !== 0 || active || !['ready', 'play'].includes(g.mode)) return
      g.keys = false
      const { x, z } = point(e)
      const held = !!g.held
      if (!held) {
        const dist = (p) => Math.hypot(x - p.x, (z - p.z + 0.02) * 0.86)
        const p = [...g.parts].sort((a, b) => dist(a) - dist(b))[0]
        if (dist(p) > CFG.radius || p.refill > 0) return
        bus.emit('input:grab', p.i)
      }
      if (g.held?.drop) return
      active = { id: e.pointerId, x: e.clientX, y: e.clientY, held, moved: false }
      canvas.setPointerCapture(e.pointerId)
      if (held) bus.emit('input:aim', { x, z })
    }
    canvas.onpointermove = (e) => {
      if (active?.id !== e.pointerId) return
      active.moved ||= Math.hypot(active.x - e.clientX, active.y - e.clientY) > 10
      if (active.moved) bus.emit('input:aim', point(e))
    }
    canvas.onpointerup = (e) => {
      if (active?.id !== e.pointerId) return
      if (active.held || active.moved || Math.hypot(active.x - e.clientX, active.y - e.clientY) > 10)
        bus.emit('input:drop', point(e))
      active = null
    }
    canvas.onpointercancel = () => (active = null)
    bus.on('ui:clear', () => (active = null))
    window.addEventListener('keydown', (e) => {
      const k = e.code
      if (e.altKey || e.ctrlKey || e.metaKey) return
      if (k === 'Escape' || k === 'KeyP') {
        bus.emit('ui:pause')
        return
      }
      if (e.target.closest('button') && (k === 'Space' || k === 'Enter')) return
      if (k === 'KeyR' && g.mode === 'over') {
        bus.emit('game:restart')
        return
      }
      const dirs = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }
      if (!dirs[k] && k !== 'Space' && k !== 'Enter') return
      e.preventDefault()
      if (!['play', 'ready'].includes(g.mode) || e.repeat || g.held?.drop) return
      g.keys = true
      const h = g.held
      if (dirs[k]) {
        const [dx, dz] = dirs[k]
        const col = clamp((g.focus % 3) + dx, 0, 2)
        const row = clamp(Math.floor(g.focus / 3) + dz, 0, 2)
        g.focus = row * 3 + col
        if (h) bus.emit('input:aim', BINS[col])
      } else if (!h) {
        bus.emit('input:grab', g.focus)
        bus.emit('input:aim', BINS[g.focus % 3])
      } else bus.emit('input:drop', BINS[g.focus % 3])
    })
  }
}
