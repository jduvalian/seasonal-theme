// Halloween, gentle and old-fashioned, in a flat, simply outlined, comic-strip style: a pumpkin patch with one
// especially big, sincere pumpkin; a split-rail fence; a friendly scarecrow; corn shocks and hay bales with smiling
// jack-o'-lanterns; children in bedsheet costumes with trick-or-treat bags; autumn trees dropping leaves; a farmhouse
// with a lit window; and a big round moon. Nothing scary: no characters from any strip, no witches or skeletons.

import { PHASES, type Phase } from './calendar'
import { mix } from './july4'
import { blob, clouds, edgeness, F, H, hash, type Orb, orb, R, stars, W } from './scenes'

type HallowSky = {
  sky: readonly [string, string, string, string, string, string]
  cloud: string
  cloudShade: string
  cloudOp: number
  stars: number
  orb: Orb
  /** How lit the jack-o'-lanterns and the farmhouse window are. */
  glow: number
  dim: number
  night: string
  hills: readonly [string, string]
  soil: readonly [string, string]
}

const HALLOW_SKIES: Record<Phase, HallowSky> = {
  day: {
    sky: ['#4f93d8', '#6aa5df', '#8ab9e6', '#abcdec', '#c8def0', '#dbe9f2'],
    cloud: '#ffffff', cloudShade: '#d6e2ec', cloudOp: 0.85, stars: 0,
    orb: { kind: 'sun', cx: 1220, cy: 170, r: 42, color: '#fffbea', halo: '#fff4cc', haloR: 260, haloOp: 0.5 },
    glow: 0, dim: 0, night: '#0b0f22',
    hills: ['#c2ad6a', '#a8955a'], soil: ['#9a7a4a', '#7c5e36'],
  },
  golden: {
    sky: ['#5a72b0', '#8a86b2', '#c99aa0', '#eba878', '#f6c27a', '#fad49a'],
    cloud: '#ffdcc0', cloudShade: '#d4a092', cloudOp: 0.7, stars: 0,
    orb: { kind: 'sun', cx: 1240, cy: 560, r: 54, color: '#fff0c0', halo: '#ffbf80', haloR: 340, haloOp: 0.6 },
    glow: 0.25, dim: 0.06, night: '#2a1a16',
    hills: ['#c8a062', '#a8844e'], soil: ['#9a7244', '#7a5632'],
  },
  dusk: {
    sky: ['#1b1f4a', '#2c2b5e', '#4a3a70', '#7a4a74', '#b0606a', '#d8846a'],
    cloud: '#3e3466', cloudShade: '#2a2450', cloudOp: 0.5, stars: 0.3,
    orb: { kind: 'sun', cx: 1180, cy: 440, r: 84, color: '#f4b56a', halo: '#f2a060', haloR: 300, haloOp: 0.45 },
    glow: 0.9, dim: 0.4, night: '#141432',
    hills: ['#5a4a5e', '#463a4c'], soil: ['#4a3a3a', '#382c2c'],
  },
  night: {
    sky: ['#070a1e', '#0d1230', '#141c3e', '#1c2548', '#24304f', '#2c3a56'],
    cloud: '#1a2244', cloudShade: '#10162c', cloudOp: 0.4, stars: 1,
    orb: { kind: 'sun', cx: 1180, cy: 250, r: 74, color: '#f6e9b8', halo: '#f0dca0', haloR: 300, haloOp: 0.35 },
    glow: 1, dim: 0.55, night: '#080c1c',
    hills: ['#262a40', '#1e2236'], soil: ['#26222a', '#1c1a20'],
  },
}

const INK = '#2b2118'
const PUMPKIN = '#e8812a'
const PUMPKIN_SHADE = '#c4651c'
const PUMPKIN_LIGHT = '#f6a64a'
const STEM = '#5e6a2a'
const VINE = '#4f7a2f'
const LEAF = '#3f6e2a'
const TREES = ['#d9772b', '#e3a23a', '#b94a2c', '#e8c24a', '#c9622a'] as const

const hillLine = (x: number) => 612 + Math.sin(x * 0.004 + 0.6) * 18 + Math.sin(x * 0.012) * 5
const fieldTop = (x: number) => 676 - edgeness(x) * 18 + Math.sin(x * 0.005 + 2) * 6

// ---- Pieces -------------------------------------------------------------------------------------------------------------

/** A pumpkin: ribbed lobes outlined in ink, a highlight, a curved stem, and a curl of vine. */
function pumpkin(x: number, y: number, r: number, dim: (c: string) => string, seed: number): string {
  const lobes: readonly (readonly [number, number, number, string])[] = [
    [-0.56, 0.4, 0.74, PUMPKIN_SHADE],
    [0.56, 0.4, 0.74, PUMPKIN_SHADE],
    [-0.3, 0.46, 0.84, PUMPKIN],
    [0.3, 0.46, 0.84, PUMPKIN],
    [0, 0.42, 0.88, PUMPKIN],
  ]
  const sw = Math.max(1, r * 0.045)
  let body = ''
  for (const [dx, rx, ry, color] of lobes) {
    body += `<path d="${blob(x + dx * r, y, rx * r, ry * r * 0.8)}" fill="${dim(color)}" stroke="${INK}" stroke-width="${F(sw)}"/>`
  }
  const lean = (hash(seed, 1, 801) - 0.5) * r * 0.3
  const stem = `M${R(x - r * 0.07)} ${R(y - r * 0.66)}Q${R(x - r * 0.05 + lean)} ${R(y - r * 0.92)} ${R(x + r * 0.08 + lean)} ${R(y - r * 1.0)}L${R(x + r * 0.16 + lean)} ${R(y - r * 0.94)}Q${R(x + r * 0.06)} ${R(y - r * 0.86)} ${R(x + r * 0.09)} ${R(y - r * 0.66)}Z`
  const curl = `M${R(x + r * 0.1)} ${R(y - r * 0.8)}q${F(r * 0.3)} ${F(-r * 0.12)} ${F(r * 0.28)} ${F(r * 0.08)}q${F(-r * 0.02)} ${F(r * 0.14)} ${F(-r * 0.14)} ${F(r * 0.06)}`
  return body +
    `<path d="${blob(x - r * 0.12, y - r * 0.32, r * 0.12, r * 0.22)}" fill="${dim(PUMPKIN_LIGHT)}" opacity="0.8"/>` +
    `<path d="${stem}" fill="${dim(STEM)}" stroke="${INK}" stroke-width="${F(sw)}"/>` +
    `<path d="${curl}" stroke="${dim(VINE)}" stroke-width="${F(sw * 1.2)}" fill="none" stroke-linecap="round"/>`
}

/** A smiling jack-o'-lantern: a pumpkin with a carved face that glows from within after dark. */
function jack(x: number, y: number, r: number, p: HallowSky, dim: (c: string) => string, seed: number): string {
  const lit = p.glow
  const face = `M${R(x - r * 0.42)} ${R(y - r * 0.14)}l${F(r * 0.16)} ${F(-r * 0.24)}l${F(r * 0.16)} ${F(r * 0.24)}Z` +
    `M${R(x + r * 0.1)} ${R(y - r * 0.14)}l${F(r * 0.16)} ${F(-r * 0.24)}l${F(r * 0.16)} ${F(r * 0.24)}Z` +
    `M${R(x - r * 0.07)} ${R(y + r * 0.04)}l${F(r * 0.07)} ${F(-r * 0.12)}l${F(r * 0.07)} ${F(r * 0.12)}Z` +
    `M${R(x - r * 0.48)} ${R(y + r * 0.16)}Q${R(x)} ${R(y + r * 0.62)} ${R(x + r * 0.48)} ${R(y + r * 0.16)}Q${R(x + r * 0.2)} ${R(y + r * 0.3)} ${R(x + r * 0.12)} ${R(y + r * 0.28)}l${F(-r * 0.06)} ${F(r * 0.1)}l${F(-r * 0.06)} ${F(-r * 0.1)}Q${R(x - r * 0.2)} ${R(y + r * 0.3)} ${R(x - r * 0.48)} ${R(y + r * 0.16)}Z`
  const carved = lit > 0 ? mix('#3a2414', '#ffd34d', lit) : '#3a2414'
  return (lit > 0 ? `<circle cx="${x}" cy="${y}" r="${R(r * 2.1)}" fill="url(#h-glow)" opacity="${lit}"/>` : '') +
    pumpkin(x, y, r, dim, seed) +
    `<path d="${face}" fill="${carved}" stroke="${INK}" stroke-width="${F(Math.max(1, r * 0.04))}"/>`
}

/** A child in a bedsheet costume: two eye holes, a wavy hem, shoes peeking out, a paper bag for candy. */
function sheetKid(x: number, y: number, s: number, dim: (c: string) => string, bagSide: 1 | -1): string {
  const w = 15 * s
  const h = 52 * s
  let hem = ''
  const waves = 5
  for (let k = waves; k >= 0; k--) {
    const hx = x - w + (k / waves) * 2 * w
    hem += `${k === waves ? 'L' : ''}${k === waves ? '' : 'Q'}${k === waves ? `${R(hx)} ${R(y)}` : `${R(hx + w / waves)} ${R(y + (k % 2 ? 5 : -2) * s)} ${R(hx)} ${R(y)}`}`
  }
  const sheet = `M${R(x - w)} ${R(y)}L${R(x - w * 0.98)} ${R(y - h * 0.55)}Q${R(x - w)} ${R(y - h)} ${R(x)} ${R(y - h)}Q${R(x + w)} ${R(y - h)} ${R(x + w * 0.98)} ${R(y - h * 0.55)}${hem}Z`
  const eyes = blob(x - 5 * s, y - h * 0.72, 2.6 * s, 3.6 * s) + blob(x + 5 * s, y - h * 0.72, 2.6 * s, 3.6 * s)
  const shoes = `M${R(x - 9 * s)} ${R(y + 1)}h${F(7 * s)}v${F(4 * s)}h${F(-8 * s)}ZM${R(x + 2 * s)} ${R(y + 1)}h${F(8 * s)}v${F(4 * s)}h${F(-7 * s)}Z`
  const bx = x + bagSide * (w + 2 * s)
  const bag = `M${R(bx - 6 * s)} ${R(y - h * 0.38)}h${F(12 * s)}l${F(1.5 * s)} ${F(18 * s)}h${F(-15 * s)}Z`
  const handle = `M${R(bx - 4 * s)} ${R(y - h * 0.38)}q${F(4 * s)} ${F(-7 * s)} ${F(8 * s)} 0`
  return `<ellipse cx="${x + 4}" cy="${R(y + 4 * s)}" rx="${R(w * 1.2)}" ry="${R(3 * s)}" fill="#000" opacity="0.2"/>` +
    `<path d="${shoes}" fill="${dim('#3a2a22')}"/>` +
    `<path d="${sheet}" fill="${dim('#ffffff')}" stroke="${INK}" stroke-width="${F(1.4 * s)}" stroke-linejoin="round"/>` +
    `<path d="M${R(x + w * 0.4)} ${R(y - h * 0.8)}Q${R(x + w * 0.8)} ${R(y - h * 0.4)} ${R(x + w * 0.55)} ${R(y - 2)}" stroke="${dim('#d9dde6')}" stroke-width="${F(3 * s)}" fill="none"/>` +
    `<path d="${eyes}" fill="${INK}"/>` +
    `<path d="${handle}" stroke="${INK}" stroke-width="${F(1.2 * s)}" fill="none"/><path d="${bag}" fill="${dim('#c49a62')}" stroke="${INK}" stroke-width="${F(1.2 * s)}"/>`
}

function scarecrow(x: number, base: number, dim: (c: string) => string): string {
  const top = base - 150
  const pole = `M${x - 3} ${base}V${top + 30}h6V${base}ZM${x - 52} ${top + 54}h104v6h-104Z`
  const shirt = `M${x - 46} ${top + 50}L${x + 46} ${top + 50}L${x + 40} ${top + 70}L${x + 22} ${top + 66}L${x + 24} ${top + 112}L${x - 24} ${top + 112}L${x - 22} ${top + 66}L${x - 40} ${top + 70}Z`
  let plaid = ''
  for (let k = 0; k < 6; k++) plaid += `M${x - 44 + k * 16} ${top + 52}v58`
  for (let k = 0; k < 4; k++) plaid += `M${x - 44} ${top + 58 + k * 14}h88`
  const patch = `M${x + 4} ${top + 84}h14v12h-14Z`
  const straw = `M${x - 46} ${top + 56}l-10 4l9 1l-8 6l10 -3M${x + 46} ${top + 56}l10 4l-9 1l8 6l-10 -3M${x - 18} ${top + 112}l-4 12l6 -8l1 10l4 -12M${x + 18} ${top + 112}l4 12l-6 -8l-1 10l-4 -12`
  const head = blob(x, top + 34, 18, 18)
  const hat = `M${x - 34} ${top + 22}Q${x} ${top + 12} ${x + 34} ${top + 22}Q${x} ${top + 26} ${x - 34} ${top + 22}ZM${x - 16} ${top + 20}Q${x - 14} ${top - 4} ${x} ${top - 2}Q${x + 14} ${top - 4} ${x + 16} ${top + 20}Z`
  const face = `${blob(x - 6, top + 32, 2.4, 2.4)}${blob(x + 6, top + 32, 2.4, 2.4)}`
  const smile = `M${x - 8} ${top + 40}Q${x} ${top + 47} ${x + 8} ${top + 40}`
  return `<path d="${pole}" fill="${dim('#7a5a3a')}" stroke="${INK}" stroke-width="1.2"/>` +
    `<path d="${straw}" stroke="${dim('#e3c060')}" stroke-width="2.4" stroke-linecap="round" fill="none"/>` +
    `<path d="${shirt}" fill="${dim('#b8443a')}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/><path d="${plaid}" stroke="${dim('#7a2a24')}" stroke-width="1.4" opacity="0.6"/>` +
    `<path d="${patch}" fill="${dim('#4a7aa8')}" stroke="${INK}" stroke-width="1.2"/><path d="M${x + 6} ${top + 86}l10 8M${x + 16} ${top + 86}l-10 8" stroke="${INK}" stroke-width="0.8"/>` +
    `<path d="${head}" fill="${dim('#d9b98a')}" stroke="${INK}" stroke-width="1.6"/><path d="${face}" fill="${INK}"/><path d="${smile}" stroke="${INK}" stroke-width="1.6" fill="none" stroke-linecap="round"/>` +
    `<path d="${hat}" fill="${dim('#d9b45a')}" stroke="${INK}" stroke-width="1.6"/><path d="M${x - 16} ${top + 14}h32v5h-32Z" fill="${dim('#b8443a')}"/>`
}

function cornShock(x: number, base: number, h: number, dim: (c: string) => string): string {
  let stalks = ''
  for (let k = -6; k <= 6; k++) {
    const bx = x + k * 5
    const tx = x + k * 1.2
    stalks += `M${bx} ${base}L${R(tx)} ${R(base - h * 0.62)}L${R(x + k * 4)} ${R(base - h)}`
  }
  let leaves = ''
  for (let k = 0; k < 8; k++) {
    const side = k % 2 ? 1 : -1
    const ly = base - h * (0.5 + hash(k, 1, 811) * 0.4)
    leaves += `M${x} ${R(ly)}q${side * 18} ${-10} ${side * 30} ${R(4 + hash(k, 2, 811) * 10)}`
  }
  return `<path d="${stalks}" stroke="${dim('#c9a85a')}" stroke-width="3" fill="none"/><path d="${leaves}" stroke="${dim('#b8964a')}" stroke-width="2.4" fill="none" stroke-linecap="round"/>` +
    `<path d="M${x - 11} ${R(base - h * 0.62)}h22v5h-22Z" fill="${dim('#8a5a30')}"/>` +
    `<path d="M${x - 34} ${base}L${x} ${R(base - h)}L${x + 34} ${base}Z" fill="none" stroke="${INK}" stroke-width="1.2" opacity="0.4"/>`
}

function hayBale(x: number, y: number, w: number, h: number, dim: (c: string) => string): string {
  let straw = ''
  for (let k = 0; k < 14; k++) straw += `M${R(x + 6 + hash(k, 1, 821) * (w - 12))} ${R(y + 6 + hash(k, 2, 821) * (h - 12))}l${R(6 + hash(k, 3, 821) * 8)} ${R(-2 + hash(k, 4, 821) * 4)}`
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${dim('#d9b45a')}" stroke="${INK}" stroke-width="1.6"/>` +
    `<path d="M${x} ${y + h * 0.7}h${w}v${R(h * 0.3)}h${-w}Z" fill="${dim('#b8923c')}" opacity="0.6"/>` +
    `<path d="${straw}" stroke="${dim('#b8923c')}" stroke-width="1.4"/>` +
    `<path d="M${x + w * 0.3} ${y}v${h}M${x + w * 0.7} ${y}v${h}" stroke="${dim('#7a5a30')}" stroke-width="2"/>`
}

function autumnTree(x: number, base: number, h: number, dim: (c: string) => string, seed: number): string {
  const trunk = `M${x - 10} ${base}Q${x - 6} ${R(base - h * 0.4)} ${x - 4} ${R(base - h * 0.62)}L${x + 4} ${R(base - h * 0.62)}Q${x + 8} ${R(base - h * 0.4)} ${x + 12} ${base}Z` +
    `M${x - 2} ${R(base - h * 0.55)}Q${x - 26} ${R(base - h * 0.66)} ${x - 40} ${R(base - h * 0.78)}l4 3Q${x - 22} ${R(base - h * 0.62)} ${x + 2} ${R(base - h * 0.5)}Z`
  const groups = TREES.map(() => '')
  for (let k = 0; k < 26; k++) {
    const a = hash(seed, k, 831) * Math.PI * 2
    const d = Math.sqrt(hash(seed, k, 832)) * h * 0.34
    const bx = x + Math.cos(a) * d * 1.2
    const by = base - h * 0.78 + Math.sin(a) * d * 0.8
    const r = h * (0.09 + hash(seed, k, 833) * 0.06)
    groups[k % TREES.length] += blob(bx, by, r * 1.1, r)
  }
  return `<path d="${trunk}" fill="${dim('#5a3e2a')}" stroke="${INK}" stroke-width="1.4"/>` +
    groups.map((d, i) => `<path d="${d}" fill="${dim(TREES[i]!)}"/>`).join('')
}

const FALL_LEAF = 'M0 -12 L3 -6 L8 -8 L6 0 L12 2 L5 6 L6 12 L0 8 L-6 12 L-5 6 L-12 2 L-6 0 L-8 -8 L-3 -6 Z'

function fallingLeaves(dim: (c: string) => string): string {
  const spots: readonly (readonly [number, number, number, number, number])[] = [
    [80, 120, 18, 0, 0], [180, 300, 22, -7, 1], [300, 60, 20, -13, 2], [1320, 140, 19, -3, 3],
    [1450, 320, 24, -9, 4], [1540, 80, 21, -16, 0], [60, 460, 23, -11, 2], [1500, 500, 20, -5, 1],
  ]
  return spots
    .map(([x, y, s, d, c]) => `<g class="h-fall" style="animation-duration:${s}s;animation-delay:${d}s"><path d="${FALL_LEAF}" transform="translate(${x} ${y}) rotate(${(x * 7) % 90}) scale(1.4)" fill="${dim(TREES[c]!)}" stroke="${INK}" stroke-width="0.6"/></g>`)
    .join('')
}

// ---- Land ---------------------------------------------------------------------------------------------------------------

function farm(p: HallowSky, dim: (c: string) => string): string {
  // a row of autumn trees along the far hill, and a farmhouse with a porch and a lit window
  let trees = ''
  const groups = TREES.map(() => '')
  for (let k = 0; k < 46; k++) {
    const x = (k / 46) * W + hash(k, 1, 841) * 20
    const r = 12 + hash(k, 2, 841) * 12
    const y = hillLine(x) - r * 0.5
    groups[k % TREES.length] += blob(x, y, r * 1.1, r)
    trees += `M${R(x - 1.5)} ${R(y + r * 0.6)}h3v${R(r * 0.7)}h-3Z`
  }
  const hx = 1330
  const hb = R(hillLine(hx) + 8)
  const house =
    `<path d="M${hx - 40} ${hb}v-44h80v44Z" fill="${dim('#f2ebdd')}" stroke="${INK}" stroke-width="1.2"/>` +
    `<path d="M${hx - 48} ${hb - 44}L${hx} ${hb - 80}L${hx + 48} ${hb - 44}Z" fill="${dim('#7a3a2c')}" stroke="${INK}" stroke-width="1.2"/>` +
    `<path d="M${hx + 18} ${hb - 76}h10v20h-10Z" fill="${dim('#8a4a3a')}" stroke="${INK}" stroke-width="1"/>` +
    `<path d="M${hx - 44} ${hb - 18}h88v4h-88Z" fill="${dim('#d9cfbd')}"/>` +
    `<path d="M${hx - 28} ${hb - 36}h14v14h-14ZM${hx + 14} ${hb - 36}h14v14h-14ZM${hx - 6} ${hb - 66}h12v10h-12Z" fill="${p.glow > 0 ? mix('#3a3a4a', '#ffd27a', p.glow) : dim('#5a6a8a')}" stroke="${INK}" stroke-width="1"/>` +
    `<path d="M${hx - 6} ${hb}v-20h12v20Z" fill="${dim('#6a3a2a')}"/>`
  return `<path d="${trees}" fill="${dim('#5a3e2a')}"/>${groups.map((d, i) => `<path d="${d}" fill="${dim(TREES[i]!)}"/>`).join('')}${house}`
}

function field(p: HallowSky, dim: (c: string) => string): string {
  let body = `M0 ${H}V${R(fieldTop(0))}`
  for (let x = 32; x <= W; x += 32) body += `L${x} ${R(fieldTop(x))}`
  body += `V${H}Z`
  // furrows that run toward the viewer and fan out
  let furrows = ''
  for (let k = -12; k <= 12; k++) {
    const xt = 800 + k * 52
    const xb = 800 + k * 150
    furrows += `M${R(xt)} ${R(fieldTop(xt) + 4)}L${R(xb)} ${H}`
  }
  // vines across the patch, with leaves
  let vines = ''
  let leaves = ''
  for (let k = 0; k < 16; k++) {
    const y = 700 + k * 19
    const x0 = hash(k, 1, 851) * W * 0.6
    let d = `M${R(x0)} ${y}`
    for (let s = 1; s <= 6; s++) d += `q${R(30 + hash(k, s, 852) * 30)} ${R((s % 2 ? -1 : 1) * (6 + k * 0.6))} ${R(60 + hash(k, s, 853) * 40)} 0`
    vines += d
    for (let s = 0; s < 4; s++) {
      const lx = x0 + 60 + s * 120 + hash(k, s, 854) * 40
      const ly = y - 4
      const lr = 5 + k * 0.9
      leaves += `M${R(lx)} ${R(ly)}q${F(-lr)} ${F(-lr * 0.4)} ${F(-lr * 0.6)} ${F(-lr * 1.2)}q${F(lr * 0.5)} ${F(lr * 0.1)} ${F(lr * 0.6)} ${F(-lr * 0.7)}q${F(lr * 0.2)} ${F(lr * 0.6)} ${F(lr * 0.7)} ${F(lr * 0.4)}q${F(lr * 0.1)} ${F(lr * 0.8)} ${F(-lr * 0.7)} ${F(lr * 1.5)}Z`
    }
  }
  return `<path d="${body}" fill="url(#h-soil)"/>
<path d="${furrows}" stroke="${dim('#5e4428')}" stroke-width="2" opacity="0.35"/>
<path d="${vines}" stroke="${dim(VINE)}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
<path d="${leaves}" fill="${dim(LEAF)}" stroke="${INK}" stroke-width="0.6"/>`
}

function railFence(dim: (c: string) => string): string {
  let posts = ''
  let rails = ''
  const seg = (x0: number, x1: number) => {
    for (let x = x0; x <= x1; x += 70) {
      const y = fieldTop(x) + 6
      posts += `M${x - 3} ${R(y)}v-40h6v40Z`
      if (x + 70 <= x1) {
        const ny = fieldTop(x + 70) + 6
        rails += `M${x} ${R(y - 32)}L${x + 70} ${R(ny - 32)}l0 4L${x} ${R(y - 28)}ZM${x} ${R(y - 16)}L${x + 70} ${R(ny - 16)}l0 4L${x} ${R(y - 12)}Z`
      }
    }
  }
  seg(-20, 540)
  seg(1060, 1620)
  return `<path d="${rails}" fill="${dim('#8a6a48')}" stroke="${INK}" stroke-width="1"/><path d="${posts}" fill="${dim('#6a4e34')}" stroke="${INK}" stroke-width="1"/>`
}

function patch(dim: (c: string) => string): string {
  let out = ''
  // back to front so nearer pumpkins overlap farther ones
  const spots: (readonly [number, number, number])[] = []
  for (let k = 0; k < 44; k++) {
    const x = hash(k, 1, 861) * W
    const depth = hash(k, 2, 861)
    if (hash(k, 3, 861) > 0.2 + 0.8 * edgeness(x) && depth > 0.3) continue
    const y = 712 + depth * 230
    const r = 9 + depth * 34 * (0.7 + hash(k, 4, 861) * 0.6)
    spots.push([x, y, r])
  }
  spots.push([330, 880, 72])
  spots.sort((a, b) => a[1] - b[1])
  spots.forEach(([x, y, r], i) => { out += pumpkin(x, y, r, dim, 900 + i) })
  return out
}

function path(dim: (c: string) => string): string {
  return `<path d="M1010 ${H}Q1040 880 1090 800Q1130 742 1180 ${R(fieldTop(1180) + 4)}L1210 ${R(fieldTop(1210) + 4)}Q1170 750 1150 810Q1120 900 1150 ${H}Z" fill="${dim('#b89a6a')}" opacity="0.8"/>`
}

// ---- The whole scene ----------------------------------------------------------------------------------------------------

function hallowScene(p: HallowSky): string {
  const [s0, s1, s2, s3, s4, s5] = p.sky
  const o = p.orb
  const dim = (c: string) => mix(c, p.night, p.dim)
  let hills = `M0 ${H}V${R(hillLine(0))}`
  for (let x = 32; x <= W; x += 32) hills += `L${x} ${R(hillLine(x))}`
  hills += `V${H}Z`

  const defs = `<defs>
<linearGradient id="h-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s0}"/><stop offset="0.2" stop-color="${s1}"/><stop offset="0.36" stop-color="${s2}"/><stop offset="0.48" stop-color="${s3}"/><stop offset="0.58" stop-color="${s4}"/><stop offset="0.64" stop-color="${s5}"/></linearGradient>
<radialGradient id="w-halo" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${o.halo}" stop-opacity="${o.haloOp}"/><stop offset="0.35" stop-color="${o.halo}" stop-opacity="${F(o.haloOp * 0.45)}"/><stop offset="1" stop-color="${o.halo}" stop-opacity="0"/></radialGradient>
<radialGradient id="h-glow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ffc44d" stop-opacity="0.5"/><stop offset="1" stop-color="#ffc44d" stop-opacity="0"/></radialGradient>
<linearGradient id="h-hills" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.hills[0]}"/><stop offset="1" stop-color="${p.hills[1]}"/></linearGradient>
<linearGradient id="h-soil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.soil[0]}"/><stop offset="1" stop-color="${p.soil[1]}"/></linearGradient>
<mask id="w-crescent"><rect width="${W}" height="${H}" fill="#fff"/></mask>
</defs>`
  const style = `<style>
.w-cloud { animation: w-cloud 170s ease-in-out infinite alternate; }
.h-fall { animation-name: h-fall; animation-iteration-count: infinite; animation-timing-function: linear; }
.h-flicker { animation: h-flicker 5s ease-in-out infinite alternate; }
@keyframes w-cloud { from { transform: translateX(-50px); } to { transform: translateX(50px); } }
@keyframes h-fall { from { transform: translate(0px, -80px) rotate(0deg); } 50% { transform: translate(40px, 420px) rotate(160deg); } to { transform: translate(-20px, 1000px) rotate(330deg); } }
@keyframes h-flicker { from { opacity: 0.85; } to { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
</style>`

  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
${defs}
${style}
<rect width="${W}" height="${H}" fill="url(#h-sky)"/>
${stars(p)}
${orb(p)}
${clouds(p)}
<path d="${hills}" fill="url(#h-hills)"/>
${farm(p, dim)}
${field(p, dim)}
${path(dim)}
${railFence(dim)}
${scarecrow(150, 752, dim)}
${autumnTree(1560, 760, 300, dim, 3)}
${patch(dim)}
${sheetKid(1100, 816, 0.9, dim, 1)}${sheetKid(1136, 806, 0.78, dim, -1)}${sheetKid(1168, 798, 0.7, dim, 1)}
${cornShock(52, 960, 170, dim)}${cornShock(1590, 960, 160, dim)}
${hayBale(1350, 902, 110, 56, dim)}${hayBale(1452, 920, 96, 50, dim)}
<g class="h-flicker">${jack(1392, 878, 26, p, dim, 1)}${jack(1440, 872, 32, p, dim, 2)}${jack(1500, 900, 22, p, dim, 3)}</g>
${fallingLeaves(dim)}
</svg>`
}

/** The Halloween scenes, one per time of day. */
export const halloweenScenes = (): Record<Phase, string> =>
  Object.fromEntries(PHASES.map(p => [p, hallowScene(HALLOW_SKIES[p])])) as Record<Phase, string>
