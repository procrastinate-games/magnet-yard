export const CFG = {
  duration: 90,
  chain: 4,
  max: 5,
  radius: 1.26,
  binWidth: 1.49,
  center: 0.62,
  hover: 2.55,
  travel: 0.21,
  lift: 0.15,
  fall: 0.32,
  back: 0.38,
  refill: 0.44,
  pitch: 0.93,
  step: 1 / 90,
  dpr: 1.7,
  save: 'pg:magnet-yard:',
}
export const BINS = [-3.18, 0, 3.18].map((x, i) => ({
  x,
  z: 4.25,
  i,
  paint: [0xff493b, 0x04c4ea, 0xac6aff][i],
  dark: [0xa62227, 0x006e99, 0x6034a5][i],
  edge: [0xff9980, 0x81f5ff, 0xe3bcff][i],
}))
export const clamp = (x, a, b) => Math.max(a, Math.min(x, b))
export const smooth = (t) => t * t * (3 - 2 * t)
export const mix = (a, b, t) => a + (b - a) * t
export const binAt = (x, z) => BINS.find((b) => Math.abs(x - b.x) < CFG.binWidth && z > 2.86 && z < 6)
