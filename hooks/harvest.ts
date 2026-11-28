// Harvest and Thanksgiving: a white farmhouse at the left whose big front window shows the Thanksgiving table (a
// turkey, a pie, candles), a red barn and silo at the right, patchwork fields on the far hills, golden wheat with
// standing sheaves in the foreground, a wagon heaped with pumpkins and apples, blazing maples dropping leaves, and
// geese crossing the sky in a V.

import { PHASES, type Phase } from './calendar'
import { mix } from './july4'
import { blob, clouds, edgeness, F, H, hash, type Orb, orb, R, stars, W } from './scenes'

type HarvestSky = {
  sky: readonly [string, string, string, string, string, string]
  cloud: string
  cloudShade: string
  cloudOp: number
  stars: number
  orb: Orb
  glow: number
  dim: number
  night: string
  geese: number
  smokeOp: number
}

const HARVEST_SKIES: Record<Phase, HarvestSky> = {
  day: {
    sky: ['#5b9bd8', '#76ade0', '#94c0e6', '#b4d3ec', '#d2e4ef', '#e6eef0'],
    cloud: '#ffffff', cloudShade: '#d6e2ec', cloudOp: 0.85, stars: 0,
    orb: { kind: 'sun', cx: 1210, cy: 160, r: 42, color: '#fffbea', halo: '#fff2c8', haloR: 260, haloOp: 0.5 },
    glow: 0.15, dim: 0, night: '#0b0f22', geese: 0.85, smokeOp: 0.4,
  },
  golden: {
    sky: ['#5a72b0', '#8a86b2', '#cf9a92', '#eda872', '#f6c070', '#fad290'],
    cloud: '#ffd8b8', cloudShade: '#d49a88', cloudOp: 0.7, stars: 0,
    orb: { kind: 'sun', cx: 1240, cy: 560, r: 56, color: '#fff0c0', halo: '#ffb870', haloR: 360, haloOp: 0.6 },
    glow: 0.55, dim: 0.06, night: '#2a1a16', geese: 0.8, smokeOp: 0.45,
  },
  dusk: {
    sky: ['#1d1f4c', '#2e2c60', '#4c3a70', '#7c4a70', '#b05e62', '#d88262'],
    cloud: '#3e3466', cloudShade: '#2a2450', cloudOp: 0.5, stars: 0.3,
    orb: { kind: 'sun', cx: 1250, cy: 440, r: 74, color: '#f4b56a', halo: '#f2a060', haloR: 280, haloOp: 0.4 },
    glow: 0.95, dim: 0.42, night: '#141432', geese: 0.35, smokeOp: 0.35,
  },
  night: {
    sky: ['#070a1e', '#0d1230', '#141c3e', '#1c2548', '#24304f', '#2c3a56'],
    cloud: '#1a2244', cloudShade: '#10162c', cloudOp: 0.4, stars: 1,
    orb: { kind: 'moon', cx: 1250, cy: 190, r: 46, color: '#f6ecc8', crater: '#ddd2b0', halo: '#f0dca0', haloR: 260, haloOp: 0.3 },
    glow: 1, dim: 0.58, night: '#080c1c', geese: 0, smokeOp: 0.3,
  },
}

const INK = '#2b2118'
const MAPLES = ['#d9772b', '#e3a23a', '#b94a2c', '#e8c24a', '#c9622a'] as const
const FIELDS = ['#d9b45a', '#a8b060', '#c98a3a', '#8fa055', '#e0c070', '#b89a50'] as const

const ridge = (x: number) => 598 + Math.sin(x * 0.0035 + 0.8) * 22 + Math.sin(x * 0.011) * 6
const midCrest = (x: number) => 742 - edgeness(x) * 22 + Math.sin(x * 0.0045 + 1.7) * 9
const wheatTop = (x: number) => 850 - edgeness(x) * 60 + Math.sin(x * 0.01) * 6

// ---- Sky ----------------------------------------------------------------------------------------------------------------

const GOOSE = 'M0 0c-6 -1 -10 1 -14 4c4 -1 8 -1 11 0c-3 3 -10 6 -18 7c8 1 15 0 20 -3c3 3 9 4 13 3c-3 -1 -5 -3 -6 -5c3 -1 6 -1 8 -3c-4 0 -9 -1 -14 -3Z'

function geese(p: HallowLike): string {
  if (p.geese <= 0) return ''
  let flock = ''
  for (let k = 0; k < 9; k++) {
    const side = k === 0 ? 0 : k % 2 ? 1 : -1
    const rank = Math.ceil(k / 2)
    flock += `<path d="${GOOSE}" transform="translate(${300 - rank * 26} ${210 + side * rank * 16}) scale(${F(1 - rank * 0.04)})"/>`
  }
  return `<g opacity="${p.geese}" fill="#2a2a30"><g class="g-fly">${flock}</g></g>`
}

type HallowLike = { geese: number }

// ---- Land ---------------------------------------------------------------------------------------------------------------

function farFields(dim: (c: string) => string): string {
  let hills = `M0 ${H}V${R(ridge(0))}`
  for (let x = 32; x <= W; x += 32) hills += `L${x} ${R(ridge(x))}`
  hills += `V${H}Z`
  // the patchwork: slanted strips of field between the ridge and the middle ground
  const strips = FIELDS.map(() => '')
  for (let k = 0; k < 26; k++) {
    const x0 = -60 + k * 66
    const x1 = x0 + 66
    const lean = 40
    const y0 = (x: number) => ridge(x) + 2
    strips[k % FIELDS.length] += `M${x0} ${R(y0(x0))}L${x1} ${R(y0(x1))}L${x1 + lean} 760L${x0 + lean} 760Z`
  }
  let hedges = ''
  for (let k = 0; k < 26; k++) {
    const x0 = -60 + k * 66
    hedges += `M${x0} ${R(ridge(x0) + 2)}L${x0 + 40} 760`
  }
  return `<path d="${hills}" fill="${dim('#9ab07a')}"/><g clip-path="url(#g-hills)">${strips.map((d, i) => `<path d="${d}" fill="${dim(FIELDS[i]!)}" opacity="0.85"/>`).join('')}<path d="${hedges}" stroke="${dim('#5e6a3a')}" stroke-width="2" opacity="0.5"/></g>`
}

function treeLine(dim: (c: string) => string): string {
  const groups = MAPLES.map(() => '')
  let trunks = ''
  for (let k = 0; k < 40; k++) {
    const x = (k / 40) * W + hash(k, 1, 1001) * 24
    if (hash(k, 2, 1001) > 0.25 + 0.75 * edgeness(x)) continue
    const r = 10 + hash(k, 3, 1001) * 12
    const y = ridge(x) - r * 0.5
    groups[k % MAPLES.length] += blob(x, y, r * 1.1, r)
    trunks += `M${R(x - 1.2)} ${R(y + r * 0.6)}h2.4v${R(r * 0.6)}h-2.4Z`
  }
  return `<path d="${trunks}" fill="${dim('#5a3e2a')}"/>${groups.map((d, i) => `<path d="${d}" fill="${dim(MAPLES[i]!)}"/>`).join('')}`
}

function maple(x: number, base: number, h: number, dim: (c: string) => string, seed: number): string {
  const trunk = `M${x - 14} ${base}Q${x - 8} ${R(base - h * 0.4)} ${x - 6} ${R(base - h * 0.6)}L${x + 6} ${R(base - h * 0.6)}Q${x + 10} ${R(base - h * 0.4)} ${x + 16} ${base}Z` +
    `M${x - 3} ${R(base - h * 0.55)}Q${x - 30} ${R(base - h * 0.66)} ${x - 52} ${R(base - h * 0.8)}l4 4Q${x - 26} ${R(base - h * 0.62)} ${x + 3} ${R(base - h * 0.48)}Z` +
    `M${x + 3} ${R(base - h * 0.57)}Q${x + 30} ${R(base - h * 0.7)} ${x + 46} ${R(base - h * 0.84)}l-4 4Q${x + 24} ${R(base - h * 0.66)} ${x - 3} ${R(base - h * 0.5)}Z`
  const groups = MAPLES.map(() => '')
  let light = ''
  for (let k = 0; k < 34; k++) {
    const a = hash(seed, k, 1011) * Math.PI * 2
    const d = Math.sqrt(hash(seed, k, 1012)) * h * 0.36
    const bx = x + Math.cos(a) * d * 1.25
    const by = base - h * 0.76 + Math.sin(a) * d * 0.78
    const r = h * (0.08 + hash(seed, k, 1013) * 0.06)
    groups[k % MAPLES.length] += blob(bx, by, r * 1.12, r)
    if (Math.sin(a) < 0) light += blob(bx - r * 0.25, by - r * 0.3, r * 0.6, r * 0.42)
  }
  // leaves fallen on the ground beneath
  let fallen = ''
  for (let k = 0; k < 18; k++) fallen += blob(x - h * 0.4 + hash(seed, k, 1014) * h * 0.8, base + hash(seed, k, 1015) * 10 - 2, 3, 1.6)
  return `<path d="${fallen}" fill="${dim('#d9772b')}" opacity="0.8"/><path d="${trunk}" fill="${dim('#4e3626')}"/>` +
    groups.map((d, i) => `<path d="${d}" fill="${dim(MAPLES[i]!)}"/>`).join('') + `<path d="${light}" fill="${dim('#f2c86a')}" opacity="0.5"/>`
}

/** The farmhouse: two storeys, a porch, a wreath on the door, smoke from the chimney, and the Thanksgiving table. */
function farmhouse(p: HarvestSky, dim: (c: string) => string): string {
  const x = 170
  const w = 230
  const base = R(midCrest(285) + 10)
  const eave = base - 120
  const peak = eave - 70
  const cx = x + w / 2
  const wall = dim('#f4efe6')
  const trim = dim('#ffffff')
  const roof = dim('#5e4a40')
  const lit = (c: string) => mix(dim(c), '#ffd890', p.glow * 0.85)
  let siding = ''
  for (let y = eave + 8; y < base; y += 8) siding += `M${x} ${y}h${w}v1h${-w}Z`
  const win = (wx: number, wy: number, ww: number, wh: number) =>
    `<path d="M${wx - 3} ${wy - 3}h${ww + 6}v${wh + 6}h${-(ww + 6)}Z" fill="${trim}"/><path d="M${wx} ${wy}h${ww}v${wh}h${-ww}Z" fill="${lit('#6a7a9a')}"/>` +
    `<path d="M${wx + ww / 2 - 1} ${wy}h2v${wh}h-2ZM${wx} ${wy + wh / 2 - 1}h${ww}v2h${-ww}Z" fill="${trim}"/>` +
    `<path d="M${wx - 8} ${wy}h6v${wh}h-6ZM${wx + ww + 2} ${wy}h6v${wh}h-6Z" fill="${dim('#3e5a4a')}"/>`

  // The big front window: the Thanksgiving table seen from outside.
  const tw = 96
  const th = 52
  const tx = x + 22
  const ty = base - 78
  const room = lit('#c99a6a')
  const table =
    `<path d="M${tx - 4} ${ty - 4}h${tw + 8}v${th + 8}h${-(tw + 8)}Z" fill="${trim}"/>` +
    `<path d="M${tx} ${ty}h${tw}v${th}h${-tw}Z" fill="${room}"/>` +
    `<path d="M${tx} ${ty}h${tw}v12h${-tw}Z" fill="${mix(room, '#000', 0.12)}"/>` +
    `<path d="M${tx + 4} ${ty + 34}h${tw - 8}v8h${-(tw - 8)}Z" fill="${dim('#f6f2ea')}"/><path d="M${tx + 4} ${ty + 42}h${tw - 8}v10h${-(tw - 8)}Z" fill="${dim('#7a4a2a')}"/>` +
    `<path d="${blob(tx + 46, ty + 33, 18, 4)}" fill="${dim('#e8e2d6')}"/>` +
    `<path d="${blob(tx + 46, ty + 26, 13, 9)}" fill="${dim('#b9732f')}"/><path d="M${tx + 34} ${ty + 24}l-6 -4l1 -3l7 4ZM${tx + 58} ${ty + 24}l6 -4l-1 -3l-7 4Z" fill="${dim('#9c5a24')}"/>` +
    `<path d="${blob(tx + 42, ty + 22, 5, 3)}" fill="${dim('#e0a25a')}" opacity="0.8"/>` +
    `<path d="M${tx + 70} ${ty + 33}a8 4 0 0 1 16 0Z" fill="${dim('#d9822b')}"/><path d="M${tx + 70} ${ty + 33}h16" stroke="${dim('#c09040')}" stroke-width="1.4"/>` +
    `<path d="M${tx + 14} ${ty + 20}h2.4v14h-2.4ZM${tx + 24} ${ty + 22}h2.4v12h-2.4Z" fill="${dim('#f6f0de')}"/>` +
    `<g class="g-flame" opacity="${p.glow}"><path d="${blob(tx + 15, ty + 17, 1.8, 3.4)}${blob(tx + 25, ty + 19, 1.8, 3.4)}" fill="#ffcf5a"/></g>` +
    `<path d="M${tx + tw / 3} ${ty}v${th}M${tx + (2 * tw) / 3} ${ty}v${th}" stroke="${trim}" stroke-width="2.4"/>`

  const porch = `M${x - 10} ${base - 64}h${w + 20}v6h${-(w + 20)}Z`
  let posts = ''
  for (let k = 0; k <= 5; k++) posts += `M${x - 6 + k * ((w + 12) / 5)} ${base - 58}h5v58h-5Z`
  let rail = ''
  for (let bx = x - 6; bx < x + w + 6; bx += 7) rail += `M${bx} ${base - 22}h2v18h-2Z`
  const smoke = [0, 1, 2]
    .map(k => `<circle class="g-smoke" cx="${x + w - 52}" cy="${peak + 18}" r="${8 + k * 2}" fill="${dim('#e6e2dc')}" style="animation-delay:-${k * 3}s"/>`)
    .join('')
  return `<ellipse cx="${cx + 20}" cy="${base + 4}" rx="${w * 0.7}" ry="12" fill="#000" opacity="0.15"/>
<g opacity="${p.smokeOp}">${smoke}</g>
<path d="M${x + w - 62} ${peak + 18}h20v40h-20Z" fill="${dim('#9a5a44')}"/>
<path d="M${x} ${eave}h${w}V${base}H${x}Z" fill="${wall}"/><path d="${siding}" fill="${dim('#d9d2c4')}"/>
<path d="M${x - 2} ${eave}L${cx} ${peak}L${x + w + 2} ${eave}Z" fill="${wall}"/>
<path d="M${x - 16} ${eave + 4}L${cx} ${peak - 8}L${x + w + 16} ${eave + 4}L${x + w + 8} ${eave + 6}L${cx} ${peak + 4}L${x - 8} ${eave + 6}Z" fill="${roof}"/>
<path d="M${cx - 13} ${peak + 36}a13 13 0 0 1 26 0v8h-26Z" fill="${trim}"/><path d="M${cx - 10} ${peak + 36}a10 10 0 0 1 20 0v6h-20Z" fill="${lit('#6a7a9a')}"/>
${win(x + 30, eave + 18, 34, 40)}${win(x + w - 64, eave + 18, 34, 40)}
${table}
<path d="M${x + w - 70} ${base - 58}h30v58h-30Z" fill="${dim('#7a3a2c')}"/><circle cx="${x + w - 55}" cy="${base - 40}" r="8" fill="none" stroke="${dim('#a8662a')}" stroke-width="3.6"/><path d="M${x + w - 58} ${base - 34}l3 3l3 -3l-1 5l-2 -1l-2 1Z" fill="${dim('#b3263a')}"/>
<path d="M${x + w - 36} ${base - 50}h22v28h-22Z" fill="${lit('#6a7a9a')}" stroke="${trim}" stroke-width="3"/>
<path d="M${x - 16} ${base - 70}L${x + w + 16} ${base - 70}L${x + w + 10} ${base - 62}L${x - 10} ${base - 62}Z" fill="${roof}"/>
<path d="${porch}" fill="${trim}"/><path d="${posts}" fill="${trim}"/><path d="${rail}" fill="${trim}"/><path d="M${x - 6} ${base - 24}h${w + 12}v3h${-(w + 12)}Z" fill="${trim}"/>
<path d="M${x - 14} ${base}h${w + 28}v8h${-(w + 28)}Z" fill="${dim('#d9d2c4')}"/>
<path d="M${x + w - 78} ${base + 8}h46v6h-46ZM${x + w - 84} ${base + 14}h58v6h-58Z" fill="${dim('#c9c0b0')}"/>`
}

function barn(dim: (c: string) => string): string {
  const x = 1150
  const w = 210
  const base = R(midCrest(1255) + 8)
  const eave = base - 100
  const cx = x + w / 2
  const red = dim('#a8322a')
  const trim = dim('#f4efe6')
  const roof = dim('#4e4440')
  const gambrel = `M${x - 10} ${eave + 4}L${x + 22} ${eave - 46}L${cx} ${eave - 76}L${x + w - 22} ${eave - 46}L${x + w + 10} ${eave + 4}Z`
  const front = `M${x} ${base}V${eave}L${x + 26} ${eave - 42}L${cx} ${eave - 68}L${x + w - 26} ${eave - 42}L${x + w} ${eave}V${base}Z`
  let boards = ''
  for (let bx = x + 10; bx < x + w; bx += 12) boards += `M${bx} ${eave - 30}v${base - eave + 30}`
  const door = (dx: number, dw: number, dy: number, dh: number) =>
    `<path d="M${dx} ${dy}h${dw}v${dh}h${-dw}Z" fill="${dim('#7a2420')}" stroke="${trim}" stroke-width="4"/>` +
    `<path d="M${dx} ${dy}L${dx + dw} ${dy + dh}M${dx + dw} ${dy}L${dx} ${dy + dh}" stroke="${trim}" stroke-width="3.4"/>`
  const sx = x + w + 30
  const silo = `<path d="M${sx - 26} ${base}V${eave - 40}h52V${base}Z" fill="${dim('#b8b0a4')}"/><path d="M${sx - 26} ${eave - 40}a26 22 0 0 1 52 0Z" fill="${dim('#8a8580')}"/>` +
    `<path d="${[0, 1, 2, 3, 4, 5, 6].map(k => `M${sx - 26} ${eave - 30 + k * 20}h52v2h-52Z`).join('')}" fill="${dim('#8a8278')}" opacity="0.6"/>` +
    `<path d="M${sx + 6} ${eave - 40}V${base}h20V${eave - 40}Z" fill="#000" opacity="0.1"/>`
  return `<ellipse cx="${cx + 30}" cy="${base + 4}" rx="${w * 0.75}" ry="12" fill="#000" opacity="0.15"/>
${silo}
<path d="${gambrel}" fill="${roof}"/>
<path d="${front}" fill="${red}"/><path d="${boards}" stroke="#000" stroke-width="1" opacity="0.12"/>
<path d="M${x} ${eave}L${x + 26} ${eave - 42}L${cx} ${eave - 68}L${x + w - 26} ${eave - 42}L${x + w} ${eave}" stroke="${trim}" stroke-width="5" fill="none" stroke-linejoin="round"/>
${door(cx - 40, 80, base - 78, 78)}
${door(cx - 18, 36, eave - 40, 30)}
<path d="M${cx - 2} ${eave - 60}h4v-12h-4Z" fill="${trim}"/>`
}

function fence(dim: (c: string) => string): string {
  let posts = ''
  let rails = ''
  for (let x = 420; x <= 1120; x += 70) {
    const y = midCrest(x) + 20
    posts += `M${x - 3} ${R(y)}v-34h6v34Z`
    if (x + 70 <= 1120) {
      const ny = midCrest(x + 70) + 20
      rails += `M${x} ${R(y - 28)}L${x + 70} ${R(ny - 28)}l0 4L${x} ${R(y - 24)}ZM${x} ${R(y - 14)}L${x + 70} ${R(ny - 14)}l0 4L${x} ${R(y - 10)}Z`
    }
  }
  return `<path d="${rails}" fill="${dim('#8a6a48')}"/><path d="${posts}" fill="${dim('#6a4e34')}"/>`
}

/** Golden wheat at the edges of the foreground: stalks with bearded heads, and sheaves standing in the field. */
function wheat(dim: (c: string) => string): string {
  let stalks = ''
  let heads = ''
  let beards = ''
  for (let k = 0; k < 260; k++) {
    const x = hash(k, 1, 1021) * W
    if (hash(k, 2, 1021) > 0.06 + 0.94 * edgeness(x)) continue
    const yb = wheatTop(x) + 30 + hash(k, 3, 1021) * (H - wheatTop(x))
    const h = 40 + (yb - 820) * 0.35 + hash(k, 4, 1021) * 20
    const bend = (hash(k, 5, 1021) - 0.3) * 14
    const tx = x + bend
    const ty = yb - h
    stalks += `M${R(x)} ${R(yb)}Q${R(x + bend * 0.3)} ${R(yb - h * 0.6)} ${R(tx)} ${R(ty)}`
    heads += blob(tx + bend * 0.08, ty - 6, 2.6, 8)
    beards += `M${R(tx)} ${R(ty - 12)}l-3 -9M${R(tx + 1)} ${R(ty - 12)}l3 -9`
  }
  let sheaves = ''
  for (const [sx, sy] of [[90, 930], [250, 960], [1420, 950], [1540, 920]] as const) {
    let bundle = ''
    for (let k = -7; k <= 7; k++) bundle += `M${sx + k * 3} ${sy}L${sx + k * 1.2} ${sy - 40}L${sx + k * 4.4} ${sy - 80}`
    let tops = ''
    for (let k = -7; k <= 7; k++) tops += blob(sx + k * 4.4, sy - 86, 3, 8)
    sheaves += `<path d="${bundle}" stroke="${dim('#c9a040')}" stroke-width="2.6" fill="none"/><path d="${tops}" fill="${dim('#e3c06a')}"/><path d="M${sx - 10} ${sy - 44}h20v6h-20Z" fill="${dim('#8a5a30')}"/>`
  }
  let field = `M0 ${H}V${R(wheatTop(0))}`
  for (let x = 32; x <= W; x += 32) field += `L${x} ${R(wheatTop(x))}`
  field += `V${H}Z`
  return `<path d="${field}" fill="url(#g-stubble)"/>
<path d="${stalks}" stroke="${dim('#c09a48')}" stroke-width="1.4" fill="none"/>
<path d="${beards}" stroke="${dim('#e3c06a')}" stroke-width="0.8" opacity="0.8"/>
<path d="${heads}" fill="${dim('#e3c06a')}"/>
${sheaves}`
}

function wagon(dim: (c: string) => string): string {
  const x = 1220
  const y = 880
  const wood = dim('#8a5a34')
  const dark = dim('#5a3a20')
  const wheel = (cx: number, cy: number, r: number) => {
    let spokes = ''
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2
      spokes += `M${cx} ${cy}L${R(cx + Math.cos(a) * r)} ${R(cy + Math.sin(a) * r)}`
    }
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${dark}" stroke-width="5"/><path d="${spokes}" stroke="${dark}" stroke-width="2.4"/><circle cx="${cx}" cy="${cy}" r="5" fill="${dark}"/>`
  }
  let pumpkins = ''
  const spots: readonly (readonly [number, number, number])[] = [[30, -14, 18], [64, -10, 16], [96, -16, 20], [132, -12, 15], [50, -30, 14], [84, -32, 15], [118, -30, 13]]
  for (const [dx, dy, r] of spots) {
    pumpkins += `<path d="${blob(x + dx - r * 0.45, y + dy, r * 0.55, r * 0.75)}${blob(x + dx + r * 0.45, y + dy, r * 0.55, r * 0.75)}" fill="${dim('#c4651c')}"/>` +
      `<path d="${blob(x + dx, y + dy, r * 0.62, r * 0.8)}" fill="${dim('#e8812a')}"/><path d="M${x + dx - 1} ${R(y + dy - r * 0.7)}h3v-6h-3Z" fill="${dim('#5e6a2a')}"/>`
  }
  let apples = ''
  for (let k = 0; k < 10; k++) apples += blob(x + 150 + (k % 4) * 9, y - 22 - Math.floor(k / 4) * 8, 5, 5)
  return `<ellipse cx="${x + 90}" cy="${y + 36}" rx="120" ry="10" fill="#000" opacity="0.2"/>
<path d="M${x} ${y}h180v-8h-180ZM${x - 4} ${y + 2}h188v10h-188Z" fill="${wood}"/>
<path d="M${x} ${y - 8}h180v-26h-6v20h-168v-20h-6Z" fill="${wood}"/>
${pumpkins}
<path d="M${x + 144} ${y - 8}h40v-14q-20 -12 -40 0Z" fill="${dim('#b7864e')}"/><path d="${apples}" fill="${dim('#c8322e')}"/>
<path d="M${x - 4} ${y + 6}l-60 18" stroke="${dark}" stroke-width="5" stroke-linecap="round"/>
${wheel(x + 30, y + 22, 22)}${wheel(x + 150, y + 22, 22)}`
}

function porchPumpkins(dim: (c: string) => string): string {
  const base = R(midCrest(285) + 18)
  let out = ''
  for (const [dx, r] of [[300, 11], [322, 8], [140, 10]] as const) {
    out += `<path d="${blob(dx - r * 0.45, base - r * 0.7, r * 0.55, r * 0.75)}${blob(dx + r * 0.45, base - r * 0.7, r * 0.55, r * 0.75)}" fill="${dim('#c4651c')}"/><path d="${blob(dx, base - r * 0.7, r * 0.62, r * 0.8)}" fill="${dim('#e8812a')}"/>`
  }
  // two corn shocks by the steps
  for (const sx of [116, 420]) {
    let stalks = ''
    for (let k = -5; k <= 5; k++) stalks += `M${sx + k * 4} ${base}L${sx + k} ${base - 50}L${sx + k * 3} ${base - 80}`
    out += `<path d="${stalks}" stroke="${dim('#c9a85a')}" stroke-width="2.6" fill="none"/><path d="M${sx - 9} ${base - 50}h18v5h-18Z" fill="${dim('#8a5a30')}"/>`
  }
  return out
}

const LEAF = 'M0 -12 L3 -6 L8 -8 L6 0 L12 2 L5 6 L6 12 L0 8 L-6 12 L-5 6 L-12 2 L-6 0 L-8 -8 L-3 -6 Z'

function fallingLeaves(dim: (c: string) => string): string {
  const spots: readonly (readonly [number, number, number, number, number])[] = [
    [60, 300, 18, 0, 0], [150, 420, 22, -7, 1], [240, 340, 20, -13, 2], [1440, 300, 19, -3, 3],
    [1520, 420, 24, -9, 4], [1580, 360, 21, -16, 0], [40, 520, 23, -11, 2], [1480, 540, 20, -5, 1],
    [110, 220, 25, -19, 3], [1560, 240, 22, -2, 2],
  ]
  return spots
    .map(([x, y, s, d, c]) => `<g class="g-fall" style="animation-duration:${s}s;animation-delay:${d}s"><path d="${LEAF}" transform="translate(${x} ${y}) rotate(${(x * 7) % 90}) scale(1.5)" fill="${dim(MAPLES[c]!)}"/></g>`)
    .join('')
}

// ---- The whole scene ----------------------------------------------------------------------------------------------------

function harvestScene(p: HarvestSky): string {
  const [s0, s1, s2, s3, s4, s5] = p.sky
  const o = p.orb
  const dim = (c: string) => mix(c, p.night, p.dim)
  let mid = `M0 ${H}V${R(midCrest(0))}`
  for (let x = 32; x <= W; x += 32) mid += `L${x} ${R(midCrest(x))}`
  mid += `V${H}Z`
  let hillClip = `M0 ${H}V${R(ridge(0))}`
  for (let x = 32; x <= W; x += 32) hillClip += `L${x} ${R(ridge(x))}`
  hillClip += `V${H}Z`

  const defs = `<defs>
<linearGradient id="g-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s0}"/><stop offset="0.2" stop-color="${s1}"/><stop offset="0.36" stop-color="${s2}"/><stop offset="0.48" stop-color="${s3}"/><stop offset="0.56" stop-color="${s4}"/><stop offset="0.62" stop-color="${s5}"/></linearGradient>
<radialGradient id="w-halo" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${o.halo}" stop-opacity="${o.haloOp}"/><stop offset="0.35" stop-color="${o.halo}" stop-opacity="${F(o.haloOp * 0.45)}"/><stop offset="1" stop-color="${o.halo}" stop-opacity="0"/></radialGradient>
<linearGradient id="g-mid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${dim('#b8a860')}"/><stop offset="1" stop-color="${dim('#97884a')}"/></linearGradient>
<linearGradient id="g-stubble" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${dim('#d4b45e')}"/><stop offset="1" stop-color="${dim('#a8883e')}"/></linearGradient>
<clipPath id="g-hills"><path d="${hillClip}"/></clipPath>
<mask id="w-crescent"><rect width="${W}" height="${H}" fill="#fff"/></mask>
</defs>`
  const style = `<style>
.w-cloud { animation: w-cloud 170s ease-in-out infinite alternate; }
.g-fly { animation: g-fly 90s linear infinite; }
.g-fall { animation-name: g-fall; animation-iteration-count: infinite; animation-timing-function: linear; }
.g-smoke { animation: g-rise 9s ease-out infinite; }
.g-flame { animation: g-flame 4s ease-in-out infinite alternate; }
@keyframes w-cloud { from { transform: translateX(-50px); } to { transform: translateX(50px); } }
@keyframes g-fly { from { transform: translate(-400px, 40px); } to { transform: translate(1900px, -40px); } }
@keyframes g-fall { from { transform: translate(0px, -80px) rotate(0deg); } 50% { transform: translate(40px, 300px) rotate(160deg); } to { transform: translate(-20px, 700px) rotate(330deg); } }
@keyframes g-rise { from { transform: translate(0px, 0px) scale(0.6); opacity: 0.8; } to { transform: translate(26px, -110px) scale(1.6); opacity: 0; } }
@keyframes g-flame { from { opacity: 0.8; } to { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
</style>`

  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
${defs}
${style}
<rect width="${W}" height="${H}" fill="url(#g-sky)"/>
${stars(p)}
${orb(p)}
${clouds(p)}
${geese(p)}
${treeLine(dim)}
${farFields(dim)}
<path d="${mid}" fill="url(#g-mid)"/>
${fence(dim)}
${maple(54, 900, 380, dim, 1)}
${farmhouse(p, dim)}
${porchPumpkins(dim)}
${barn(dim)}
${maple(1560, 900, 360, dim, 2)}
${wheat(dim)}
${wagon(dim)}
${fallingLeaves(dim)}
</svg>`
}

/** The harvest scenes, one per time of day. */
export const harvestScenes = (): Record<Phase, string> =>
  Object.fromEntries(PHASES.map(p => [p, harvestScene(HARVEST_SKIES[p])])) as Record<Phase, string>
