// Independence Day by a lake: a white bandstand hung with bunting at the left, a big flag waving at the right, a
// picnic on a gingham blanket, white picket fences with swags, a little town with a church steeple across the water.
// After dark, fireworks bloom slowly over the lake and their colors shimmer in it, and fireflies drift in the grass.
// Each burst brightens once every seven to nine seconds: far below the rate at which a scene counts as flashing.

import { PHASES, type Phase } from './calendar'
import { blob, clouds, edgeness, F, H, hash, type Orb, orb, R, stars, W } from './scenes'

type Hex = `#${string}`

/** Mixes two six-digit hex colors: t = 0 gives a, 1 gives b. */
export const mix = (a: string, b: string, t: number): Hex => {
  const pa = [1, 3, 5].map(i => parseInt(a.slice(i, i + 2), 16))
  const pb = [1, 3, 5].map(i => parseInt(b.slice(i, i + 2), 16))
  return `#${pa.map((v, i) => Math.round(v + (pb[i]! - v) * t).toString(16).padStart(2, '0')).join('')}`
}

type JulySky = {
  sky: readonly [string, string, string, string, string, string]
  cloud: string
  cloudShade: string
  cloudOp: number
  stars: number
  orb: Orb
  fireworks: number
  fireflies: number
  lights: number
  /** How far the foreground's own colors sink toward the night: 0 by day. */
  dim: number
  night: string
  lake: readonly [string, string]
  shimmer: string
  far: { trees: string; light: string; wall: string; roof: string; windows: number }
  grass: readonly [string, string]
  tuft: string
  oak: { dark: string; light: string; trunk: string }
}

const JULY_SKIES: Record<Phase, JulySky> = {
  day: {
    sky: ['#3f86d8', '#5a98e0', '#78ade8', '#98c2ee', '#b8d6f2', '#d3e6f6'],
    cloud: '#ffffff', cloudShade: '#d3e2ef', cloudOp: 0.9, stars: 0,
    orb: { kind: 'sun', cx: 1180, cy: 170, r: 42, color: '#fffbea', halo: '#fff4cc', haloR: 280, haloOp: 0.55 },
    fireworks: 0, fireflies: 0, lights: 0, dim: 0, night: '#0a1022',
    lake: ['#6aaad6', '#3f7fb3'], shimmer: '#e2f1fb',
    far: { trees: '#5d8a5a', light: '#79a46e', wall: '#efe9dd', roof: '#9a4a3a', windows: 0 },
    grass: ['#7fb85a', '#5e9a42'], tuft: '#4f8a38',
    oak: { dark: '#3f6e3a', light: '#5f9450', trunk: '#5e4630' },
  },
  golden: {
    sky: ['#5a7fc0', '#8a92c4', '#c9a3a8', '#eab38a', '#f6c98c', '#fadcaa'],
    cloud: '#ffe2c8', cloudShade: '#d6a39c', cloudOp: 0.75, stars: 0,
    orb: { kind: 'sun', cx: 1240, cy: 560, r: 54, color: '#fff0c4', halo: '#ffc888', haloR: 360, haloOp: 0.6 },
    fireworks: 0, fireflies: 0.25, lights: 0.35, dim: 0.08, night: '#2a1a1a',
    lake: ['#c9a6a0', '#7a7fa6'], shimmer: '#ffe6c8',
    far: { trees: '#5f7a4e', light: '#8a9a5c', wall: '#f0dcc4', roof: '#9a4a3a', windows: 0.15 },
    grass: ['#8fb058', '#6d9040'], tuft: '#5c7a34',
    oak: { dark: '#405e34', light: '#6f8a44', trunk: '#5a4230' },
  },
  dusk: {
    sky: ['#141c44', '#22285a', '#3c3470', '#5e4479', '#8c5878', '#b46c70'],
    cloud: '#3a3768', cloudShade: '#25234c', cloudOp: 0.5, stars: 0.4,
    orb: { kind: 'crescent', cx: 1290, cy: 200, r: 24, color: '#f3efe2', crater: '#d8d2c2', halo: '#b9b0d6', haloR: 150, haloOp: 0.3 },
    fireworks: 0.9, fireflies: 0.85, lights: 0.9, dim: 0.42, night: '#121634',
    lake: ['#4a3f6e', '#222a4c'], shimmer: '#a998c8',
    far: { trees: '#1f2638', light: '#2c3348', wall: '#4a4866', roof: '#3a2e44', windows: 0.85 },
    grass: ['#2e3d3c', '#202c2c'], tuft: '#1d2828',
    oak: { dark: '#16202a', light: '#1f2c34', trunk: '#1a1618' },
  },
  night: {
    sky: ['#04071a', '#0a1030', '#101a3e', '#18224a', '#1f2a50', '#263256'],
    cloud: '#1a2244', cloudShade: '#10162c', cloudOp: 0.4, stars: 1,
    orb: { kind: 'crescent', cx: 1300, cy: 160, r: 26, color: '#f4f1e8', crater: '#d6d2c6', halo: '#c9d2ee', haloR: 170, haloOp: 0.3 },
    fireworks: 1, fireflies: 1, lights: 1, dim: 0.55, night: '#070c1c',
    lake: ['#1b2446', '#0d1428'], shimmer: '#7a86b8',
    far: { trees: '#0f1624', light: '#18202e', wall: '#2a2e48', roof: '#1e1a2c', windows: 1 },
    grass: ['#1a2620', '#111a16'], tuft: '#0e1612',
    oak: { dark: '#0c1418', light: '#121c20', trunk: '#100e0e' },
  },
}

const RED = '#b22234'
const WHITE = '#ffffff'
const BLUE = '#3c3b6e'

const SHORE = 600
const lakeBottom = (x: number) => 748 - edgeness(x) * 26 + Math.sin(x * 0.004 + 1) * 8
const farLine = (x: number) => SHORE - 8 + Math.sin(x * 0.009) * 4

// ---- Fireworks ----------------------------------------------------------------------------------------------------------

type Burst = readonly [number, number, number, string, string, number, number]

/** [x, y, radius, color, second color, seconds per cycle, delay]. */
const BURSTS: readonly Burst[] = [
  [250, 180, 96, RED, '#ffd9de', 8, 0],
  [540, 110, 72, '#5b8cff', WHITE, 9, -3.2],
  [1170, 150, 104, '#ffd15c', '#fff2c2', 7.5, -5.6],
  [1420, 270, 80, RED, WHITE, 8.5, -1.7],
  [820, 80, 60, WHITE, '#9ec0ff', 9.5, -6.8],
  [960, 270, 66, '#5b8cff', '#ff8a9a', 8.2, -4.4],
]

function burstArt([cx, cy, r, c1, c2]: Burst, seed: number): string {
  let rays1 = ''
  let rays2 = ''
  let tips = ''
  const n = 30
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2 + hash(k, 1, seed) * 0.12
    const len = r * (0.82 + hash(k, 2, seed) * 0.22)
    const x0 = cx + Math.cos(a) * r * 0.22
    const y0 = cy + Math.sin(a) * r * 0.22
    const x1 = cx + Math.cos(a) * len
    const y1 = cy + Math.sin(a) * len + len * 0.12
    const mxp = cx + Math.cos(a) * len * 0.6
    const myp = cy + Math.sin(a) * len * 0.6
    const ray = `M${R(x0)} ${R(y0)}Q${R(mxp)} ${R(myp)} ${R(x1)} ${R(y1)}`
    if (k % 2) rays1 += ray
    else rays2 += ray
    tips += blob(x1, y1, 2.3, 2.3)
  }
  return `<circle cx="${cx}" cy="${cy}" r="${R(r * 1.25)}" fill="url(#f-glow)"/>` +
    `<path d="${rays1}" stroke="${c1}" stroke-width="2" stroke-linecap="round" fill="none"/>` +
    `<path d="${rays2}" stroke="${c2}" stroke-width="1.6" stroke-linecap="round" fill="none"/>` +
    `<path d="${tips}" fill="${c2}"/>`
}

function fireworks(p: JulySky): { sky: string; lake: string } {
  if (p.fireworks <= 0) return { sky: '', lake: '' }
  let sky = ''
  let lake = ''
  BURSTS.forEach((b, i) => {
    const [cx, cy, , , , seconds, delay] = b
    const art = burstArt(b, 700 + i)
    const timing = `animation-duration:${seconds}s;animation-delay:${delay}s`
    // a faint trail from the shore up to the burst
    sky += `<path d="M${cx - 6} ${SHORE - 4}Q${cx + 10} ${R((SHORE + cy) / 2)} ${cx} ${R(cy + 10)}" stroke="#ffffff" stroke-width="1" opacity="0.12" fill="none"/>`
    sky += `<g class="f-burst" style="transform-origin:${cx}px ${cy}px;${timing}">${art}</g>`
    // its reflection: the same burst flipped about the shore line, squashed, under the water's surface
    const ry = SHORE + (SHORE - cy) * 0.35
    lake += `<g class="f-burst" style="transform-origin:${cx}px ${R(ry)}px;${timing}"><g transform="translate(0 ${R(ry)}) scale(1 -0.35) translate(0 ${-cy})">${art}</g></g>`
  })
  return { sky: `<g opacity="${p.fireworks}">${sky}</g>`, lake: `<g opacity="${F(p.fireworks * 0.35)}">${lake}</g>` }
}

// ---- Far shore ----------------------------------------------------------------------------------------------------------

function farShore(p: JulySky): string {
  let trees = ''
  let light = ''
  for (let k = 0; k < 70; k++) {
    const x = (k / 70) * W + hash(k, 1, 711) * 20
    const r = 14 + hash(k, 2, 711) * 16
    const y = farLine(x) - r * 0.6
    trees += blob(x, y, r * 1.1, r)
    light += blob(x - r * 0.3, y - r * 0.35, r * 0.6, r * 0.45)
  }
  let walls = ''
  let roofs = ''
  let windows = ''
  for (let k = 0; k < 9; k++) {
    const hx = 540 + k * 36 + hash(k, 1, 712) * 10
    const hw = 24 + hash(k, 2, 712) * 8
    const hh = 16 + hash(k, 3, 712) * 12
    const by = farLine(hx) + 2
    walls += `M${R(hx)} ${R(by)}v${-R(hh)}h${R(hw)}v${R(hh)}Z`
    roofs += `M${R(hx - 3)} ${R(by - hh)}L${R(hx + hw / 2)} ${R(by - hh - 12)}L${R(hx + hw + 3)} ${R(by - hh)}Z`
    windows += `M${R(hx + 5)} ${R(by - hh + 5)}h4v5h-4ZM${R(hx + hw - 9)} ${R(by - hh + 5)}h4v5h-4Z`
  }
  // the church: nave, tower, steeple and cross
  const cx = 720
  const cb = farLine(cx) + 2
  walls += `M${cx - 22} ${R(cb)}v-34h44v34ZM${cx - 8} ${R(cb - 34)}v-30h16v30Z`
  roofs += `M${cx - 25} ${R(cb - 34)}L${cx} ${R(cb - 50)}L${cx + 25} ${R(cb - 34)}ZM${cx - 10} ${R(cb - 64)}L${cx} ${R(cb - 108)}L${cx + 10} ${R(cb - 64)}Z`
  walls += `M${cx - 1} ${R(cb - 118)}h2v12h-2ZM${cx - 5} ${R(cb - 114)}h10v2h-10Z`
  windows += `M${cx - 3} ${R(cb - 56)}h6v8h-6ZM${cx - 14} ${R(cb - 24)}h5v12h-5ZM${cx + 9} ${R(cb - 24)}h5v12h-5Z`
  return `<path d="${trees}" fill="${p.far.trees}"/><path d="${light}" fill="${p.far.light}" opacity="0.6"/>
<path d="${walls}" fill="${p.far.wall}"/><path d="${roofs}" fill="${p.far.roof}"/>
${p.far.windows > 0 ? `<path d="${windows}" fill="#ffd27a" opacity="${p.far.windows}"/>` : ''}`
}

function lake(p: JulySky, reflections: string): string {
  let body = `M0 ${SHORE}H${W}V${R(lakeBottom(W))}`
  for (let x = W; x >= 0; x -= 32) body += `L${x} ${R(lakeBottom(x))}`
  body += 'Z'
  let shimmer = ''
  for (let k = 0; k < 60; k++) {
    const x = hash(k, 1, 721) * W
    const y = SHORE + 6 + hash(k, 2, 721) * 130
    const w = 14 + hash(k, 3, 721) * 50
    shimmer += `M${R(x)} ${R(y)}h${R(w)}v1.3h${-R(w)}Z`
  }
  // the sun's or moon's path on the water: short bright strokes, widest near the far shore
  const o = p.orb
  let glint = ''
  for (let k = 0; k < 16; k++) {
    const y = SHORE + 5 + k * 8
    const w = (54 - k * 2.4) * (0.6 + hash(k, 1, 722) * 0.6)
    const x = o.cx - w / 2 + (hash(k, 2, 722) - 0.5) * 14
    glint += `M${R(x)} ${y}h${R(w)}v1.8h${-R(w)}Z`
  }
  return `<path d="${body}" fill="url(#f-lake)"/>
<g clip-path="url(#f-water)">${reflections}</g>
<path d="${glint}" fill="${o.color}" opacity="0.55"/>
<path d="${shimmer}" fill="${p.shimmer}" opacity="0.5"/>`
}

// ---- Near shore ---------------------------------------------------------------------------------------------------------

function oak(p: JulySky, x: number, base: number, h: number, seed: number): string {
  const trunk = `M${x - 14} ${base}Q${x - 8} ${R(base - h * 0.35)} ${x - 6} ${R(base - h * 0.55)}L${x + 6} ${R(base - h * 0.55)}Q${x + 10} ${R(base - h * 0.3)} ${x + 16} ${base}Z` +
    `M${x - 4} ${R(base - h * 0.5)}Q${x - 30} ${R(base - h * 0.6)} ${x - 46} ${R(base - h * 0.72)}l4 4Q${x - 26} ${R(base - h * 0.56)} ${x + 2} ${R(base - h * 0.44)}Z` +
    `M${x + 4} ${R(base - h * 0.52)}Q${x + 28} ${R(base - h * 0.62)} ${x + 40} ${R(base - h * 0.76)}l-4 4Q${x + 24} ${R(base - h * 0.6)} ${x - 2} ${R(base - h * 0.46)}Z`
  let dark = ''
  let light = ''
  for (let k = 0; k < 22; k++) {
    const a = hash(seed, k, 731) * Math.PI * 2
    const d = Math.sqrt(hash(seed, k, 732)) * h * 0.36
    const bx = x + Math.cos(a) * d * 1.25
    const by = base - h * 0.74 + Math.sin(a) * d * 0.75
    const r = h * (0.1 + hash(seed, k, 733) * 0.07)
    dark += blob(bx, by, r * 1.15, r)
    if (Math.sin(a) < 0.2) light += blob(bx - r * 0.25, by - r * 0.3, r * 0.75, r * 0.55)
  }
  return `<path d="${trunk}" fill="${p.oak.trunk}"/><path d="${dark}" fill="${p.oak.dark}"/><path d="${light}" fill="${p.oak.light}" opacity="0.75"/>`
}

/** A pleated bunting fan: half a disc hanging from a rail, in bands of red, white and blue. */
function fan(x: number, y: number, r: number, dim: (c: string) => string): string {
  const half = (rr: number) => `M${R(x - rr)} ${y}A${rr} ${rr} 0 0 0 ${R(x + rr)} ${y}Z`
  let pleats = ''
  for (let k = 1; k < 8; k++) {
    const a = (k / 8) * Math.PI
    pleats += `M${x} ${y}L${R(x - Math.cos(a) * r)} ${R(y + Math.sin(a) * r)}`
  }
  return `<path d="${half(r)}" fill="${dim(RED)}"/><path d="${half(r * 0.72)}" fill="${dim(WHITE)}"/><path d="${half(r * 0.4)}" fill="${dim(BLUE)}"/>` +
    `<path d="${pleats}" stroke="#000" stroke-width="0.8" opacity="0.18"/>`
}

function bandstand(p: JulySky, dim: (c: string) => string): string {
  const x0 = 92
  const x1 = 372
  const cx = (x0 + x1) / 2
  const floor = 800
  const eave = 690
  const peak = 596
  const white = dim('#f4f1ea')
  const shade = dim('#cfc9bc')
  const roof = dim('#7a3a34')
  const posts = [104, 168, 232, 296, 360]
  let postPath = ''
  let balusters = ''
  posts.forEach(px => { postPath += `M${px - 4} ${eave}h8v${floor - eave}h-8Z` })
  for (let bx = x0 + 6; bx < x1; bx += 7) balusters += `M${bx} 766h2v30h-2Z`
  let fans = ''
  for (let k = 0; k < posts.length - 1; k++) fans += fan((posts[k]! + posts[k + 1]!) / 2, 760, 24, dim)
  let scallops = ''
  for (let sx = x0 - 14; sx < x1 + 14; sx += 14) scallops += `M${sx} ${eave}a7 6 0 0 0 14 0Z`
  let bulbs = ''
  let glows = ''
  for (let k = 0; k <= 20; k++) {
    const bx = x0 - 10 + (k / 20) * (x1 - x0 + 20)
    const by = eave + 8 + Math.sin((k / 20) * Math.PI * 4) * 3
    bulbs += blob(bx, by, 2.2, 2.2)
    glows += blob(bx, by, 7, 7)
  }
  const flag = `M${cx} ${peak - 44}v38h2v-38Z`
  const pennant = `M${cx + 2} ${peak - 44}h22l-4 6l4 6h-22Z`
  return `<ellipse cx="${cx + 20}" cy="${floor + 10}" rx="170" ry="16" fill="#000" opacity="0.18"/>
<path d="M${x0 - 10} ${floor}h${x1 - x0 + 20}v18h${-(x1 - x0 + 20)}Z" fill="${white}"/><path d="M${x0 - 10} ${floor + 12}h${x1 - x0 + 20}v6h${-(x1 - x0 + 20)}Z" fill="${shade}"/>
<path d="M${cx - 34} ${floor + 18}h68v8h-68ZM${cx - 40} ${floor + 26}h80v8h-80Z" fill="${shade}"/>
<path d="M${x0} ${eave}h${x1 - x0}v${floor - eave}h${-(x1 - x0)}Z" fill="${dim('#5a4a40')}" opacity="0.35"/>
<path d="${balusters}" fill="${white}"/><path d="M${x0} 762h${x1 - x0}v5h${-(x1 - x0)}ZM${x0} 794h${x1 - x0}v4h${-(x1 - x0)}Z" fill="${white}"/>
<path d="${postPath}" fill="${white}"/>
${fans}
<path d="M${x0 - 22} ${eave}L${cx} ${peak}L${x1 + 22} ${eave}Z" fill="${roof}"/>
<path d="M${cx} ${peak}L${x1 + 22} ${eave}L${cx + 30} ${eave}Z" fill="#000" opacity="0.15"/>
<path d="${scallops}" fill="${white}"/><path d="M${x0 - 22} ${eave - 3}h${x1 - x0 + 44}v4h${-(x1 - x0 + 44)}Z" fill="${white}"/>
<path d="M${cx - 12} ${peak + 2}h24v-16h-24Z" fill="${white}"/><path d="M${cx - 16} ${peak - 14}L${cx} ${peak - 30}L${cx + 16} ${peak - 14}Z" fill="${roof}"/>
<path d="${flag}" fill="${white}"/><path d="${pennant}" fill="${dim(RED)}"/>
${p.lights > 0 ? `<g opacity="${p.lights}"><path d="${glows}" fill="#ffd27a" opacity="0.25"/><path class="f-pulse" d="${bulbs}" fill="#ffe6a0"/></g>` : ''}`
}

/** The flag on its pole, waving: thirteen stripes, a blue canton with fifty stars, and shading in the folds. */
function bigFlag(p: JulySky, dim: (c: string) => string): string {
  const poleX = 1330
  const top = 410
  const fx = poleX + 3
  const fy = top + 10
  const w = 200
  const h = 112
  const at = (u: number, v: number): readonly [number, number] => [fx + u * w, fy + v * h + Math.sin(u * Math.PI * 1.7 + 0.5) * 9 * u - u * 6]
  const band = (u0: number, u1: number, v0: number, v1: number) => {
    let d = ''
    for (let s = 0; s <= 10; s++) {
      const [x, y] = at(u0 + ((u1 - u0) * s) / 10, v0)
      d += `${s ? 'L' : 'M'}${F(x)} ${F(y)}`
    }
    for (let s = 10; s >= 0; s--) {
      const [x, y] = at(u0 + ((u1 - u0) * s) / 10, v1)
      d += `L${F(x)} ${F(y)}`
    }
    return `${d}Z`
  }
  let red = ''
  for (let i = 0; i < 13; i += 2) red += band(0, 1, i / 13, (i + 1) / 13)
  let starDots = ''
  for (let row = 0; row < 9; row++) {
    const count = row % 2 ? 5 : 6
    for (let c = 0; c < count; c++) {
      const u = (0.4 * (c * 2 + (row % 2 ? 2 : 1))) / 12
      const v = ((7 / 13) * (row + 1)) / 10
      const [x, y] = at(u, v)
      starDots += blob(x, y, 1.7, 1.7)
    }
  }
  const folds = band(0.22, 0.4, 0, 1) + band(0.74, 0.88, 0, 1)
  return `<path d="M${poleX - 3} 830V${top}h6V830Z" fill="${dim('#d9d6cf')}"/><circle cx="${poleX}" cy="${top - 4}" r="6" fill="${dim('#e8c04a')}"/>
<g class="f-wave" style="transform-origin:${fx}px ${fy}px">
<path d="${band(0, 1, 0, 1)}" fill="${dim(WHITE)}"/><path d="${red}" fill="${dim(RED)}"/>
<path d="${band(0, 0.4, 0, 7 / 13)}" fill="${dim(BLUE)}"/><path d="${starDots}" fill="${dim(WHITE)}"/>
<path d="${folds}" fill="#000" opacity="0.12"/>
</g>
<path d="M${poleX - 60} 834h120v6h-120Z" fill="#000" opacity="0.15"/>`
}

function picnic(dim: (c: string) => string): string {
  const quad = `M1150 902L1404 900L1448 958L1110 962Z`
  const along = (t: number, side: 'top' | 'bottom') => (side === 'top' ? [1150 + t * 254, 902 - t * 2] : [1110 + t * 338, 962 - t * 4])
  let checks = ''
  for (let k = 1; k < 10; k += 2) {
    const [ax, ay] = along(k / 10, 'top')
    const [bx, by] = along(k / 10, 'bottom')
    const [cx, cy] = along((k + 1) / 10, 'top')
    const [dx, dy] = along((k + 1) / 10, 'bottom')
    checks += `M${R(ax!)} ${R(ay!)}L${R(cx!)} ${R(cy!)}L${R(dx!)} ${R(dy!)}L${R(bx!)} ${R(by!)}Z`
  }
  for (let k = 1; k < 6; k += 2) {
    const y0 = 902 + (k / 6) * 60
    const y1 = 902 + ((k + 1) / 6) * 60
    const xl = (y: number) => 1150 - ((y - 902) / 60) * 40
    const xr = (y: number) => 1404 + ((y - 902) / 60) * 44
    checks += `M${R(xl(y0))} ${R(y0)}L${R(xr(y0))} ${R(y0)}L${R(xr(y1))} ${R(y1)}L${R(xl(y1))} ${R(y1)}Z`
  }
  let weave = ''
  for (let k = 0; k < 5; k++) weave += `M1200 ${880 + k * 5}h56`
  for (let k = 0; k < 9; k++) weave += `M${1204 + k * 6} 878v24`
  return `<path d="${quad}" fill="${dim('#f6efe6')}"/><path d="${checks}" fill="${dim('#c8323e')}" opacity="0.55"/>
<ellipse cx="1230" cy="904" rx="38" ry="7" fill="#000" opacity="0.2"/>
<path d="M1198 876h64l-6 28h-52Z" fill="${dim('#b7864e')}"/><path d="${weave}" stroke="${dim('#8a5e30')}" stroke-width="1.4" fill="none"/>
<path d="M1204 878Q1230 846 1256 878" stroke="${dim('#8a5e30')}" stroke-width="4" fill="none"/>
<path d="M1300 922a34 34 0 0 1 68 0Z" fill="${dim('#3f8a3a')}"/><path d="M1305 922a29 29 0 0 1 58 0Z" fill="${dim('#e8f0c8')}"/><path d="M1309 922a25 25 0 0 1 50 0Z" fill="${dim('#e04b4b')}"/>
<path d="${[0, 1, 2, 3, 4].map(i => blob(1320 + i * 7, 910 + (i % 2) * 4, 1.4, 2.2)).join('')}" fill="#1c1c22"/>
<path d="M1386 870h22l4 44h-30Z" fill="${dim('#ffffff')}" opacity="0.55"/><path d="M1388 884h18l3 28h-24Z" fill="${dim('#f2d24a')}" opacity="0.85"/>
<path d="M1408 876q10 4 6 18" stroke="${dim('#ffffff')}" stroke-width="2.4" fill="none" opacity="0.7"/>`
}

function fence(x0: number, x1: number, y: number, dim: (c: string) => string): string {
  let pickets = ''
  for (let x = x0; x < x1; x += 18) pickets += `M${x} ${y}V${y - 46}l5 -8l5 8V${y}Z`
  const rails = `M${x0 - 4} ${y - 34}H${x1}v5H${x0 - 4}ZM${x0 - 4} ${y - 12}H${x1}v5H${x0 - 4}Z`
  let swags = ''
  let swagW = ''
  let swagB = ''
  for (let x = x0; x + 90 <= x1; x += 90) {
    const drape = (d: number) => `M${x} ${y - 44}Q${x + 45} ${y - 44 + d * 2} ${x + 90} ${y - 44}Q${x + 45} ${y - 44 + d * 2 - 10} ${x} ${y - 44}Z`
    swags += drape(26)
    swagW += drape(18)
    swagB += drape(10)
  }
  return `<path d="${pickets}" fill="${dim('#f6f4ee')}"/><path d="${rails}" fill="${dim('#e4e0d6')}"/>
<path d="${swags}" fill="${dim(RED)}"/><path d="${swagW}" fill="${dim(WHITE)}"/><path d="${swagB}" fill="${dim(BLUE)}"/>`
}

function fireflies(p: JulySky): string {
  if (p.fireflies <= 0) return ''
  const groups = ['', '', '']
  for (let k = 0; k < 42; k++) {
    const x = hash(k, 1, 741) * W
    if (hash(k, 2, 741) > 0.15 + 0.85 * edgeness(x)) continue
    const y = 640 + hash(k, 3, 741) * 300
    groups[k % 3] += blob(x, y, 2, 2)
  }
  return `<g opacity="${p.fireflies}">${groups
    .map((d, i) => `<path class="f-fly" d="${d}" fill="#e8ff8a" style="animation-duration:${5 + i * 1.3}s,${14 + i * 3}s;animation-delay:-${i * 1.7}s,-${i * 4}s"/><path d="${d}" fill="#e8ff8a" opacity="0.15" transform="translate(0 0)"/>`)
    .join('')}</g>`
}

function tufts(p: JulySky): string {
  let d = ''
  for (let k = 0; k < 200; k++) {
    const x = hash(k, 1, 751) * W
    if (hash(k, 2, 751) > 0.25 + 0.75 * edgeness(x)) continue
    const y = lakeBottom(x) + 10 + hash(k, 3, 751) * (H - lakeBottom(x) - 14)
    const s = 0.6 + (y - 760) / 220
    d += `M${R(x)} ${R(y)}l${F(-3 * s)} ${F(-9 * s)}M${R(x + 2)} ${R(y)}l${F(1 * s)} ${F(-12 * s)}M${R(x + 4)} ${R(y)}l${F(4 * s)} ${F(-8 * s)}`
  }
  return `<path d="${d}" stroke="${p.tuft}" stroke-width="1.5" stroke-linecap="round" fill="none"/>`
}

// ---- The whole scene ----------------------------------------------------------------------------------------------------

function julyScene(p: JulySky): string {
  const [s0, s1, s2, s3, s4, s5] = p.sky
  const o = p.orb
  const dim = (c: string) => mix(c, p.night, p.dim)
  const fw = fireworks(p)
  let grass = `M0 ${H}V${R(lakeBottom(0))}`
  for (let x = 32; x <= W; x += 32) grass += `L${x} ${R(lakeBottom(x))}`
  grass += `V${H}Z`
  let water = `M0 ${SHORE}H${W}V${R(lakeBottom(W))}`
  for (let x = W; x >= 0; x -= 32) water += `L${x} ${R(lakeBottom(x))}`

  const defs = `<defs>
<linearGradient id="f-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s0}"/><stop offset="0.2" stop-color="${s1}"/><stop offset="0.36" stop-color="${s2}"/><stop offset="0.48" stop-color="${s3}"/><stop offset="0.56" stop-color="${s4}"/><stop offset="0.6" stop-color="${s5}"/></linearGradient>
<radialGradient id="w-halo" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${o.halo}" stop-opacity="${o.haloOp}"/><stop offset="0.35" stop-color="${o.halo}" stop-opacity="${F(o.haloOp * 0.45)}"/><stop offset="1" stop-color="${o.halo}" stop-opacity="0"/></radialGradient>
<radialGradient id="f-glow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ffffff" stop-opacity="0.28"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>
<linearGradient id="f-lake" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.lake[0]}"/><stop offset="1" stop-color="${p.lake[1]}"/></linearGradient>
<linearGradient id="f-grass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.grass[0]}"/><stop offset="1" stop-color="${p.grass[1]}"/></linearGradient>
<clipPath id="f-water"><path d="${water}Z"/></clipPath>
<mask id="w-crescent"><rect width="${W}" height="${H}" fill="#fff"/>${o.kind === 'crescent' ? `<circle cx="${o.cx + o.r * 0.55}" cy="${o.cy - o.r * 0.25}" r="${o.r * 0.95}" fill="#000"/>` : ''}</mask>
</defs>`
  const style = `<style>
.w-cloud { animation: w-cloud 170s ease-in-out infinite alternate; }
.f-burst { animation-name: f-burst; animation-timing-function: ease-out; animation-iteration-count: infinite; }
.f-wave { animation: f-wave 6s ease-in-out infinite alternate; }
.f-pulse { animation: f-pulse 6s ease-in-out infinite alternate; }
.f-fly { animation-name: f-blink, f-drift; animation-timing-function: ease-in-out, ease-in-out; animation-iteration-count: infinite, infinite; animation-direction: alternate, alternate; }
@keyframes w-cloud { from { transform: translateX(-50px); } to { transform: translateX(50px); } }
@keyframes f-burst { 0% { transform: scale(0.25); opacity: 0; } 10% { transform: scale(0.9); opacity: 1; } 55% { transform: translateY(8px) scale(1.08); opacity: 0.75; } 85% { transform: translateY(16px) scale(1.15); opacity: 0; } 100% { transform: translateY(16px) scale(1.15); opacity: 0; } }
@keyframes f-wave { from { transform: skewY(-2deg); } to { transform: skewY(1.5deg); } }
@keyframes f-pulse { from { opacity: 0.8; } to { opacity: 1; } }
@keyframes f-blink { from { opacity: 0.15; } to { opacity: 1; } }
@keyframes f-drift { from { translate: -10px 6px; } to { translate: 12px -8px; } }
@media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
</style>`

  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
${defs}
${style}
<rect width="${W}" height="${H}" fill="url(#f-sky)"/>
${stars(p)}
${orb(p)}
${clouds(p)}
${fw.sky}
${farShore(p)}
${lake(p, fw.lake)}
<path d="${grass}" fill="url(#f-grass)"/>
${tufts(p)}
${oak(p, 40, 820, 320, 1)}
${oak(p, 1556, 836, 300, 2)}
${bandstand(p, dim)}
${bigFlag(p, dim)}
${picnic(dim)}
${fence(-8, 470, 980, dim)}
${fence(1466, 1620, 990, dim)}
${fireflies(p)}
</svg>`
}

/** The Independence Day scenes, one per time of day. */
export const july4Scenes = (): Record<Phase, string> =>
  Object.fromEntries(PHASES.map(p => [p, julyScene(JULY_SKIES[p])])) as Record<Phase, string>
