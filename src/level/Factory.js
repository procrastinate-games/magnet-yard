import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const paint = new T.MeshLambertMaterial({ vertexColors: true })
const cache = new Map()
function shape(key, fn) {
  if (!cache.has(key)) cache.set(key, fn())
  return cache.get(key)
}
export function add(parent, obj, x = 0, y = 0, z = 0) {
  parent.add(obj)
  obj.position.set(x, y, z)
  return obj
}
export const group = (parent, ...pos) => add(parent, new T.Group(), ...pos)
function solid(parent, geo, color, x, y, z) {
  const m = add(parent, new T.Mesh(geo, paint), x, y, z)
  m.userData.ink = color
  return m
}
export const box = (o, c, x, y, z, w, h, d, r = 0) =>
  solid(
    o,
    shape([w, h, d, r].join(), () =>
      r ? new RoundedBoxGeometry(w, h, d, 1, r) : new T.BoxGeometry(w, h, d),
    ),
    c,
    x,
    y,
    z,
  )
export const cyl = (o, c, x, y, z, r, h, n = 20) =>
  solid(
    o,
    shape(['c', r, h, n].join(), () => new T.CylinderGeometry(r, r, h, n)),
    c,
    x,
    y,
    z,
  )
export const ring = (o, c, x, y, z, r, t, n = 24) => {
  const m = solid(
    o,
    shape(['r', r, t, n].join(), () => new T.TorusGeometry(r, t, 6, n)),
    c,
    x,
    y,
    z,
  )
  m.rotation.x = -Math.PI / 2
  return m
}
// Bake each rigid assembly into one vertex-colored draw.
export function bake(o) {
  o.updateWorldMatrix(true, true)
  const inv = o.matrixWorld.clone().invert(),
    arr = []
  o.traverse((m) => {
    if (!m.isMesh) return
    const a = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()
    a.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, m.matrixWorld))
    const color = new T.Color(m.userData.ink),
      count = a.attributes.position.count
    const rgb = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) color.toArray(rgb, i * 3)
    a.setAttribute('color', new T.BufferAttribute(rgb, 3))
    arr.push(a)
  })
  const geometry = mergeGeometries(arr)
  o.clear()
  return add(o, new T.Mesh(geometry, paint))
}
export function shadow(o, w, d, y = 0.018) {
  const s = shape('shade', () => {
    const cv = document.createElement('canvas')
    cv.width = cv.height = 128
    const c = cv.getContext('2d')
    const grad = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    grad.addColorStop(0, 'rgba(8,19,32,.88)')
    grad.addColorStop(0.55, 'rgba(8,19,32,.55)')
    grad.addColorStop(1, 'rgba(8,19,32,0)')
    c.fillStyle = grad
    c.fillRect(0, 0, 128, 128)
    return new T.MeshBasicMaterial({
      transparent: true,
      map: new T.CanvasTexture(cv),
      depthWrite: false,
    })
  })
  const m = add(
    o,
    new T.Mesh(
      shape('plane', () => new T.PlaneGeometry(1, 1)),
      s,
    ),
    0,
    y,
    0,
  )
  m.rotation.x = -Math.PI / 2
  m.scale.set(w, d, 1)
  return m
}
export function finish() {
  cache.clear()
}
