// Backdrop scenes, one per season and time of day. Pure string building: no DOM, nothing read from outside, the same
// string on every call. Every id has a hyphen (the desktop app silently strips ids that collide with built-in web
// names). Techniques after Anthropic's theme-examples plugin (Apache-2.0): a deterministic hash in place of
// randomness, layered depths, art kept to the edges and away from the reading column, and few moving elements.

import { PHASES, type Phase } from './calendar'


/** A deterministic hash to 0..1, so every build of a scene is the same. */
export const hash = (a: number, b: number, c: number): number => {
  let h = Math.imul(a | 0, 0x27d4eb2d) ^ Math.imul((b | 0) + 0x9e37, 0x165667b1) ^ Math.imul((c | 0) + 0x79b9, 0x2c1b3c6d)
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b)
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35)
  h ^= h >>> 16
  return (h >>> 0) / 4294967296
}

export const R = (n: number) => Math.round(n)
export const F = (n: number) => n.toFixed(1).replace(/\.0$/, '')

/** An ellipse as path data, so many of them can share one path element. */
export const blob = (cx: number, cy: number, rx: number, ry: number) =>
  `M${R(cx - rx)} ${R(cy)}a${F(rx)} ${F(ry)} 0 1 0 ${F(2 * rx)} 0a${F(rx)} ${F(ry)} 0 1 0 ${F(-2 * rx)} 0Z`

// ===================================================================================================================
// WINTER: snowy mountains, three depths of pines, a frozen pond, a log cabin, a snowman and a Christmas tree.
// ===================================================================================================================

export const W = 1600
export const H = 1000

export type Orb =
  | { kind: 'sun'; cx: number; cy: number; r: number; color: string; halo: string; haloR: number; haloOp: number }
  | { kind: 'moon' | 'crescent'; cx: number; cy: number; r: number; color: string; crater: string; halo: string; haloR: number; haloOp: number }

/** What the shared sky helpers (clouds, stars, the sun or moon) read from a scene's palette. */
export type SkyLook = { cloud: string; cloudShade: string; cloudOp: number; stars: number; orb: Orb }

type WinterSky = {
  sky: readonly [string, string, string, string, string, string]
  cloud: string
  cloudOp: number
  cloudShade: string
  stars: number
  aurora: number
  orb: Orb
  rose?: { color: string; op: number }
  mountain: { lit: string; shade: string; snow: string; snowShade: string; haze: string }
  far: { top: string; bottom: string; dark: string; light: string }
  mid: { top: string; bottom: string; dark: string; light: string; snow: string }
  ice: { body: string; sheen: string }
  front: { top: string; bottom: string; dark: string; light: string; snow: string }
  shadow: string
  glint: string
  glintOp: number
  cabin: { logs: string; line: string; roof: string; roofShade: string; window: string; glow: number; stone: string; door: string }
  smoke: string
  smokeOp: number
  flake: string
  flakeOp: number
  lights: number
  bethlehem: number
  snowman: { lit: string; shade: string }
  tree: { dark: string; light: string; snow: string }
}

const WINTER_SKIES: Record<Phase, WinterSky> = {
  day: {
    sky: ['#8aa4bb', '#9fb5c8', '#b5c7d6', '#c9d6e1', '#d9e3eb', '#e3eaf0'],
    cloud: '#f3f6f9', cloudShade: '#c4cfda', cloudOp: 0.7, stars: 0, aurora: 0,
    orb: { kind: 'sun', cx: 1200, cy: 230, r: 40, color: '#fff8e6', halo: '#fff3d6', haloR: 260, haloOp: 0.55 },
    mountain: { lit: '#c6d3df', shade: '#9fb0c2', snow: '#f4f7fa', snowShade: '#d3dde8', haze: '#d9e3eb' },
    far: { top: '#e7eef4', bottom: '#cfdbe6', dark: '#6f8796', light: '#8aa1ae' },
    mid: { top: '#f1f5f9', bottom: '#d8e2eb', dark: '#2f4f45', light: '#46695a', snow: '#f7fafc' },
    ice: { body: '#c3d6e3', sheen: '#eef5fa' },
    front: { top: '#f8fafc', bottom: '#e1e9f0', dark: '#1e3a32', light: '#2f5446', snow: '#ffffff' },
    shadow: '#9db2c8', glint: '#ffffff', glintOp: 0.9,
    cabin: { logs: '#6b4a36', line: '#4f3526', roof: '#f7fafc', roofShade: '#d6e0ea', window: '#f3c17a', glow: 0.35, stone: '#7c7f86', door: '#4a3326' },
    smoke: '#e9eef3', smokeOp: 0.45, flake: '#ffffff', flakeOp: 1, lights: 0.55, bethlehem: 0.35,
    snowman: { lit: '#ffffff', shade: '#c9d6e3' },
    tree: { dark: '#1f5a3c', light: '#2e7550', snow: '#f3f7fa' },
  },
  golden: {
    sky: ['#7d8fb5', '#a69bbd', '#c9a7b6', '#e2b4a6', '#efc4a2', '#f3d2ae'],
    cloud: '#f9dccb', cloudShade: '#c9a3b0', cloudOp: 0.65, stars: 0, aurora: 0,
    orb: { kind: 'sun', cx: 1230, cy: 610, r: 52, color: '#ffd9a0', halo: '#ffb37a', haloR: 340, haloOp: 0.5 },
    mountain: { lit: '#d9b8b8', shade: '#8f8aa8', snow: '#fbe7dc', snowShade: '#c2b3c8', haze: '#efc4a2' },
    far: { top: '#f0dcd6', bottom: '#c9bfd2', dark: '#5d5f7a', light: '#7a7590' },
    mid: { top: '#f6e7e1', bottom: '#d3cbdb', dark: '#2c4447', light: '#4f6058', snow: '#fbefe9' },
    ice: { body: '#c9c3d8', sheen: '#fde9df' },
    front: { top: '#fbf1ec', bottom: '#ddd5e2', dark: '#1d3134', light: '#3a4c45', snow: '#fff6f1' },
    shadow: '#a59ac0', glint: '#fff4e8', glintOp: 0.85,
    cabin: { logs: '#6b4a36', line: '#4a3022', roof: '#fbefe9', roofShade: '#d8cbd6', window: '#ffc070', glow: 0.6, stone: '#7d7a84', door: '#4a3326' },
    smoke: '#f2e2dc', smokeOp: 0.45, flake: '#ffffff', flakeOp: 0.95, lights: 0.75, bethlehem: 0.6,
    snowman: { lit: '#fff7f2', shade: '#c9bfd6' },
    tree: { dark: '#1f5038', light: '#2f6a4a', snow: '#fbefe9' },
  },
  dusk: {
    sky: ['#121a3a', '#1d2550', '#2d3163', '#463b72', '#6a4b7d', '#8a5a80'],
    cloud: '#3d3c6c', cloudShade: '#262650', cloudOp: 0.55, stars: 0.5, aurora: 0.15,
    orb: { kind: 'crescent', cx: 1240, cy: 210, r: 26, color: '#e8ecf6', crater: '#cfd5e6', halo: '#9aa6d8', haloR: 160, haloOp: 0.35 },
    rose: { color: '#c46a7a', op: 0.35 },
    mountain: { lit: '#5a5f8f', shade: '#3a3d6a', snow: '#a9b2d8', snowShade: '#7a80b0', haze: '#6a4b7d' },
    far: { top: '#6c71a0', bottom: '#4d5283', dark: '#2b3060', light: '#3b4072' },
    mid: { top: '#7b81ad', bottom: '#565c8c', dark: '#16283a', light: '#22384a', snow: '#a8b1d6' },
    ice: { body: '#5d6898', sheen: '#9aa6d8' },
    front: { top: '#8a90bb', bottom: '#646a98', dark: '#0f1e2c', light: '#1a2e3e', snow: '#c3cbea' },
    shadow: '#3f4577', glint: '#dfe5ff', glintOp: 0.7,
    cabin: { logs: '#3e2c26', line: '#2a1d18', roof: '#a8b1d6', roofShade: '#7c84b2', window: '#ffb24d', glow: 0.95, stone: '#4c4f66', door: '#2a1d18' },
    smoke: '#8a90b8', smokeOp: 0.4, flake: '#dfe4fb', flakeOp: 0.8, lights: 0.95, bethlehem: 0.95,
    snowman: { lit: '#c3cbea', shade: '#7d84b4' },
    tree: { dark: '#143a2c', light: '#1f4e3a', snow: '#b8c1e3' },
  },
  night: {
    sky: ['#03060f', '#060b1c', '#0a1129', '#0f1833', '#16203d', '#1d2845'],
    cloud: '#1c2644', cloudShade: '#10172c', cloudOp: 0.45, stars: 1, aurora: 0.55,
    orb: { kind: 'moon', cx: 1250, cy: 170, r: 34, color: '#eef2f8', crater: '#cfd6e4', halo: '#b9c6e8', haloR: 230, haloOp: 0.35 },
    mountain: { lit: '#2e3a5a', shade: '#1d2742', snow: '#7d8bb0', snowShade: '#4f5c82', haze: '#1d2845' },
    far: { top: '#3a4768', bottom: '#28334f', dark: '#121a30', light: '#1b2440' },
    mid: { top: '#46547a', bottom: '#2f3a5a', dark: '#08131d', light: '#0f1e2b', snow: '#7f8cb0' },
    ice: { body: '#2c3a5e', sheen: '#6d7fb0' },
    front: { top: '#53628a', bottom: '#38446a', dark: '#050d15', light: '#0b1822', snow: '#94a1c4' },
    shadow: '#232c4b', glint: '#c9d4ff', glintOp: 0.65,
    cabin: { logs: '#2c1f1a', line: '#1b120e', roof: '#7f8cb0', roofShade: '#58648c', window: '#ffa940', glow: 1, stone: '#33364a', door: '#1b120e' },
    smoke: '#4a5576', smokeOp: 0.35, flake: '#c6cfea', flakeOp: 0.65, lights: 1, bethlehem: 1,
    snowman: { lit: '#94a1c4', shade: '#56628a' },
    tree: { dark: '#0e2a20', light: '#16392c', snow: '#8996bb' },
  },
}

/** How far a point is from the reading column: 0 in the middle of the window, 1 at the left and right edges. */
export const edgeness = (x: number) => Math.min(1, Math.max(0, (Math.abs(x - W * 0.5) / (W * 0.5) - 0.3) / 0.55))

const backCrest = (x: number) => 712 - edgeness(x) * 44 + Math.sin(x * 0.006 + 0.4) * 9
const midCrest = (x: number) => 790 - edgeness(x) * 32 + Math.sin(x * 0.0043 + 2.2) * 13
const frontCrest = (x: number) => 884 - edgeness(x) * 26 + Math.sin(x * 0.0035 + 4.6) * 11

const hillPath = (crest: (x: number) => number) => {
  let d = `M0 ${H}V${R(crest(0))}`
  for (let x = 32; x <= W; x += 32) d += `L${x} ${R(crest(x))}`
  return `${d}V${H}Z`
}

// ---- Pines ----------------------------------------------------------------------------------------------------------

export type Ink = { dark: string; light: string; snow: string }
export const ink = (): Ink => ({ dark: '', light: '', snow: '' })

/**
 * A detailed pine into three path accumulators: tiers of jagged boughs (dark), the side facing the light (light), and
 * snow lying on each tier with a scalloped underside plus clumps on the bough tips (snow). The side facing the middle
 * of the window is lit, as if the light came from the open sky above the reading column.
 */
export function pine(acc: Ink, x: number, base: number, h: number, seed: number, tiers: number, snow: number) {
  const lit = x < W / 2 ? 1 : -1
  const trunkH = h * 0.09
  const step = (h - trunkH) / (tiers + 0.7)

  for (let i = 0; i < tiers; i++) {
    const yT = base - h + i * step
    const tierH = step * 1.7
    const yB = yT + tierH
    const hw = h * (0.08 + 0.29 * ((i + 1) / tiers)) * (0.9 + 0.2 * hash(seed, i, 1))
    const tips = 4 + Math.floor(hw / 8)

    let d = `M${R(x)} ${R(yT)}L${R(x + hw)} ${R(yB)}`
    for (let k = 1; k < tips; k++) {
      const px = x + hw - (k * 2 * hw) / tips
      const dip = (k % 2 ? 1 : 0.35) * tierH * 0.22 * (0.6 + 0.8 * hash(seed, i, k + 3))
      d += `L${R(px)} ${R(yB - dip)}`
    }
    acc.dark += `${d}L${R(x - hw)} ${R(yB)}Z`

    acc.light += `M${R(x)} ${R(yT + 1)}L${R(x + lit * hw)} ${R(yB)}L${R(x + lit * hw * 0.62)} ${R(yB - tierH * 0.2)}L${R(x + lit * hw * 0.3)} ${R(yB - tierH * 0.05)}L${R(x + lit * hw * 0.08)} ${R(yB - tierH * 0.3)}Z`

    if (snow > 0) {
      const sw = hw * (0.42 + 0.3 * snow)
      const sy = yT + tierH * (0.34 + 0.22 * snow)
      const sag = tierH * 0.12
      acc.snow += `M${R(x)} ${R(yT - 1)}L${R(x + sw)} ${R(sy)}Q${R(x + sw * 0.7)} ${R(sy - sag)} ${R(x + sw * 0.42)} ${R(sy + sag * 0.3)}Q${R(x + sw * 0.16)} ${R(sy - sag)} ${R(x - sw * 0.08)} ${R(sy)}Q${R(x - sw * 0.38)} ${R(sy - sag)} ${R(x - sw * 0.62)} ${R(sy + sag * 0.25)}L${R(x - sw)} ${R(sy)}Z`
      if (i > 0) {
        const rx = Math.max(2, hw * 0.13 * snow)
        acc.snow += blob(x + hw * 0.9, yB - 1.5, rx, rx * 0.42) + blob(x - hw * 0.9, yB - 1.5, rx, rx * 0.42)
        if (hw > 40) acc.snow += blob(x + lit * hw * 0.5, yB - tierH * 0.12, rx * 0.8, rx * 0.36)
      }
    }
  }

  const tw = Math.max(2, h * 0.035)
  acc.dark += `M${R(x - tw)} ${R(base - trunkH - 6)}h${R(2 * tw)}V${R(base)}h${R(-2 * tw)}Z`
}

/** A small, far pine: two tiers, a lit sliver and a snowy tip. */
function farPine(acc: Ink, x: number, base: number, h: number) {
  const lit = x < W / 2 ? 1 : -1
  const w1 = h * 0.22
  const w2 = h * 0.32
  acc.dark += `M${R(x)} ${R(base - h)}L${R(x + w1)} ${R(base - h * 0.4)}L${R(x - w1)} ${R(base - h * 0.4)}ZM${R(x)} ${R(base - h * 0.7)}L${R(x + w2)} ${R(base)}L${R(x - w2)} ${R(base)}Z`
  acc.light += `M${R(x)} ${R(base - h * 0.7)}L${R(x + lit * w2)} ${R(base)}L${R(x + lit * w2 * 0.3)} ${R(base)}Z`
  acc.snow += `M${R(x)} ${R(base - h)}L${R(x + w1 * 0.45)} ${R(base - h * 0.78)}L${R(x - w1 * 0.45)} ${R(base - h * 0.78)}Z`
}

export const inkPaths = (acc: Ink, c: { dark: string; light: string; snow: string }) =>
  `<path d="${acc.dark}" fill="${c.dark}"/><path d="${acc.light}" fill="${c.light}"/><path d="${acc.snow}" fill="${c.snow}"/>`

// ---- Sky ------------------------------------------------------------------------------------------------------------

export function stars(p: SkyLook): string {
  if (p.stars <= 0) return ''
  let small = ''
  let glints = ''
  const count = Math.round(120 * p.stars)
  for (let i = 0; i < count; i++) {
    const x = hash(i, 1, 101) * W
    const y = Math.pow(hash(i, 2, 101), 1.6) * 560
    const r = 0.5 + hash(i, 3, 101) * 1.3
    small += blob(x, y, r, r)
    if (i % 14 === 0) {
      const g = 5 + hash(i, 4, 101) * 6
      glints += `M${F(x - g)} ${F(y)}h${F(2 * g)}v0.6h${F(-2 * g)}ZM${F(x - 0.3)} ${F(y - g)}h0.6v${F(2 * g)}h-0.6Z`
    }
  }
  return `<g opacity="${p.stars}"><path d="${small}" fill="#eef2ff" opacity="0.85"/><path d="${glints}" fill="#dfe6ff" opacity="0.7"/></g>`
}

function aurora(p: WinterSky): string {
  if (p.aurora <= 0) return ''
  const ribbon = (seed: number, y0: number, amp: number, height: number) => {
    let top = ''
    let bottom = ''
    for (let x = -80; x <= W + 80; x += 40) {
      const y = y0 + Math.sin(x * 0.004 + seed) * amp + Math.sin(x * 0.011 + seed * 2) * amp * 0.35
      top += `${top ? 'L' : 'M'}${x} ${R(y)}`
      bottom = `L${x} ${R(y + height + Math.sin(x * 0.007 + seed) * 18)}${bottom}`
    }
    return `${top}${bottom}Z`
  }
  return `<g class="w-aurora" opacity="${p.aurora}">
<path d="${ribbon(1.2, 120, 46, 150)}" fill="url(#w-aur-a)"/>
<path d="${ribbon(3.7, 180, 34, 110)}" fill="url(#w-aur-b)"/>
<path d="${ribbon(5.1, 90, 28, 90)}" fill="url(#w-aur-a)" opacity="0.6"/>
</g>`
}

/** Cumulus banks: a flat base, rounded puffs heaped on top (tallest in the middle), and a shaded underside. */
export function clouds(p: SkyLook): string {
  let body = ''
  let under = ''
  const banks: readonly (readonly [number, number, number])[] = [
    [150, 150, 480], [1000, 118, 560], [470, 270, 380], [1330, 305, 360], [-40, 370, 320], [780, 430, 260],
  ]
  banks.forEach(([cx, cy, span], b) => {
    under += blob(cx, cy + 9, span * 0.47, 12)
    body += blob(cx, cy, span * 0.5, 13)
    const puffs = 6 + Math.floor(span / 120)
    for (let k = 0; k < puffs; k++) {
      const t = (k + 0.5) / puffs
      const swell = 1 - Math.abs(t - 0.5) * 1.5
      const r = (14 + hash(b, k, 7) * 18) * (0.55 + swell) * (span / 420)
      const x = cx + (t - 0.5) * span * 0.82 + (hash(b, k, 8) - 0.5) * 20
      body += blob(x, cy - r * 0.55 + 4, r, r * 0.9)
    }
  })
  return `<g class="w-cloud" opacity="${p.cloudOp}"><path d="${under}" fill="${p.cloudShade}"/><path d="${body}" fill="${p.cloud}"/></g>`
}

export function orb(p: SkyLook): string {
  const o = p.orb
  const halo = `<circle cx="${o.cx}" cy="${o.cy}" r="${o.haloR}" fill="url(#w-halo)"/>`
  if (o.kind === 'sun') return `${halo}<circle cx="${o.cx}" cy="${o.cy}" r="${o.r}" fill="${o.color}" opacity="0.92"/>`
  const craters = [
    [-0.32, -0.2, 0.2], [0.25, 0.1, 0.16], [-0.05, 0.38, 0.12], [0.35, -0.35, 0.1], [-0.4, 0.25, 0.08], [0.05, -0.05, 0.09],
  ]
    .map(([dx, dy, rr]) => blob(o.cx + dx! * o.r, o.cy + dy! * o.r, rr! * o.r, rr! * o.r))
    .join('')
  const face = `<circle cx="${o.cx}" cy="${o.cy}" r="${o.r}" fill="${o.color}"/><path d="${craters}" fill="${o.crater}" opacity="0.7"/>`
  if (o.kind === 'moon') return `${halo}${face}`
  return `${halo}<g mask="url(#w-crescent)">${face}</g>`
}

// ---- Land -----------------------------------------------------------------------------------------------------------

const PEAKS: readonly (readonly [number, number, number])[] = [
  [40, 560, 230], [250, 505, 250], [470, 585, 210], [700, 625, 190], [930, 615, 200], [1150, 535, 240], [1380, 480, 270], [1580, 545, 230],
]

function mountains(p: WinterSky): string {
  const base = 735
  let shade = ''
  let lit = ''
  let snow = ''
  let snowShade = ''
  PEAKS.forEach(([px, py, half], i) => {
    const l = px - half
    const r = px + half
    shade += `M${l} ${base}L${px} ${py}L${r} ${base}Z`
    // ridges: a lit left face with a jagged edge down the middle
    const mid1 = py + (base - py) * 0.35
    const mid2 = py + (base - py) * 0.7
    lit += `M${l} ${base}L${px} ${py}L${R(px + half * 0.06)} ${R(mid1)}L${R(px - half * 0.08)} ${R(mid2)}L${R(px + half * 0.02)} ${base}Z`
    // snowcap: the top third, with a zigzag lower edge
    const capY = py + (base - py) * (0.3 + hash(i, 1, 31) * 0.08)
    const capL = px - half * ((capY - py) / (base - py))
    const capR = px + half * ((capY - py) / (base - py))
    let edge = ''
    const teeth = 6
    for (let k = 1; k < teeth; k++) {
      const x = capR - ((capR - capL) * k) / teeth
      edge += `L${R(x)} ${R(capY + (k % 2 ? 14 : -4) * (0.7 + hash(i, k, 32) * 0.6))}`
    }
    snowShade += `M${px} ${py}L${R(capR)} ${R(capY)}${edge}L${R(capL)} ${R(capY)}Z`
    snow += `M${px} ${py}L${R(px + half * 0.05)} ${R(capY + 6)}L${R(px - half * 0.1)} ${R(capY + 12)}L${R(capL)} ${R(capY)}Z`
  })
  return `<path d="${shade}" fill="${p.mountain.shade}"/><path d="${lit}" fill="${p.mountain.lit}"/><path d="${snowShade}" fill="${p.mountain.snowShade}"/><path d="${snow}" fill="${p.mountain.snow}"/><rect y="560" width="${W}" height="190" fill="url(#w-haze)"/>`
}

function farForest(p: WinterSky): string {
  const acc = ink()
  for (let i = 0; i < 150; i++) {
    const x = (i / 150) * W + hash(i, 1, 41) * 10
    const e = edgeness(x)
    if (hash(i, 2, 41) > 0.12 + 0.75 * e) continue
    const h = 18 + hash(i, 3, 41) * (18 + 34 * e)
    farPine(acc, x, backCrest(x) + 8 + hash(i, 4, 41) * 6, h)
  }
  return inkPaths(acc, { dark: p.far.dark, light: p.far.light, snow: p.mid.snow })
}

/** Soft blue shadows and sparkle on a hill. */
function hillDetail(crest: (x: number) => number, p: WinterSky, seed: number, depth: number): string {
  let shadows = ''
  let glints = ''
  for (let i = 0; i < 9; i++) {
    const x = hash(i, 1, seed) * W
    const y = crest(x) + 18 + hash(i, 2, seed) * 40 * depth
    shadows += blob(x, y, 70 + hash(i, 3, seed) * 120, 5 + hash(i, 4, seed) * 7)
  }
  for (let i = 0; i < 70; i++) {
    const x = hash(i, 5, seed) * W
    if (hash(i, 6, seed) > 0.15 + 0.85 * edgeness(x)) continue
    const y = crest(x) + 6 + hash(i, 7, seed) * 90 * depth
    const r = 0.6 + hash(i, 8, seed) * 1.1
    glints += blob(x, y, r, r)
  }
  return `<path d="${shadows}" fill="${p.shadow}" opacity="0.28"/><path d="${glints}" fill="${p.glint}" opacity="${p.glintOp}"/>`
}

function pond(p: WinterSky): string {
  const cx = 660
  const cy = midCrest(660) + 48
  let sheen = ''
  for (let i = 0; i < 6; i++) {
    const y = cy - 10 + i * 4
    const x = cx - 120 + hash(i, 1, 51) * 140
    sheen += `M${R(x)} ${R(y)}h${R(40 + hash(i, 2, 51) * 70)}v1.4h${-R(40 + hash(i, 2, 51) * 70)}Z`
  }
  const cracks = `M${cx - 60} ${R(cy - 4)}l18 6l-8 7l22 3M${cx + 40} ${R(cy - 8)}l-12 9l16 4l-6 6M${cx + 110} ${R(cy + 2)}l-20 4l10 6`
  return `<ellipse cx="${cx}" cy="${R(cy + 3)}" rx="200" ry="32" fill="${p.mid.snow}"/>
<ellipse cx="${cx}" cy="${R(cy)}" rx="182" ry="25" fill="url(#w-ice)"/>
<path d="${sheen}" fill="${p.ice.sheen}" opacity="0.7"/>
<path d="${cracks}" stroke="${p.ice.sheen}" stroke-width="1" fill="none" opacity="0.6"/>
<path d="${blob(cx - 150, cy - 14, 26, 6)}${blob(cx + 160, cy - 12, 30, 7)}${blob(cx - 40, cy + 22, 40, 6)}" fill="${p.mid.snow}"/>`
}

function cabin(p: WinterSky): string {
  const c = p.cabin
  const x = 1120
  const w = 128
  const base = R(midCrest(1184) + 14)
  const wallTop = base - 58
  const peak = wallTop - 46
  const cx = x + w / 2

  let logs = ''
  for (let y = wallTop + 6; y < base; y += 7) logs += `M${x} ${y}h${w}v1.2h${-w}Z`
  let ends = ''
  for (let y = wallTop + 3; y < base; y += 7) ends += blob(x - 2, y + 3, 4, 3.2) + blob(x + w + 2, y + 3, 4, 3.2)

  let icicles = ''
  for (let k = 0; k < 14; k++) {
    const ix = x - 12 + k * ((w + 24) / 13)
    const len = 6 + hash(k, 1, 61) * 12
    icicles += `M${R(ix - 2)} ${wallTop + 2}L${R(ix + 2)} ${wallTop + 2}L${R(ix)} ${R(wallTop + 2 + len)}Z`
  }

  let prints = ''
  for (let k = 0; k < 9; k++) {
    const t = k / 8
    const px = cx + 16 + t * -140 + (k % 2 ? 5 : -5)
    const py = base + 10 + t * 70
    prints += blob(px, py, 3 + t * 2, 1.6 + t)
  }

  let fence = ''
  let fenceSnow = ''
  for (let k = 0; k < 7; k++) {
    const fx = x - 30 - k * 34
    const fy = R(midCrest(fx) + 30)
    fence += `M${fx - 3} ${fy - 30}h6v32h-6Z`
    fenceSnow += blob(fx, fy - 31, 5, 2.6)
    if (k < 6) {
      const nx = fx - 34
      const ny = R(midCrest(nx) + 30)
      fence += `M${fx} ${fy - 22}L${nx} ${ny - 22}v3L${fx} ${fy - 19}ZM${fx} ${fy - 11}L${nx} ${ny - 11}v3L${fx} ${fy - 8}Z`
      fenceSnow += `M${fx} ${fy - 23}L${nx} ${ny - 23}v-2L${fx} ${fy - 25}Z`
    }
  }

  const win = (wx: number) =>
    `<rect x="${wx - 3}" y="${wallTop + 14}" width="28" height="24" fill="${c.line}"/>` +
    `<rect class="w-glow" x="${wx}" y="${wallTop + 17}" width="22" height="18" fill="${c.window}" opacity="${c.glow}"/>` +
    `<path d="M${wx + 10} ${wallTop + 17}h2v18h-2ZM${wx} ${wallTop + 25}h22v2h-22Z" fill="${c.line}"/>` +
    `<path d="M${wx - 5} ${wallTop + 38}h32v4h-32Z" fill="${p.mid.snow}"/>`

  const smoke = [0, 1, 2]
    .map(k => `<circle class="w-smoke" cx="${x + 30}" cy="${peak - 4}" r="${8 + k * 2}" fill="${p.smoke}" style="animation-delay:-${k * 3}s"/>`)
    .join('')

  return `<ellipse cx="${cx}" cy="${base + 6}" rx="140" ry="16" fill="${p.shadow}" opacity="0.4"/>
<ellipse cx="${cx}" cy="${base + 20}" rx="170" ry="40" fill="url(#w-lamp)" opacity="${c.glow}"/>
<path d="${prints}" fill="${p.shadow}" opacity="0.55"/>
<path d="${fence}" fill="${c.logs}"/><path d="${fenceSnow}" fill="${p.mid.snow}"/>
<g opacity="${p.smokeOp}">${smoke}</g>
<path d="M${x + 22} ${peak + 8}h20v38h-20Z" fill="${c.stone}"/>
<path d="M${x + 22} ${peak + 14}h20v2h-20ZM${x + 22} ${peak + 24}h20v2h-20ZM${x + 22} ${peak + 34}h20v2h-20Z" fill="${c.line}" opacity="0.6"/>
<path d="${blob(x + 32, peak + 7, 13, 5)}" fill="${c.roof}"/>
<rect x="${x}" y="${wallTop}" width="${w}" height="${base - wallTop}" fill="${c.logs}"/>
<path d="${logs}" fill="${c.line}"/><path d="${ends}" fill="${c.logs}" stroke="${c.line}" stroke-width="1"/>
<path d="M${x - 2} ${wallTop}L${cx} ${peak + 6}L${x + w + 2} ${wallTop}Z" fill="${c.logs}"/>
<path d="M${cx - 9} ${wallTop - 26}h18v16h-18Z" fill="${c.line}"/><rect class="w-glow" x="${cx - 7}" y="${wallTop - 24}" width="14" height="12" fill="${c.window}" opacity="${c.glow}"/>
<path d="M${x - 16} ${wallTop + 4}L${cx} ${peak - 4}L${x + w + 16} ${wallTop + 4}L${x + w + 8} ${wallTop + 6}L${cx} ${peak + 8}L${x - 8} ${wallTop + 6}Z" fill="${c.roofShade}"/>
<path d="M${x - 18} ${wallTop + 2}L${cx} ${peak - 8}L${cx + 4} ${peak - 4}L${x - 8} ${wallTop + 4}Q${x + 20} ${wallTop + 8} ${x + 40} ${wallTop + 3}Z" fill="${c.roof}"/>
<path d="M${cx} ${peak - 8}L${x + w + 18} ${wallTop + 2}Q${x + w - 20} ${wallTop + 9} ${x + w - 46} ${wallTop + 4}L${cx + 4} ${peak - 2}Z" fill="${c.roof}" opacity="0.92"/>
<path d="${icicles}" fill="${c.roof}" opacity="0.85"/>
${win(x + 14)}${win(x + w - 36)}
<path d="M${cx - 13} ${base - 40}h26v40h-26Z" fill="${c.door}"/>
<circle cx="${cx}" cy="${base - 29}" r="8" fill="none" stroke="#2e6b45" stroke-width="3.5"/>
<path d="M${cx - 4} ${base - 22}l4 3l4 -3l-1 6l-3 -2l-3 2Z" fill="#b3263a"/>
<circle cx="${cx + 8}" cy="${base - 18}" r="1.6" fill="#d9b25c"/>
<path d="M${x - 6} ${base - 2}h${w + 12}v6h${-(w + 12)}Z" fill="${p.mid.snow}"/>`
}

const SNOWMAN_X = 444
const SNOWMAN_SCALE = 0.85

function snowman(p: WinterSky): string {
  const base = R(frontCrest(SNOWMAN_X) + 10)
  return `<g transform="translate(${SNOWMAN_X} ${base}) scale(${SNOWMAN_SCALE}) translate(${-SNOWMAN_X} ${-base})">${snowmanAt(p, SNOWMAN_X, base)}</g>`
}

function snowmanAt(p: WinterSky, x: number, base: number): string {
  const s = p.snowman
  const balls: readonly (readonly [number, number])[] = [
    [base - 34, 36],
    [base - 34 * 2 - 18, 26],
    [base - 34 * 2 - 26 * 2 - 10, 19],
  ]
  const lit = balls.map(([cy, r]) => blob(x, cy, r, r)).join('')
  const shade = balls.map(([cy, r]) => `M${x + r * 0.15} ${cy - r}A${r} ${r} 0 0 1 ${x + r * 0.15} ${cy + r}A${r * 0.78} ${r} 0 0 0 ${x + r * 0.15} ${cy - r}Z`).join('')
  const headY = balls[2]![0]
  const midY = balls[1]![0]
  const coal = `${blob(x - 6, headY - 4, 2.4, 2.4)}${blob(x + 6, headY - 4, 2.4, 2.4)}` +
    [-8, -4, 0, 4, 8].map((dx, i) => blob(x + dx, headY + 7 + (i === 0 || i === 4 ? -2 : i === 2 ? 1 : 0), 1.5, 1.5)).join('') +
    [midY - 12, midY, midY + 12].map(y => blob(x, y, 2.6, 2.6)).join('')
  return `<ellipse cx="${x + 10}" cy="${base + 2}" rx="54" ry="9" fill="${p.shadow}" opacity="0.45"/>
<path d="M${x - 22} ${midY - 4}L${x - 66} ${midY - 30}M${x - 52} ${midY - 22}l-6 -14M${x - 56} ${midY - 24}l-14 -2M${x + 22} ${midY - 6}L${x + 64} ${midY - 36}M${x + 50} ${midY - 26}l4 -14M${x + 54} ${midY - 29}l14 0" stroke="#5a3a24" stroke-width="3" stroke-linecap="round" fill="none"/>
<path d="${lit}" fill="${s.lit}"/><path d="${shade}" fill="${s.shade}" opacity="0.7"/>
<path d="M${x - 22} ${headY + 14}Q${x} ${headY + 24} ${x + 22} ${headY + 14}L${x + 23} ${headY + 22}Q${x} ${headY + 32} ${x - 23} ${headY + 22}Z" fill="#b3263a"/>
<path d="M${x + 8} ${headY + 22}l4 30l10 -2l-4 -28Z" fill="#b3263a"/>
<path d="M${x + 10} ${headY + 34}l9 -1v3l-9 1ZM${x + 11} ${headY + 43}l9 -1v3l-9 1Z" fill="#f2f2f2"/>
<path d="M${x - 14} ${headY + 21}h6v8h-6ZM${x + 2} ${headY + 22}h6v8h-6Z" fill="#f2f2f2" opacity="0.85"/>
<path d="${coal}" fill="#1c1c22"/>
<path d="M${x - 1} ${headY + 1}L${x + 24} ${headY + 4}L${x - 1} ${headY + 6}Z" fill="#e8762b"/>
<path d="M${x - 26} ${headY - 16}h52v5h-52ZM${x - 16} ${headY - 46}h32v31h-32Z" fill="#17171d"/>
<path d="M${x - 16} ${headY - 24}h32v6h-32Z" fill="#b3263a"/>
<path d="M${x - 26} ${headY - 17}h52v2h-52ZM${x - 16} ${headY - 47}h32v3h-32Z" fill="${s.lit}" opacity="0.8"/>`
}

// ---- The nativity -----------------------------------------------------------------------------------------------------

const NATIVITY_X = 255
const NATIVITY_SCALE = 1.12

/** The Star of Bethlehem over the stable: eight points with a long lower ray, a soft glow, and a beam of light down. */
function bethlehemStar(p: WinterSky): string {
  const sx = NATIVITY_X + 6
  const sy = 250
  const roof = R(midCrest(NATIVITY_X) + 30) - R(150 * NATIVITY_SCALE)
  let star = ''
  for (let k = 0; k < 16; k++) {
    const a = -Math.PI / 2 + (k * Math.PI) / 8
    const r = k % 2 ? 3.2 : k === 8 ? 50 : k % 4 === 0 ? 24 : 11
    star += `${k ? 'L' : 'M'}${F(sx + Math.cos(a) * r)} ${F(sy + Math.sin(a) * r)}`
  }
  return `<g opacity="${p.bethlehem}">
<path d="M${sx - 2} ${sy + 40}L${sx - 34} ${roof}L${sx + 44} ${roof}L${sx + 2} ${sy + 40}Z" fill="url(#w-beam)"/>
<circle cx="${sx}" cy="${sy}" r="70" fill="url(#w-bstar)"/>
<g class="w-glow"><path d="${star}Z" fill="#fffbea" stroke="#ffe9a8" stroke-width="0.8"/></g>
</g>`
}

/** A resting sheep facing left, its fleece a cluster of puffs. */
const sheep = (x: number, y: number, fleece: string) =>
  `<path d="M${x - 9} ${y + 6}h2.4v9h-2.4ZM${x + 8} ${y + 6}h2.4v9h-2.4Z" fill="#3a3330"/>` +
  `<path d="${blob(x, y, 15, 9)}${blob(x - 9, y - 5, 7, 6)}${blob(x, y - 8, 8, 6)}${blob(x + 9, y - 5, 7, 6)}${blob(x + 12, y + 2, 6, 6)}${blob(x - 12, y + 2, 6, 6)}" fill="${fleece}"/>` +
  `<path d="${blob(x - 18, y - 2, 6, 4.4)}" fill="#3a3330"/><path d="M${x - 16} ${y - 6}l-5 -3l1 4Z" fill="#3a3330"/>`

/**
 * The nativity: an open wooden stable on the left hill, lit from within by a lantern. Mary kneels at the manger,
 * Joseph stands with his staff, the Child lies swaddled in the straw with a soft halo, a donkey looks on from the
 * back of the stable, and two sheep rest outside in the snow.
 */
function nativity(p: WinterSky): string {
  const sx = NATIVITY_X
  const base = R(midCrest(sx) + 30)
  const L = sx - 112
  const Rt = sx + 112
  const top = base - 98
  const peak = base - 150
  const wood = p.cabin.logs
  const dark = p.cabin.line
  const snow = p.mid.snow
  const glow = p.cabin.glow
  const skin = '#e2b48c'
  const straw = '#d9b45a'

  let planks = ''
  for (let x = L + 12; x < Rt; x += 14) planks += `M${x} ${top - 2}h1.4V${base}h-1.4Z`

  let strands = ''
  for (let k = 0; k < 26; k++) {
    const x = L + 6 + hash(k, 1, 91) * (Rt - L - 12)
    const y = base - 2 - hash(k, 2, 91) * 8
    strands += `M${R(x)} ${R(y)}l${F((hash(k, 3, 91) - 0.5) * 14)} ${F(-3 - hash(k, 4, 91) * 4)}`
  }

  // The snow along the eave: one scalloped overhang, not a row of beads.
  const span = Rt - L + 44
  let eave = `M${L - 22} ${top - 4}L${L - 22} ${top}`
  for (let k = 0; k < 12; k++) {
    const x0 = L - 22 + (k * span) / 12
    eave += `Q${R(x0 + span / 24)} ${R(top + 4 + hash(k, 1, 92) * 2.5)} ${R(x0 + span / 12)} ${top}`
  }
  eave += `L${Rt + 22} ${top - 4}Z`

  // Mary, kneeling at the left of the manger, facing it; her veil frames her face from the back.
  const mx = sx - 30
  const mary =
    `<path d="M${mx - 22} ${base - 2}Q${mx - 27} ${base - 38} ${mx - 7} ${base - 52}L${mx + 9} ${base - 52}Q${mx + 22} ${base - 34} ${mx + 20} ${base - 2}Z" fill="#3f6fb0"/>` +
    `<path d="M${mx - 2} ${base - 50}Q${mx + 8} ${base - 30} ${mx + 4} ${base - 2}L${mx + 14} ${base - 2}Q${mx + 16} ${base - 30} ${mx + 8} ${base - 50}Z" fill="#d8c8a6"/>` +
    `<path d="M${mx + 12} ${base - 64}Q${mx + 8} ${base - 73} ${mx - 1} ${base - 72}Q${mx - 12} ${base - 70} ${mx - 12} ${base - 56}L${mx - 13} ${base - 46}Q${mx - 2} ${base - 50} ${mx + 4} ${base - 52}L${mx + 1} ${base - 58}Z" fill="#f1ead8"/>` +
    `<path d="M${mx - 12} ${base - 56}Q${mx - 9} ${base - 68} ${mx - 1} ${base - 71}Q${mx - 7} ${base - 62} ${mx - 6} ${base - 50}L${mx - 13} ${base - 46}Z" fill="#e0d3b8"/>` +
    `<circle cx="${mx + 5}" cy="${base - 61}" r="6.2" fill="${skin}"/>` +
    `<path d="${blob(mx + 17, base - 40, 4, 3.4)}" fill="${skin}"/>`

  // Joseph, standing at the right of the manger with his staff, facing it.
  const jx = sx + 50
  const joseph =
    `<path d="M${jx + 21} ${base - 2}L${jx + 15} ${base - 84}Q${jx + 14} ${base - 95} ${jx + 6} ${base - 93}" stroke="#5a3a24" stroke-width="3.2" stroke-linecap="round" fill="none"/>` +
    `<path d="M${jx - 15} ${base - 2}L${jx - 11} ${base - 60}Q${jx} ${base - 67} ${jx + 10} ${base - 60}L${jx + 16} ${base - 2}Z" fill="#7a5634"/>` +
    `<path d="M${jx + 2} ${base - 62}Q${jx + 16} ${base - 40} ${jx + 15} ${base - 2}L${jx + 4} ${base - 2}Q${jx + 6} ${base - 36} ${jx - 4} ${base - 60}Z" fill="#5e3f25"/>` +
    `<circle cx="${jx - 2}" cy="${base - 72}" r="7.2" fill="${skin}"/>` +
    `<path d="M${jx - 9} ${base - 70}Q${jx - 6} ${base - 84} ${jx + 4} ${base - 81}Q${jx + 10} ${base - 76} ${jx + 8} ${base - 62}L${jx + 2} ${base - 64}Q${jx + 2} ${base - 74} ${jx - 3} ${base - 76}Q${jx - 7} ${base - 74} ${jx - 9} ${base - 70}Z" fill="#c9b089"/>` +
    `<path d="M${jx - 9} ${base - 70}Q${jx - 11} ${base - 61} ${jx - 3} ${base - 61}Q${jx + 1} ${base - 63} ${jx} ${base - 68}Z" fill="#4a3424"/>` +
    `<path d="${blob(jx + 17, base - 50, 3.6, 3.2)}" fill="${skin}"/>`

  // The manger: crossed legs, a trough heaped with straw, the swaddled Child with a halo.
  const manger =
    `<path d="M${sx - 22} ${base - 1}L${sx - 8} ${base - 22}M${sx - 8} ${base - 1}L${sx - 22} ${base - 22}M${sx + 22} ${base - 1}L${sx + 8} ${base - 22}M${sx + 8} ${base - 1}L${sx + 22} ${base - 22}" stroke="${wood}" stroke-width="3" stroke-linecap="round"/>` +
    `<path d="M${sx - 27} ${base - 27}L${sx + 27} ${base - 27}L${sx + 21} ${base - 13}L${sx - 21} ${base - 13}Z" fill="${wood}"/>` +
    `<path d="M${sx - 24} ${base - 20}h48v1.4h-48Z" fill="${dark}" opacity="0.7"/>` +
    `<path d="M${sx - 29} ${base - 26}l4 -5l3 4l4 -6l3 5l4 -5l3 4l4 -6l3 5l4 -5l3 4l4 -6l3 5l4 -5l3 4l3 -4l1 6Z" fill="${straw}"/>` +
    `<circle cx="${sx - 2}" cy="${base - 34}" r="22" fill="url(#w-manger)"/>` +
    `<path d="${blob(sx + 1, base - 31, 13, 6)}" fill="#f6f0e2"/><path d="M${sx - 6} ${base - 33}q8 4 18 1" stroke="#ddd2bb" stroke-width="1" fill="none"/>` +
    `<circle cx="${sx - 11}" cy="${base - 33}" r="4.8" fill="${skin}"/>` +
    `<circle cx="${sx - 11}" cy="${base - 34}" r="8" fill="none" stroke="#f2c94c" stroke-width="1.5" opacity="0.9"/>`

  // A whole donkey standing at the back corner of the stable, side-on, facing the manger: four legs with dark
  // hooves, a lighter belly and muzzle, a dark mane down its neck, a tufted tail, and its long ears up.
  const dx = L + 24
  const body = '#8a8178'
  const deep = '#6f665e'
  const pale = '#b9afa3'
  const donkey =
    `<path d="M${dx - 19} ${base - 32}h4.2v31h-4.2ZM${dx - 11} ${base - 30}h4v29h-4ZM${dx + 9} ${base - 30}h4v29h-4ZM${dx + 16} ${base - 32}h4.2v31h-4.2Z" fill="${deep}"/>` +
    `<path d="M${dx - 19.5} ${base - 4}h5v3h-5ZM${dx - 11.5} ${base - 4}h5v3h-5ZM${dx + 8.5} ${base - 4}h5v3h-5ZM${dx + 15.5} ${base - 4}h5v3h-5Z" fill="#2e2824"/>` +
    `<path d="M${dx - 24} ${base - 44}q-7 8 -5 22l3.4 -0.6q-1.6 -11 3.4 -18Z" fill="${deep}"/><path d="${blob(dx - 28, base - 21, 2.6, 3.6)}" fill="#3a3330"/>` +
    `<path d="${blob(dx, base - 39, 25, 13)}" fill="${body}"/><path d="${blob(dx + 1, base - 31, 18, 5.5)}" fill="${pale}"/>` +
    `<path d="M${dx + 13} ${base - 46}L${dx + 23} ${base - 67}L${dx + 32} ${base - 63}L${dx + 24} ${base - 36}Z" fill="${body}"/>` +
    `<path d="M${dx + 14} ${base - 48}l9 -20l3 2l-8 19Z" fill="#4a4038"/>` +
    `<path d="M${dx + 26} ${base - 67}l-4 -17l6 3ZM${dx + 30} ${base - 68}l2 -17l4.5 4Z" fill="${deep}"/>` +
    `<path d="M${dx + 26} ${base - 70}l-2 -10l2 1ZM${dx + 31} ${base - 71}l1.4 -10l1.6 2Z" fill="${pale}" opacity="0.7"/>` +
    `<path d="${blob(dx + 31, base - 62, 11, 7)}" fill="${body}"/><path d="${blob(dx + 39, base - 59, 5.5, 5)}" fill="${pale}"/>` +
    `<circle cx="${dx + 31}" cy="${base - 65}" r="1.3" fill="#1c1c22"/><circle cx="${dx + 42}" cy="${base - 59}" r="0.9" fill="#3a3330"/>`

  const lx = Rt - 24
  const lantern =
    `<path d="M${lx} ${top + 3}v10" stroke="${dark}" stroke-width="1.2"/>` +
    `<circle cx="${lx}" cy="${top + 21}" r="22" fill="url(#w-manger)" opacity="${glow}"/>` +
    `<path d="M${lx - 5} ${top + 13}h10v15h-10Z" fill="${dark}"/><rect class="w-glow" x="${lx - 3}" y="${top + 15}" width="6" height="11" fill="#ffcf6b" opacity="${glow}"/>`

  return `<g transform="translate(${sx} ${base}) scale(${NATIVITY_SCALE}) translate(${-sx} ${-base})">
<ellipse cx="${sx}" cy="${base + 4}" rx="150" ry="14" fill="${p.shadow}" opacity="0.4"/>
<path d="M${L - 4} ${top}L${sx} ${peak + 8}L${Rt + 4} ${top}Z" fill="${dark}"/>
<rect x="${L}" y="${top}" width="${Rt - L}" height="${base - top}" fill="${dark}"/>
<path d="${planks}" fill="${wood}" opacity="0.45"/>
<ellipse cx="${sx}" cy="${base - 36}" rx="136" ry="66" fill="url(#w-manger)" opacity="${glow}"/>
<path d="M${L} ${base}Q${sx} ${base - 16} ${Rt} ${base}Z" fill="${straw}" opacity="0.85"/>
<path d="${strands}" stroke="${straw}" stroke-width="1.2" stroke-linecap="round" fill="none"/>
${donkey}${mary}${joseph}${manger}${lantern}
<path d="M${L - 3} ${top - 2}h7V${base}h-7ZM${Rt - 4} ${top - 2}h7V${base}h-7Z" fill="${wood}"/>
<path d="M${L - 10} ${top - 6}h${Rt - L + 20}v7h${-(Rt - L + 20)}Z" fill="${wood}"/>
<path d="M${L - 20} ${top + 2}L${sx} ${peak - 4}L${sx + 2} ${peak + 4}L${L - 8} ${top + 6}ZM${Rt + 20} ${top + 2}L${sx} ${peak - 4}L${sx - 2} ${peak + 4}L${Rt + 8} ${top + 6}Z" fill="${wood}"/>
<path d="M${L - 22} ${top}L${sx} ${peak - 12}L${Rt + 22} ${top}Q${Rt} ${top + 5} ${Rt - 20} ${top + 1}L${sx} ${peak - 2}L${L + 20} ${top + 1}Q${L} ${top + 5} ${L - 22} ${top}Z" fill="${snow}"/>
<path d="${eave}" fill="${snow}"/>
${sheep(sx - 56, base + 22, '#efe9dc')}${sheep(sx - 18, base + 32, '#e8e1d2')}
</g>`
}

const LIGHT_COLORS = ['#ff6b6b', '#ffd36b', '#6bc2ff', '#86f0a0', '#ffb36b', '#f3f0ff']
const BAUBLE_COLORS = ['#c9283e', '#e3b341', '#3c7fc0', '#d9dde6', '#a33a8f']

function christmasTree(p: WinterSky): string {
  const x = 1336
  const base = R(frontCrest(1336) + 22)
  const h = 230
  const tiers = 6
  const acc = ink()
  pine(acc, x, base, h, 77, tiers, 0.55)

  const step = (h - h * 0.09) / (tiers + 0.7)
  const tierBottom = (i: number) => base - h + i * step + step * 1.7
  const halfAt = (i: number) => h * (0.08 + 0.29 * ((i + 1) / tiers))

  let tinsel = ''
  for (const i of [1, 3, 5]) {
    const yB = tierBottom(i) - step * 0.6
    const hw = halfAt(i) * 0.82
    tinsel += `M${R(x - hw)} ${R(yB - 10)}Q${x} ${R(yB + 12)} ${R(x + hw)} ${R(yB - 16)}`
  }

  let baubles = ''
  let shine = ''
  let n = 0
  for (let i = 1; i < tiers; i++) {
    const yB = tierBottom(i)
    const hw = halfAt(i)
    const per = 2 + Math.floor(i / 2)
    for (let k = 0; k < per; k++) {
      const t = (k + 0.5) / per
      const bx = x - hw * 0.75 + t * hw * 1.5
      const by = yB - step * 0.35 - Math.abs(t - 0.5) * 6
      const r = 4.2 + (n % 3) * 0.6
      baubles += `<circle cx="${R(bx)}" cy="${R(by)}" r="${F(r)}" fill="${BAUBLE_COLORS[n % BAUBLE_COLORS.length]}"/>`
      shine += blob(bx - r * 0.35, by - r * 0.35, r * 0.32, r * 0.32)
      n++
    }
  }

  let lights = ''
  let m = 0
  for (let i = 0; i < tiers; i++) {
    const yB = tierBottom(i) - step * 0.15
    const hw = halfAt(i) * 0.92
    const count = 3 + i
    for (let k = 0; k < count; k++) {
      const t = (k + 0.5) / count
      const lx = x - hw + t * hw * 2
      const ly = yB - Math.sin(t * Math.PI) * 6
      const color = LIGHT_COLORS[m % LIGHT_COLORS.length]
      lights += `<circle cx="${R(lx)}" cy="${R(ly)}" r="7" fill="${color}" opacity="0.22"/><circle class="w-light" cx="${R(lx)}" cy="${R(ly)}" r="2.6" fill="${color}" style="animation-delay:-${F((m * 0.83) % 5)}s"/>`
      m++
    }
  }

  const top = base - h - 6
  let star = ''
  for (let k = 0; k < 10; k++) {
    const a = -Math.PI / 2 + (k * Math.PI) / 5
    const r = k % 2 ? 6 : 15
    star += `${k ? 'L' : 'M'}${F(x + Math.cos(a) * r)} ${F(top + Math.sin(a) * r)}`
  }
  let rays = ''
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4
    rays += `M${F(x + Math.cos(a) * 18)} ${F(top + Math.sin(a) * 18)}L${F(x + Math.cos(a) * (k % 2 ? 26 : 34))} ${F(top + Math.sin(a) * (k % 2 ? 26 : 34))}`
  }

  const gift = (gx: number, gw: number, gh: number, box: string, ribbon: string) => {
    const gy = base - gh + 4
    return `<rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" fill="${box}"/><rect x="${gx}" y="${gy}" width="${gw}" height="4" fill="#000" opacity="0.12"/>` +
      `<path d="M${gx + gw / 2 - 2} ${gy}h4v${gh}h-4ZM${gx} ${gy + gh / 2 - 2}h${gw}v4h${-gw}Z" fill="${ribbon}"/>` +
      `<path d="${blob(gx + gw / 2 - 5, gy - 3, 5, 3.4)}${blob(gx + gw / 2 + 5, gy - 3, 5, 3.4)}" fill="${ribbon}"/>`
  }

  return `<ellipse cx="${x}" cy="${base - 60}" rx="150" ry="130" fill="url(#w-treeglow)" opacity="${p.lights * 0.7}"/>
<ellipse cx="${x + 14}" cy="${base + 4}" rx="110" ry="12" fill="${p.shadow}" opacity="0.45"/>
${inkPaths(acc, p.tree)}
<path d="${tinsel}" stroke="#e8c04a" stroke-width="2.4" fill="none" opacity="0.9" stroke-linecap="round"/>
${baubles}<path d="${shine}" fill="#ffffff" opacity="0.55"/>
<g opacity="${p.lights}">${lights}</g>
<g class="w-glow"><path d="${rays}" stroke="#f6d76b" stroke-width="1.6" stroke-linecap="round" opacity="0.7"/><path d="${star}Z" fill="#f2c94c" stroke="#fff1b0" stroke-width="1"/></g>
${gift(x - 92, 34, 26, '#b3263a', '#e8c04a')}${gift(x - 52, 26, 20, '#2f6f8f', '#f2f2f2')}${gift(x + 44, 40, 30, '#2e7d4f', '#c9283e')}${gift(x + 88, 24, 18, '#e3b341', '#b3263a')}
<path d="M${x - 130} ${base + 6}Q${x} ${base - 14} ${x + 140} ${base + 6}Z" fill="${p.front.snow}"/>`
}

// ---- Falling snow -----------------------------------------------------------------------------------------------------

type SnowLayer = { seed: number; count: number; r: readonly [number, number]; opacity: number; seconds: readonly number[]; sway: number; everywhere: boolean }

const SNOW_FAINT: SnowLayer = { seed: 201, count: 95, r: [0.9, 1.8], opacity: 0.45, seconds: [64], sway: 19, everywhere: true }
const SNOW_MIDDLE: SnowLayer = { seed: 211, count: 115, r: [1.4, 2.6], opacity: 0.7, seconds: [44, 53], sway: 14.5, everywhere: false }
const SNOW_NEAR: SnowLayer = { seed: 221, count: 70, r: [2.4, 4.2], opacity: 0.85, seconds: [31, 38], sway: 11.5, everywhere: false }

/**
 * One layer of falling snow. Each band of a layer is ONE group (its flakes twice over, a screen apart, so the loop has
 * no seam) that carries both motions: the fall on `transform`, the sway on `translate`. Every moving element costs
 * the app a window-sized layer each frame, so a scene has five of them. Only the faint layer crosses the reading column.
 */
function snowLayer(layer: SnowLayer, p: WinterSky): string {
  const bands = layer.seconds.map(() => '')
  let made = 0
  for (let i = 0; made < layer.count && i < layer.count * 10; i++) {
    const x = hash(i, 1, layer.seed) * W
    const keep = layer.everywhere ? 1 : 0.06 + 0.94 * edgeness(x)
    if (hash(i, 2, layer.seed) > keep) continue
    const y = hash(i, 3, layer.seed) * H
    const r = layer.r[0] + hash(i, 4, layer.seed) * (layer.r[1] - layer.r[0])
    const which = layer.everywhere ? 0 : x < W / 2 ? 0 : Math.min(1, bands.length - 1)
    bands[which] += blob(x, y, r, r) + blob(x, y - H, r, r)
    made++
  }
  return bands
    .map((d, i) => {
      const s = layer.seconds[i] ?? 50
      return `<path class="w-snow" d="${d}" fill="${p.flake}" fill-opacity="${F(layer.opacity * p.flakeOp * 100) === '0' ? 0 : (layer.opacity * p.flakeOp).toFixed(2)}" style="animation-duration:${s}s,${layer.sway}s;animation-delay:-${F(s * (0.21 + i * 0.33))}s,-${i * 6 + (layer.seed % 7)}s"/>`
    })
    .join('')
}

function foreground(p: WinterSky): string {
  const left = `M0 ${H}V930Q90 905 190 932Q260 952 330 ${H}Z`
  const right = `M${W} ${H}V915Q1500 896 1400 928Q1330 950 1280 ${H}Z`
  let glints = ''
  for (let i = 0; i < 40; i++) {
    const side = i % 2
    const x = side ? W - hash(i, 1, 301) * 300 : hash(i, 1, 301) * 300
    const y = 945 + hash(i, 2, 301) * 50
    const r = 0.7 + hash(i, 3, 301) * 1.2
    glints += blob(x, y, r, r)
  }
  return `<path d="${left}${right}" fill="url(#w-drift)"/><path d="${glints}" fill="${p.glint}" opacity="${p.glintOp}"/>`
}

// ---- The whole winter scene -------------------------------------------------------------------------------------------

const MID_PINES: readonly (readonly [number, number])[] = [
  [40, 170], [336, 124], [470, 96],
  [1290, 112], [1352, 146], [1440, 128], [1508, 168], [1578, 122],
]
const NEAR_PINES: readonly (readonly [number, number, number])[] = [
  [-30, 470, 7], [60, 340, 6], [1566, 400, 6], [1660, 480, 7],
]

function winterScene(p: WinterSky): string {
  const [s0, s1, s2, s3, s4, s5] = p.sky
  const o = p.orb

  const mid = ink()
  MID_PINES.forEach(([x, h], i) => pine(mid, x, R(midCrest(x) + 34 + hash(i, 1, 81) * 8), h, 300 + i, 5, 0.8))
  const near = ink()
  NEAR_PINES.forEach(([x, h, tiers], i) => pine(near, x, H + 30, h, 400 + i, tiers, 1))

  const defs = `<defs>
<linearGradient id="w-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s0}"/><stop offset="0.18" stop-color="${s1}"/><stop offset="0.36" stop-color="${s2}"/><stop offset="0.52" stop-color="${s3}"/><stop offset="0.64" stop-color="${s4}"/><stop offset="0.74" stop-color="${s5}"/></linearGradient>
<radialGradient id="w-halo" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${o.halo}" stop-opacity="${o.haloOp}"/><stop offset="0.35" stop-color="${o.halo}" stop-opacity="${F(o.haloOp * 0.45)}"/><stop offset="1" stop-color="${o.halo}" stop-opacity="0"/></radialGradient>
<radialGradient id="w-rose" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${p.rose?.color ?? s5}" stop-opacity="${p.rose?.op ?? 0}"/><stop offset="1" stop-color="${p.rose?.color ?? s5}" stop-opacity="0"/></radialGradient>
<linearGradient id="w-haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.mountain.haze}" stop-opacity="0"/><stop offset="1" stop-color="${p.mountain.haze}" stop-opacity="0.75"/></linearGradient>
<linearGradient id="w-far" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.far.top}"/><stop offset="1" stop-color="${p.far.bottom}"/></linearGradient>
<linearGradient id="w-mid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.mid.top}"/><stop offset="1" stop-color="${p.mid.bottom}"/></linearGradient>
<linearGradient id="w-front" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.front.top}"/><stop offset="1" stop-color="${p.front.bottom}"/></linearGradient>
<linearGradient id="w-drift" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.front.snow}"/><stop offset="1" stop-color="${p.front.bottom}"/></linearGradient>
<linearGradient id="w-ice" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.ice.sheen}" stop-opacity="0.9"/><stop offset="0.5" stop-color="${p.ice.body}"/><stop offset="1" stop-color="${p.ice.body}"/></linearGradient>
<linearGradient id="w-aur-a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cf2c0" stop-opacity="0"/><stop offset="0.45" stop-color="#5fe0b0" stop-opacity="0.55"/><stop offset="0.8" stop-color="#3fae9a" stop-opacity="0.25"/><stop offset="1" stop-color="#3fae9a" stop-opacity="0"/></linearGradient>
<linearGradient id="w-aur-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b48cff" stop-opacity="0"/><stop offset="0.5" stop-color="#8f7bff" stop-opacity="0.35"/><stop offset="1" stop-color="#5fe0b0" stop-opacity="0"/></linearGradient>
<radialGradient id="w-lamp" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ffb65c" stop-opacity="0.32"/><stop offset="1" stop-color="#ffb65c" stop-opacity="0"/></radialGradient>
<radialGradient id="w-treeglow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ffd27a" stop-opacity="0.3"/><stop offset="0.6" stop-color="#ff9a6b" stop-opacity="0.1"/><stop offset="1" stop-color="#ff9a6b" stop-opacity="0"/></radialGradient>
<radialGradient id="w-manger" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ffd890" stop-opacity="0.55"/><stop offset="0.5" stop-color="#ffc070" stop-opacity="0.2"/><stop offset="1" stop-color="#ffc070" stop-opacity="0"/></radialGradient>
<radialGradient id="w-bstar" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fff6d6" stop-opacity="0.75"/><stop offset="0.3" stop-color="#fff0c0" stop-opacity="0.25"/><stop offset="1" stop-color="#fff0c0" stop-opacity="0"/></radialGradient>
<linearGradient id="w-beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff4c8" stop-opacity="0.2"/><stop offset="0.7" stop-color="#fff4c8" stop-opacity="0.06"/><stop offset="1" stop-color="#fff4c8" stop-opacity="0"/></linearGradient>
<mask id="w-crescent"><rect width="${W}" height="${H}" fill="#fff"/>${o.kind === 'crescent' ? `<circle cx="${o.cx + o.r * 0.55}" cy="${o.cy - o.r * 0.25}" r="${o.r * 0.95}" fill="#000"/>` : ''}</mask>
</defs>`

  const style = `<style>
.w-snow { animation-name: w-fall, w-sway; animation-timing-function: linear, ease-in-out; animation-iteration-count: infinite, infinite; animation-direction: normal, alternate; }
.w-aurora { animation: w-drift 46s ease-in-out infinite alternate; }
.w-cloud { animation: w-cloud 160s ease-in-out infinite alternate; }
.w-glow { animation: w-glow 7s ease-in-out infinite alternate; }
.w-light { animation: w-twinkle 5s ease-in-out infinite alternate; }
.w-smoke { animation: w-rise 9s ease-out infinite; }
@keyframes w-fall { from { transform: translateY(0px); } to { transform: translateY(${H}px); } }
@keyframes w-sway { from { translate: -22px 0px; } to { translate: 14px 0px; } }
@keyframes w-drift { from { transform: translateX(-40px); opacity: 0.75; } to { transform: translateX(40px); opacity: 1; } }
@keyframes w-cloud { from { transform: translateX(-50px); } to { transform: translateX(50px); } }
@keyframes w-glow { from { opacity: 0.78; } to { opacity: 1; } }
@keyframes w-twinkle { from { opacity: 0.5; } to { opacity: 1; } }
@keyframes w-rise { from { transform: translate(0px, 0px) scale(0.6); opacity: 0.8; } to { transform: translate(26px, -110px) scale(1.6); opacity: 0; } }
@media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
</style>`

  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
${defs}
${style}
<rect width="${W}" height="${H}" fill="url(#w-sky)"/>
${stars(p)}
${aurora(p)}
${orb(p)}
${clouds(p)}
<ellipse cx="1150" cy="700" rx="760" ry="230" fill="url(#w-rose)"/>
${mountains(p)}
<path d="${hillPath(backCrest)}" fill="url(#w-far)"/>
${farForest(p)}
${snowLayer(SNOW_FAINT, p)}
<path d="${hillPath(midCrest)}" fill="url(#w-mid)"/>
${hillDetail(midCrest, p, 91, 1)}
${pond(p)}
${inkPaths(mid, p.mid)}
${bethlehemStar(p)}
${nativity(p)}
${cabin(p)}
${snowLayer(SNOW_MIDDLE, p)}
<path d="${hillPath(frontCrest)}" fill="url(#w-front)"/>
${hillDetail(frontCrest, p, 93, 1.4)}
${snowman(p)}
${christmasTree(p)}
${inkPaths(near, p.front)}
${foreground(p)}
${snowLayer(SNOW_NEAR, p)}
</svg>`
}

// ===================================================================================================================

/** The winter scenes, one per time of day. */
export const winterScenes = (): Record<Phase, string> =>
  Object.fromEntries(PHASES.map(p => [p, winterScene(WINTER_SKIES[p])])) as Record<Phase, string>
