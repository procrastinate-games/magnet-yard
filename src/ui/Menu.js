import { gameState as g, save } from '../core/GameState.js'
import { CFG } from '../core/Constants.js'
import { eventBus as bus } from '../core/EventBus.js'
import { en, ru } from './locale.js'
const $ = (s) => document.getElementById(s)
const write = (k, v) => {
  if ($(k).textContent !== String(v)) $(k).textContent = v
}
export class Menu {
  constructor(screen) {
    this.screen = screen
    write('version', 'v' + __VERSION__)
    $('again').onclick = () => bus.emit(g.mode === 'over' ? 'game:restart' : 'ui:pause')
    $('pause').onclick = () => bus.emit('ui:pause')
    $('mute').onclick = () => {
      g.muted = !g.muted
      save('mute', +g.muted)
      this.localize()
    }
    const toggle = (show) => {
      $('options').hidden = !show
      $('globe').setAttribute('aria-expanded', show)
    }
    $('globe').onclick = () => toggle($('options').hidden)
    for (const lang of ['en', 'ru'])
      $(lang).onclick = () => {
        g.lang = lang
        save('locale', lang)
        toggle(false)
        this.localize()
      }
    window.addEventListener('pointerdown', (e) => {
      if (!e.target.closest('#globe,#options')) toggle(false)
    })
    document.addEventListener('click', (e) => e.target.closest('button')?.blur())
    bus.on('ui:pause', () => {
      if (!$('options').hidden) {
        toggle(false)
        return
      }
      if (g.mode === 'pause') g.mode = 'play'
      else if (g.mode === 'play') g.mode = 'pause'
      bus.emit('ui:clear')
      this.draw()
    })
    this.localize()
  }
  localize() {
    const l = (this.l = g.lang === 'ru' ? ru : en)
    document.documentElement.lang = g.lang
    document.title = l.first + ' ' + l.last
    for (const key of ['first', 'last']) write(key, l[key])
    for (const el of document.querySelectorAll('[data-t]')) el.textContent = l[el.dataset.t]
    for (const lang of ['en', 'ru']) $(lang).setAttribute('aria-pressed', g.lang === lang)
    write('lang', g.lang.toUpperCase())
    $('waves').style.display = g.muted ? 'none' : ''
    $('cross').style.display = g.muted ? '' : 'none'
    $('mute').setAttribute('aria-label', g.muted ? l.unmute : l.mute)
    $('yard').setAttribute('aria-label', l.intro)
    this.draw()
  }
  draw() {
    const l = this.l,
      ready = g.mode === 'ready',
      end = g.mode === 'over',
      pause = g.mode === 'pause'
    const aiming = g.held && !g.held.drop
    $('keyboard').hidden = !ready || g.keys
    $('version').hidden = $('brand').hidden = !ready
    $('stats').hidden = ready
    $('pause').hidden = ready || pause || end
    $('pause').setAttribute('aria-label', l.pause)
    $('modal').hidden = !pause && !end
    if (pause || end) {
      write('title', end ? l.over : l.paused)
      write('eyebrow', end && g.score > g.initialBest ? l.record : l.best + '  ' + g.best)
      write(
        'detail',
        end
          ? l.score +
              '  ' +
              g.score +
              '   /   ' +
              l.sorted +
              '  ' +
              g.sorted +
              '   /   ' +
              l.peak +
              '  ' +
              g.peak
          : l.intro,
      )
      write('again', end ? l.play : l.resume)
    }
    write('score', g.score)
    write('combo', '×' + Math.max(1, Math.min(CFG.max, g.combo)))
    $('fuse').style.transform = 'scaleX(' + g.chain / CFG.chain + ')'
    write('time', Math.ceil(g.left))
    $('time').classList.toggle('low', g.left <= 10)
    document.querySelector('#meter i').style.transform = 'scaleX(' + g.left / CFG.duration + ')'
    write('tip', g.keys ? (aiming ? l.move : l.keys) : ready ? l.intro : aiming ? l.aim : l.ready)
    write(
      'sub',
      ready
        ? (g.best ? l.best + ' ' + g.best + '  •  ' : '') + l.intro2
        : aiming
          ? g.keys
            ? l.bonus
            : l.tap
          : g.sorted % 3 === 1
            ? l.tip
            : l.bonus,
    )
    const f = g.feedback
    $('feedback').hidden = !f || pause || end
    if (f) {
      const xy = this.screen(f.x, f.z, 2.4 + 1 - f.time),
        el = $('feedback')
      write('feedback', l[f.tag] + (f.points ? '  +' + f.points : ''))
      el.style.cssText =
        'left:' +
        Math.max(88, Math.min(innerWidth - 88, xy.x)) +
        'px;top:' +
        Math.max(95, xy.y) +
        'px;opacity:' +
        Math.min(1, f.time * 4) +
        ';color:' +
        (f.points ? '#ffde53' : '#ffaf99')
    }
  }
}
