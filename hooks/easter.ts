// Easter: the empty garden tomb at the right, its stone rolled away and light pouring from the doorway; Golgotha's
// three crosses on a hill at the left, a white shroud on the center cross; Jerusalem's walls on a far ridge; olive
// trees, a date palm, and Easter lilies in the foreground. Two doves cross the sky by day.

import { PHASES, type Phase } from './calendar'
import { blob, clouds, edgeness, F, H, hash, type Orb, orb, R, stars, W } from './scenes'

type EasterSky = {
  sky: readonly [string, string, string, string, string, string]
  cloud: string
  cloudShade: string
  cloudOp: number
  stars: number
  orb: Orb
  rays: number
  rayColor: string
  tombRays: number
  far: readonly [string, string]
  city: { wall: string; shade: string; windows: number }
  hill: { top: string; shade: string; cross: string; shroud: string }
  mid: { top: string; bottom: string }
  olive: { trunk: string; leaves: string; light: string }
  palm: { trunk: string; frond: string }
  rock: { lit: string; mid: string; shade: string; crack: string; moss: string }
  tomb: { inside: string; glow: number; linen: string }
  stone: { lit: string; shade: string }
  path: { body: string; pebbles: string }
  front: { top: string; bottom: string; tuft: string }
  lily: { petal: string; shade: string; stamen: string; leaf: string }
  flowers: readonly [string, string, string]
  doves: number
  shadow: string
}

const EASTER_SKIES: Record<Phase, EasterSky> = {
  day: {
    sky: ['#5f9fd6', '#7ab2e0', '#97c4e8', '#b5d6ee', '#d2e6f2', '#e6f1f6'],
    cloud: '#ffffff', cloudShade: '#d5e3ee', cloudOp: 0.85, stars: 0,
    orb: { kind: 'sun', cx: 1250, cy: 170, r: 44, color: '#fffbe8', halo: '#fff6cf', haloR: 300, haloOp: 0.6 },
    rays: 0.3, rayColor: '#fff6d6', tombRays: 0.2,
    far: ['#a9c3a0', '#8fae8c'],
    city: { wall: '#d9cdb4', shade: '#bfae90', windows: 0 },
    hill: { top: '#8aa56f', shade: '#76925e', cross: '#5a4530', shroud: '#fbf8f0' },
    mid: { top: '#9cc276', bottom: '#7fa95e' },
    olive: { trunk: '#6b5844', leaves: '#8fa58a', light: '#b4c7ad' },
    palm: { trunk: '#8a7356', frond: '#5e8a4a' },
    rock: { lit: '#d8ccb2', mid: '#c2b393', shade: '#a3916f', crack: '#857252', moss: '#7f9a5a' },
    tomb: { inside: '#2b2419', glow: 0.45, linen: '#fbf7ec' },
    stone: { lit: '#cdbf9f', shade: '#a8977a' },
    path: { body: '#d9cfb8', pebbles: '#b9ad94' },
    front: { top: '#8dbb63', bottom: '#6e9c4c', tuft: '#5f8f3f' },
    lily: { petal: '#ffffff', shade: '#e6e3d6', stamen: '#e8b830', leaf: '#4f8a3a' },
    flowers: ['#d8433c', '#f2f0e6', '#7a8fd8'],
    doves: 0.95, shadow: '#5f7f52',
  },
  golden: {
    sky: ['#6f86b8', '#9a92b9', '#d4a3a0', '#eebb8c', '#f6d39a', '#fae3b4'],
    cloud: '#ffe3c4', cloudShade: '#d9a49a', cloudOp: 0.7, stars: 0,
    orb: { kind: 'sun', cx: 1080, cy: 590, r: 58, color: '#fff0c8', halo: '#ffcf8a', haloR: 380, haloOp: 0.6 },
    rays: 0.55, rayColor: '#ffe6b0', tombRays: 0.35,
    far: ['#b3a98e', '#968f78'],
    city: { wall: '#d8b98e', shade: '#b8966c', windows: 0.2 },
    hill: { top: '#8a8a60', shade: '#6f7050', cross: '#4a3624', shroud: '#fff3dc' },
    mid: { top: '#a7b56a', bottom: '#879a52' },
    olive: { trunk: '#5e4a36', leaves: '#8a9475', light: '#c2c39a' },
    palm: { trunk: '#7a6248', frond: '#5c7a40' },
    rock: { lit: '#e6c9a0', mid: '#cfae84', shade: '#a88a66', crack: '#7f6448', moss: '#7c8a4a' },
    tomb: { inside: '#2a1e14', glow: 0.65, linen: '#fff6e4' },
    stone: { lit: '#ddbf96', shade: '#a98a68' },
    path: { body: '#e4cfa8', pebbles: '#c2a882' },
    front: { top: '#93ad58', bottom: '#738c43', tuft: '#627b36' },
    lily: { petal: '#fff8ec', shade: '#efdcc0', stamen: '#e8a830', leaf: '#4f7a34' },
    flowers: ['#d8433c', '#fff4e4', '#8a8fd0'],
    doves: 0.85, shadow: '#6a6a44',
  },
  dusk: {
    sky: ['#1d2350', '#2e2f63', '#4a3e74', '#6f4f7e', '#97627e', '#b9787c'],
    cloud: '#4a4475', cloudShade: '#2d2a55', cloudOp: 0.55, stars: 0.45,
    orb: { kind: 'moon', cx: 1330, cy: 280, r: 30, color: '#f3efe4', crater: '#d8d2c2', halo: '#c7b9d6', haloR: 170, haloOp: 0.3 },
    rays: 0, rayColor: '#ffd9b0', tombRays: 0.6,
    far: ['#5d5a80', '#4a4870'],
    city: { wall: '#6c6688', shade: '#57527a', windows: 0.8 },
    hill: { top: '#3f4466', shade: '#353a5a', cross: '#1f2138', shroud: '#d9d4e6' },
    mid: { top: '#4f5f6a', bottom: '#3e4c58' },
    olive: { trunk: '#2e2a2c', leaves: '#4f5a66', light: '#6a7685' },
    palm: { trunk: '#3a3436', frond: '#34444a' },
    rock: { lit: '#8f8aa6', mid: '#77718f', shade: '#5b5674', crack: '#45405c', moss: '#4c5a56' },
    tomb: { inside: '#1a1420', glow: 0.9, linen: '#fbf6ea' },
    stone: { lit: '#857f9c', shade: '#615b78' },
    path: { body: '#857f98', pebbles: '#6c6682' },
    front: { top: '#465a5c', bottom: '#36474c', tuft: '#2f3f40' },
    lily: { petal: '#e8e4f0', shade: '#b9b3cc', stamen: '#d9a840', leaf: '#2f4a3c' },
    flowers: ['#a8465a', '#d9d4e6', '#6a74b8'],
    doves: 0.3, shadow: '#2a3040',
  },
  night: {
    sky: ['#05081a', '#0b1028', '#121a36', '#1a2340', '#222c48', '#2a344f'],
    cloud: '#1c2440', cloudShade: '#10162c', cloudOp: 0.4, stars: 1,
    orb: { kind: 'moon', cx: 1300, cy: 170, r: 36, color: '#f4f1e8', crater: '#d6d2c6', halo: '#c9d2ee', haloR: 240, haloOp: 0.35 },
    rays: 0, rayColor: '#fff3d0', tombRays: 0.85,
    far: ['#2a3350', '#222a44'],
    city: { wall: '#2f3654', shade: '#262c48', windows: 1 },
    hill: { top: '#1e2540', shade: '#1a2038', cross: '#0c0f1c', shroud: '#c9cde0' },
    mid: { top: '#24303c', bottom: '#1c2632' },
    olive: { trunk: '#16151a', leaves: '#28323e', light: '#36424f' },
    palm: { trunk: '#1e1a1c', frond: '#1f2a30' },
    rock: { lit: '#555a72', mid: '#454a62', shade: '#353a52', crack: '#2a2e44', moss: '#2e3a3a' },
    tomb: { inside: '#120e14', glow: 1, linen: '#fffaf0' },
    stone: { lit: '#4f546c', shade: '#393e56' },
    path: { body: '#4a5068', pebbles: '#3a4058' },
    front: { top: '#1f2c32', bottom: '#172228', tuft: '#142026' },
    lily: { petal: '#dfe3ee', shade: '#a5abc0', stamen: '#c9a040', leaf: '#1f3a30' },
    flowers: ['#7a3a4a', '#c9cde0', '#4a5490'],
    doves: 0, shadow: '#121822',
  },
}

const farRidge = (x: number) => 618 + Math.sin(x * 0.004 + 1) * 18 + Math.sin(x * 0.011) * 6
const farRidge2 = (x: number) => 660 + Math.sin(x * 0.003 + 3) * 20
const midCrest = (x: number) => 772 - edgeness(x) * 22 + Math.sin(x * 0.005 + 1.3) * 10
const frontCrest = (x: number) => 892 - edgeness(x) * 34 + Math.sin(x * 0.004 + 2) * 10

const ridgePath = (crest: (x: number) => number, bottom = H) => {
  let d = `M0 ${bottom}V${R(crest(0))}`
  for (let x = 32; x <= W; x += 32) d += `L${x} ${R(crest(x))}`
  return `${d}V${bottom}Z`
}

// ---- Sky ------------------------------------------------------------------------------------------------------------

function skyRays(p: EasterSky): string {
  if (p.rays <= 0 || p.orb.kind !== 'sun') return ''
  const { cx, cy } = p.orb
  let d = ''
  for (let k = 0; k < 18; k++) {
    const a = (k / 18) * Math.PI * 2
    const spread = 0.05 + hash(k, 1, 501) * 0.05
    d += `M${cx} ${cy}L${R(cx + Math.cos(a - spread) * 1000)} ${R(cy + Math.sin(a - spread) * 1000)}L${R(cx + Math.cos(a + spread) * 1000)} ${R(cy + Math.sin(a + spread) * 1000)}Z`
  }
  return `<g opacity="${p.rays}"><path class="e-rays" d="${d}" fill="url(#e-rays)" style="transform-origin:${cx}px ${cy}px"/></g>`
}

const DOVE = 'M0 0c6 -4 12 -5 18 -3c4 -10 12 -16 22 -17c-6 6 -9 12 -10 18c6 -1 12 1 16 5c-6 0 -11 1 -15 3c-6 5 -16 7 -25 4c-3 2 -6 3 -9 2c2 -2 3 -4 3 -6c-1 -1 -1 -3 0 -6Z'

function doves(p: EasterSky): string {
  if (p.doves <= 0) return ''
  return `<g opacity="${p.doves}" fill="#ffffff">
<g class="e-dove" style="animation-delay:-12s"><path d="${DOVE}" transform="translate(360 230) scale(1.1)"/></g>
<g class="e-dove" style="animation-delay:-40s;animation-duration:96s"><path d="${DOVE}" transform="translate(300 300) scale(0.8)"/></g>
</g>`
}

// ---- Far: the city on its ridge ----------------------------------------------------------------------------------------

function city(p: EasterSky): string {
  const x0 = 600
  const x1 = 920
  const base = (x: number) => farRidge(x) + 4
  let wall = ''
  let shade = ''
  let windows = ''
  // the wall: crenellated, with towers
  const wy = (x: number) => base(x) - 22
  wall += `M${x0} ${R(base(x0))}`
  for (let x = x0; x <= x1; x += 8) wall += `L${x} ${R(wy(x))}L${x} ${R(wy(x) - 4)}L${x + 4} ${R(wy(x) - 4)}L${x + 4} ${R(wy(x))}`
  wall += `L${x1} ${R(base(x1))}Z`
  for (const tx of [612, 700, 790, 900]) {
    const ty = wy(tx) - 18
    wall += `M${tx - 9} ${R(base(tx))}V${R(ty)}h4v-4h3v4h4v-4h3v4h4V${R(base(tx))}Z`
    shade += `M${tx + 3} ${R(base(tx))}V${R(ty)}h6V${R(base(tx))}Z`
  }
  // houses inside the walls: flat roofs, a few arched windows
  for (let k = 0; k < 14; k++) {
    const hx = x0 + 18 + k * 21 + hash(k, 1, 511) * 8
    const hh = 12 + hash(k, 2, 511) * 18
    const hw = 14 + hash(k, 3, 511) * 8
    const hy = wy(hx) - hh
    wall += `M${R(hx)} ${R(wy(hx))}V${R(hy)}h${R(hw)}V${R(wy(hx))}Z`
    shade += `M${R(hx + hw * 0.65)} ${R(wy(hx))}V${R(hy)}h${R(hw * 0.35)}V${R(wy(hx))}Z`
    if (hash(k, 4, 511) < 0.7) windows += `M${R(hx + 4)} ${R(hy + 6)}h3v5h-3Z`
  }
  // a domed building and a tall gate
  wall += `M760 ${R(wy(760) - 30)}a16 16 0 0 1 32 0v30h-32Z`
  shade += `M780 ${R(wy(760) - 30)}a16 16 0 0 0 -4 -12v42h16v-30Z`
  return `<path d="${wall}" fill="${p.city.wall}"/><path d="${shade}" fill="${p.city.shade}"/>` +
    (p.city.windows > 0 ? `<path class="e-glow" d="${windows}" fill="#ffd27a" opacity="${p.city.windows}"/>` : '')
}

// ---- Golgotha ---------------------------------------------------------------------------------------------------------

function golgotha(p: EasterSky): string {
  const hill = `M-20 820Q90 640 300 572Q420 560 520 640Q600 700 660 760L660 820Z`
  const shade = `M300 572Q420 560 520 640Q600 700 660 760L660 820L420 820Q470 700 300 572Z`
  const cross = (x: number, y: number, h: number, w: number) =>
    `M${x - 4} ${y}h8v${h}h-8ZM${x - w / 2} ${y + h * 0.24}h${w}v7h${-w}Z`
  const crosses = cross(232, 504, 92, 52) + cross(318, 448, 132, 72) + cross(404, 506, 90, 52)
  // the shroud, draped over the center cross-beam
  const by = 448 + 132 * 0.24
  const shroud = `M286 ${R(by - 1)}Q318 ${R(by - 5)} 350 ${R(by - 1)}L352 ${R(by + 9)}Q346 ${R(by + 40)} 336 ${R(by + 58)}Q330 ${R(by + 30)} 322 ${R(by + 12)}Q314 ${R(by + 26)} 302 ${R(by + 46)}Q292 ${R(by + 22)} 284 ${R(by + 9)}Z`
  const folds = `M300 ${R(by + 6)}q2 16 2 32M338 ${R(by + 8)}q-1 20 -2 40`
  return `<path d="${hill}" fill="${p.hill.top}"/><path d="${shade}" fill="${p.hill.shade}" opacity="0.6"/>
<path d="${crosses}" fill="${p.hill.cross}"/>
<path d="${shroud}" fill="${p.hill.shroud}"/><path d="${folds}" stroke="${p.hill.cross}" stroke-width="0.8" opacity="0.25" fill="none"/>`
}

// ---- Trees ------------------------------------------------------------------------------------------------------------

function olive(p: EasterSky, x: number, base: number, h: number, seed: number): string {
  const lean = (hash(seed, 1, 521) - 0.5) * 30
  const trunk =
    `M${x - 7} ${base}Q${x - 14} ${R(base - h * 0.3)} ${R(x - 4 + lean * 0.4)} ${R(base - h * 0.5)}L${R(x + 4 + lean * 0.4)} ${R(base - h * 0.5)}Q${x + 10} ${R(base - h * 0.25)} ${x + 8} ${base}Z` +
    `M${R(x + lean * 0.4)} ${R(base - h * 0.48)}Q${R(x - 20 + lean)} ${R(base - h * 0.62)} ${R(x - 34 + lean)} ${R(base - h * 0.68)}l3 4Q${R(x - 16 + lean)} ${R(base - h * 0.56)} ${R(x + 3 + lean * 0.4)} ${R(base - h * 0.42)}Z` +
    `M${R(x + lean * 0.4)} ${R(base - h * 0.48)}Q${R(x + 18 + lean)} ${R(base - h * 0.64)} ${R(x + 30 + lean)} ${R(base - h * 0.72)}l-3 4Q${R(x + 14 + lean)} ${R(base - h * 0.58)} ${R(x - 3 + lean * 0.4)} ${R(base - h * 0.42)}Z`
  let leaves = ''
  let light = ''
  for (let k = 0; k < 16; k++) {
    const a = hash(seed, k, 522) * Math.PI * 2
    const d = hash(seed, k, 523) * h * 0.38
    const bx = x + lean + Math.cos(a) * d * 1.3
    const by = base - h * 0.76 + Math.sin(a) * d * 0.6
    const r = h * (0.1 + hash(seed, k, 524) * 0.08)
    leaves += blob(bx, by, r * 1.3, r)
    if (k % 3 === 0) light += blob(bx - r * 0.3, by - r * 0.35, r * 0.7, r * 0.45)
  }
  return `<ellipse cx="${x + 10}" cy="${base + 2}" rx="${R(h * 0.4)}" ry="${R(h * 0.05)}" fill="${p.shadow}" opacity="0.35"/>
<path d="${trunk}" fill="${p.olive.trunk}"/><path d="${leaves}" fill="${p.olive.leaves}"/><path d="${light}" fill="${p.olive.light}" opacity="0.7"/>`
}

/**
 * A date palm: a gently curved, ringed trunk, a crown of long fronds that arch up and droop at the tips, each a
 * feathery blade with a serrated lower edge, and a cluster of dates under the crown.
 */
function palm(p: EasterSky, x: number, base: number, h: number): string {
  const lateral = (t: number) => x + Math.sin(t * 1.9) * 20
  const segments = 18
  let trunk = ''
  let rings = ''
  for (let k = 0; k < segments; k++) {
    const t0 = k / segments
    const t1 = (k + 1) / segments
    const y0 = base - t0 * h
    const y1 = base - t1 * h
    const w0 = 10 - t0 * 4
    const w1 = 10 - t1 * 4
    trunk += `M${R(lateral(t0) - w0)} ${R(y0)}L${R(lateral(t0) + w0)} ${R(y0)}L${R(lateral(t1) + w1)} ${R(y1 - 1)}L${R(lateral(t1) - w1)} ${R(y1 - 1)}Z`
    rings += `M${R(lateral(t1) - w1 - 1)} ${R(y1)}h${R(2 * w1 + 2)}v2h${-R(2 * w1 + 2)}Z`
  }
  const tx = lateral(1)
  const ty = base - h

  const fronds = { back: '', front: '' }
  let spines = ''
  const count = 12
  for (let k = 0; k < count; k++) {
    const a = -Math.PI * 0.98 + (k / (count - 1)) * Math.PI * 0.96 + (hash(k, 1, 531) - 0.5) * 0.12
    const len = 88 + hash(k, 2, 531) * 34
    const p0x = tx
    const p0y = ty
    const p1x = tx + Math.cos(a) * len * 0.6
    const p1y = ty + Math.sin(a) * len * 0.6 - 18
    const p2x = tx + Math.cos(a) * len
    const p2y = ty + Math.sin(a) * len * 0.3 + len * 0.55
    const at = (t: number) => {
      const u = 1 - t
      return {
        x: u * u * p0x + 2 * u * t * p1x + t * t * p2x,
        y: u * u * p0y + 2 * u * t * p1y + t * t * p2y,
        dx: 2 * u * (p1x - p0x) + 2 * t * (p2x - p1x),
        dy: 2 * u * (p1y - p0y) + 2 * t * (p2y - p1y),
      }
    }
    let upper = ''
    let lower = ''
    const steps = 14
    for (let s = 0; s <= steps; s++) {
      const t = s / steps
      const q = at(t)
      const n = Math.hypot(q.dx, q.dy) || 1
      const nx = -q.dy / n
      const ny = q.dx / n
      const w = 9 * Math.sin(Math.PI * Math.min(1, t * 1.15)) + 0.6
      upper += `${s ? 'L' : 'M'}${R(q.x + nx * w)} ${R(q.y + ny * w)}`
      const serr = s % 2 ? 1.35 : 0.45
      lower = `L${R(q.x - nx * w * serr)} ${R(q.y - ny * w * serr)}${lower}`
    }
    const shape = `${upper}${lower}Z`
    if (k % 2) fronds.back += shape
    else fronds.front += shape
    spines += `M${R(p0x)} ${R(p0y)}Q${R(p1x)} ${R(p1y)} ${R(p2x)} ${R(p2y)}`
  }

  let dates = ''
  for (let k = 0; k < 10; k++) dates += blob(tx - 10 + hash(k, 1, 532) * 20, ty + 10 + hash(k, 2, 532) * 16, 3.4, 4)

  return `<path d="${trunk}" fill="${p.palm.trunk}"/><path d="${rings}" fill="#000" opacity="0.18"/>
<path d="${fronds.back}" fill="${p.palm.frond}"/><path d="${fronds.back}" fill="#000" opacity="0.18"/>
<path d="${dates}" fill="#8a5a2a"/>
<path d="${fronds.front}" fill="${p.palm.frond}"/>
<path d="${spines}" stroke="${p.palm.trunk}" stroke-width="1.2" fill="none" opacity="0.6"/>`
}

// ---- The garden tomb --------------------------------------------------------------------------------------------------

const DOOR = { x: 1340, top: 640, bottom: 762, half: 38 }

function tomb(p: EasterSky): string {
  const r = p.rock
  const base = R(midCrest(1180) + 14)
  const rock = `M1040 ${base + 120}Q1070 ${base + 10} 1120 690Q1140 650 1170 620Q1220 572 1300 552Q1390 534 1470 550Q1560 568 1620 610L1620 900L1040 900Z`
  const lit = `M1170 620Q1220 572 1300 552Q1390 534 1470 550Q1420 556 1380 568Q1300 590 1240 640Q1190 690 1176 760Q1150 800 1130 840Q1110 760 1170 620Z`
  const shade = `M1470 550Q1560 568 1620 610L1620 880L1520 880Q1560 760 1500 640Q1480 590 1470 550Z`
  let strata = ''
  for (let k = 0; k < 7; k++) {
    const y = 590 + k * 34 + hash(k, 1, 541) * 10
    const x0 = 1150 + hash(k, 2, 541) * 60
    const x1 = 1600 - hash(k, 3, 541) * 60
    strata += `M${R(x0)} ${R(y)}Q${R((x0 + x1) / 2)} ${R(y - 8 + hash(k, 4, 541) * 16)} ${R(x1)} ${R(y + 4)}`
  }
  let cracks = ''
  for (let k = 0; k < 8; k++) {
    let cx = 1180 + hash(k, 1, 542) * 400
    let cy = 580 + hash(k, 2, 542) * 160
    if (Math.abs(cx - DOOR.x) < 60 && cy > 620) cx += 120
    cracks += `M${R(cx)} ${R(cy)}`
    for (let s = 0; s < 4; s++) {
      cx += (hash(k, s + 3, 542) - 0.5) * 18
      cy += 8 + hash(k, s + 7, 542) * 10
      cracks += `L${R(cx)} ${R(cy)}`
    }
  }
  let moss = ''
  for (let k = 0; k < 16; k++) {
    const t = k / 15
    const mx = 1170 + t * 420
    const my = t < 0.3 ? 620 - t * 220 : t < 0.7 ? 556 - (t - 0.3) * 30 : 548 + (t - 0.7) * 200
    moss += blob(mx, my + 4, 12 + hash(k, 1, 543) * 14, 4 + hash(k, 2, 543) * 4)
  }
  let grass = ''
  for (let k = 0; k < 30; k++) {
    const t = hash(k, 1, 544)
    const gx = 1180 + t * 400
    const gy = t < 0.3 ? 616 - t * 200 : t < 0.7 ? 554 - (t - 0.3) * 20 : 548 + (t - 0.7) * 190
    grass += `M${R(gx)} ${R(gy + 2)}l-3 -9M${R(gx + 2)} ${R(gy + 2)}l1 -11M${R(gx + 4)} ${R(gy + 2)}l4 -8`
  }

  const { x: dx, top: dt, bottom: db, half: dh } = DOOR
  const door = `M${dx - dh} ${db}V${dt + 36}Q${dx - dh} ${dt} ${dx} ${dt}Q${dx + dh} ${dt} ${dx + dh} ${dt + 36}V${db}Z`
  const frame = `M${dx - dh - 9} ${db}V${dt + 34}Q${dx - dh - 9} ${dt - 9} ${dx} ${dt - 9}Q${dx + dh + 9} ${dt - 9} ${dx + dh + 9} ${dt + 34}V${db}H${dx + dh}V${dt + 36}Q${dx + dh} ${dt} ${dx} ${dt}Q${dx - dh} ${dt} ${dx - dh} ${dt + 36}V${db}Z`
  const ledge = `M${dx - dh + 6} ${db - 18}h${dh * 2 - 12}v6h${-(dh * 2 - 12)}Z`
  const linen = `M${dx - 22} ${db - 18}q4 -9 14 -8q8 1 12 -2q6 -2 10 3q4 4 8 7Z`
  const linenFold = `M${dx - 14} ${db - 20}q8 -2 16 0M${dx + 6} ${db - 21}q4 -1 8 1`
  const beam = `M${dx - dh + 2} ${dt + 30}L${dx + dh - 2} ${dt + 30}L${dx + 140} 900L${dx - 230} 900Z`

  const sx = 1226
  const sy = db - 56
  const sr = 58
  const stone =
    `<ellipse cx="${sx + 12}" cy="${db + 2}" rx="${sr + 10}" ry="10" fill="${p.shadow}" opacity="0.5"/>` +
    `<circle cx="${sx}" cy="${sy}" r="${sr}" fill="${p.stone.lit}"/>` +
    `<path d="M${sx + sr * 0.2} ${sy - sr * 0.98}A${sr} ${sr} 0 0 1 ${sx - sr * 0.6} ${R(sy + sr * 0.8)}A${sr * 0.8} ${sr} 0 0 0 ${sx + sr * 0.2} ${sy - sr * 0.98}Z" fill="${p.stone.shade}" opacity="0.8"/>` +
    `<circle cx="${sx}" cy="${sy}" r="${sr - 9}" fill="none" stroke="${p.stone.shade}" stroke-width="2.4" opacity="0.6"/>` +
    `<path d="M${sx - 20} ${sy - 30}l8 4M${sx + 14} ${sy + 20}l9 -3M${sx - 30} ${sy + 12}l6 7M${sx + 26} ${sy - 18}l4 8" stroke="${r.crack}" stroke-width="1.2" opacity="0.6"/>`

  return `<path d="${rock}" fill="${r.mid}"/><path d="${lit}" fill="${r.lit}" opacity="0.8"/><path d="${shade}" fill="${r.shade}" opacity="0.7"/>
<path d="${strata}" stroke="${r.crack}" stroke-width="1.4" fill="none" opacity="0.35"/>
<path d="${cracks}" stroke="${r.crack}" stroke-width="1.1" fill="none" opacity="0.55"/>
<path d="${moss}" fill="${r.moss}"/><path d="${grass}" stroke="${r.moss}" stroke-width="1.4" stroke-linecap="round" fill="none"/>
<path d="M1150 ${db + 2}h330v10h-330Z" fill="${r.crack}" opacity="0.55"/>
<path d="${frame}" fill="${r.shade}"/>
<path d="${door}" fill="${p.tomb.inside}"/>
<circle class="e-glow" cx="${dx}" cy="${db - 40}" r="${dh + 30}" fill="url(#e-tomb)" opacity="${p.tomb.glow}"/>
<path d="${ledge}" fill="${r.shade}"/><path d="${linen}" fill="${p.tomb.linen}"/><path d="${linenFold}" stroke="${r.mid}" stroke-width="0.8" fill="none"/>
<path d="${beam}" fill="url(#e-beam)" opacity="${p.tombRays}"/>
${stone}`
}

// ---- Foreground -------------------------------------------------------------------------------------------------------

function stonePath(p: EasterSky): string {
  const top = DOOR.bottom + 6
  const body = `M${DOOR.x - 50} ${top}Q${DOOR.x - 40} 840 ${DOOR.x - 140} 900Q${DOOR.x - 210} 950 ${DOOR.x - 230} ${H}L${DOOR.x + 10} ${H}Q${DOOR.x - 10} 950 ${DOOR.x + 40} 880Q${DOOR.x + 70} 830 ${DOOR.x + 40} ${top}Z`
  let pebbles = ''
  for (let k = 0; k < 34; k++) {
    const t = hash(k, 1, 551)
    const cx = DOOR.x - 10 - t * 170 + (hash(k, 2, 551) - 0.5) * (40 + t * 140)
    const cy = top + t * (H - top)
    const r = 2 + t * 6 * hash(k, 3, 551)
    pebbles += blob(cx, cy, r * 1.4, r)
  }
  return `<path d="${body}" fill="${p.path.body}"/><path d="${pebbles}" fill="${p.path.pebbles}"/>`
}

function tufts(p: EasterSky, crest: (x: number) => number, seed: number, count: number): string {
  let d = ''
  for (let k = 0; k < count; k++) {
    const x = hash(k, 1, seed) * W
    if (hash(k, 2, seed) > 0.2 + 0.8 * edgeness(x)) continue
    const y = crest(x) + 6 + hash(k, 3, seed) * (H - crest(x) - 10)
    const s = 0.6 + (y - 860) / 200
    d += `M${R(x)} ${R(y)}l${F(-3 * s)} ${F(-9 * s)}M${R(x + 2)} ${R(y)}l${F(1 * s)} ${F(-12 * s)}M${R(x + 4)} ${R(y)}l${F(4 * s)} ${F(-8 * s)}`
  }
  return `<path d="${d}" stroke="${p.front.tuft}" stroke-width="1.5" stroke-linecap="round" fill="none"/>`
}

function wildflowers(p: EasterSky): string {
  const groups = ['', '', '']
  let centers = ''
  for (let k = 0; k < 60; k++) {
    const x = hash(k, 1, 561) * W
    if (hash(k, 2, 561) > 0.1 + 0.9 * edgeness(x)) continue
    const y = frontCrest(x) + 10 + hash(k, 3, 561) * (H - frontCrest(x) - 20)
    const r = 2.4 + (y - 860) / 60
    const c = k % 3
    for (let q = 0; q < 5; q++) {
      const a = (q / 5) * Math.PI * 2
      groups[c] += blob(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.7, r * 0.75, r * 0.6)
    }
    centers += blob(x, y, r * 0.5, r * 0.4)
  }
  return groups.map((d, i) => `<path d="${d}" fill="${p.flowers[i]}"/>`).join('') + `<path d="${centers}" fill="#e8c040"/>`
}

/** One Easter lily: a stem with long blade leaves and two or three white trumpets turned outward, and a bud. */
function lily(p: EasterSky, x: number, base: number, h: number, seed: number): { green: string; petals: string; shade: string; stamens: string } {
  const top = base - h
  const bend = (hash(seed, 1, 571) - 0.5) * 16
  let green = `M${x - 1.4} ${base}Q${R(x + bend)} ${R(base - h * 0.5)} ${R(x + bend * 0.6)} ${R(top)}h2.8Q${R(x + bend + 2.8)} ${R(base - h * 0.5)} ${x + 1.4} ${base}Z`
  for (let k = 0; k < 4; k++) {
    const ly = base - h * (0.15 + k * 0.17)
    const dir = k % 2 ? 1 : -1
    const len = h * (0.32 - k * 0.04)
    green += `M${R(x + bend * 0.3)} ${R(ly)}Q${R(x + dir * len * 0.5)} ${R(ly - len * 0.5)} ${R(x + dir * len)} ${R(ly - len * 0.2)}Q${R(x + dir * len * 0.45)} ${R(ly - len * 0.3)} ${R(x + bend * 0.3)} ${R(ly + 4)}Z`
  }
  let petals = ''
  let shade = ''
  let stamens = ''
  const flowers = 2 + (hash(seed, 2, 571) < 0.5 ? 1 : 0)
  for (let k = 0; k < flowers; k++) {
    const angle = -90 + (k - (flowers - 1) / 2) * 55 + (hash(seed, k + 3, 571) - 0.5) * 16
    const s = h / 110
    const fx = x + bend * 0.6 + 1.4
    const t = `translate(${R(fx)} ${R(top)}) rotate(${R(angle)}) scale(${F(s)})`
    petals += `<path transform="${t}" d="M0 -2L16 -3Q24 -12 34 -14Q30 -6 37 0Q30 6 34 14Q24 12 16 3L0 2Z"/>`
    shade += `<path transform="${t}" d="M16 -1Q24 -7 31 -8Q28 -3 32 0Q28 3 31 8Q24 7 16 1Z"/>`
    stamens += `<path transform="${t}" d="M18 0l14 -4M18 0l15 0M18 0l14 4"/>`
  }
  // a closed bud below the flowers
  const bx = x + bend * 0.5 + (hash(seed, 6, 571) < 0.5 ? -10 : 10)
  green += `M${R(x + bend * 0.5)} ${R(top + 16)}Q${R(bx)} ${R(top + 8)} ${R(bx)} ${R(top - 2)}`
  petals += `<path d="M${R(bx - 3)} ${R(top + 1)}Q${R(bx)} ${R(top - 22)} ${R(bx + 3)} ${R(top + 1)}Z"/>`
  return { green, petals, shade, stamens }
}

function lilies(p: EasterSky): string {
  const spots: readonly (readonly [number, number])[] = [
    [40, 150], [86, 120], [128, 170], [176, 110], [222, 140], [268, 96],
    [1400, 104], [1446, 150], [1490, 120], [1532, 172], [1572, 130],
  ]
  return spots
    .map(([x, h], i) => {
      const base = H - 18 + (i % 3) * 8
      const l = lily(p, x, base, h, 600 + i)
      return `<g class="e-sway" style="transform-origin:${x}px ${base}px;animation-delay:-${i * 1.3}s">` +
        `<path d="${l.green}" fill="${p.lily.leaf}" stroke="${p.lily.leaf}" stroke-width="1.4"/>` +
        `<g fill="${p.lily.petal}">${l.petals}</g><g fill="${p.lily.shade}">${l.shade}</g>` +
        `<g stroke="${p.lily.stamen}" stroke-width="1.4" stroke-linecap="round">${l.stamens}</g></g>`
    })
    .join('')
}

// ---- The whole scene --------------------------------------------------------------------------------------------------

function easterScene(p: EasterSky): string {
  const [s0, s1, s2, s3, s4, s5] = p.sky
  const o = p.orb
  const defs = `<defs>
<linearGradient id="e-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s0}"/><stop offset="0.2" stop-color="${s1}"/><stop offset="0.38" stop-color="${s2}"/><stop offset="0.52" stop-color="${s3}"/><stop offset="0.62" stop-color="${s4}"/><stop offset="0.7" stop-color="${s5}"/></linearGradient>
<radialGradient id="w-halo" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${o.halo}" stop-opacity="${o.haloOp}"/><stop offset="0.35" stop-color="${o.halo}" stop-opacity="${F(o.haloOp * 0.45)}"/><stop offset="1" stop-color="${o.halo}" stop-opacity="0"/></radialGradient>
<radialGradient id="e-rays" gradientUnits="userSpaceOnUse" cx="${o.cx}" cy="${o.cy}" r="900"><stop offset="0" stop-color="${p.rayColor}" stop-opacity="0.5"/><stop offset="1" stop-color="${p.rayColor}" stop-opacity="0"/></radialGradient>
<radialGradient id="e-tomb" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fff8dc" stop-opacity="0.95"/><stop offset="0.45" stop-color="#ffe7a8" stop-opacity="0.45"/><stop offset="1" stop-color="#ffe7a8" stop-opacity="0"/></radialGradient>
<linearGradient id="e-beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff4cc" stop-opacity="0.55"/><stop offset="1" stop-color="#fff4cc" stop-opacity="0"/></linearGradient>
<linearGradient id="e-mid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.mid.top}"/><stop offset="1" stop-color="${p.mid.bottom}"/></linearGradient>
<linearGradient id="e-front" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.front.top}"/><stop offset="1" stop-color="${p.front.bottom}"/></linearGradient>
<mask id="w-crescent"><rect width="${W}" height="${H}" fill="#fff"/></mask>
</defs>`
  const style = `<style>
.w-cloud { animation: w-cloud 170s ease-in-out infinite alternate; }
.e-rays { animation: e-turn 90s ease-in-out infinite alternate; }
.e-dove { animation: e-fly 80s linear infinite; }
.e-sway { animation: e-sway 9s ease-in-out infinite alternate; }
.e-glow { animation: e-glow 7s ease-in-out infinite alternate; }
@keyframes w-cloud { from { transform: translateX(-50px); } to { transform: translateX(50px); } }
@keyframes e-turn { from { transform: rotate(-3deg); } to { transform: rotate(3deg); } }
@keyframes e-fly { from { transform: translate(-500px, 30px); } to { transform: translate(1800px, -50px); } }
@keyframes e-sway { from { transform: rotate(-1.4deg); } to { transform: rotate(1.4deg); } }
@keyframes e-glow { from { opacity: 0.82; } to { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
</style>`

  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
${defs}
${style}
<rect width="${W}" height="${H}" fill="url(#e-sky)"/>
${stars(p)}
${skyRays(p)}
${orb(p)}
${clouds(p)}
${doves(p)}
<path d="${ridgePath(farRidge)}" fill="${p.far[0]}"/>
${city(p)}
<path d="${ridgePath(farRidge2)}" fill="${p.far[1]}"/>
${palm(p, 66, R(midCrest(66) + 20), 250)}
${golgotha(p)}
<path d="${ridgePath(midCrest)}" fill="url(#e-mid)"/>
${olive(p, 560, R(midCrest(560) + 18), 120, 1)}
${olive(p, 1040, R(midCrest(1040) + 16), 136, 2)}
${tomb(p)}
<path d="${ridgePath(frontCrest)}" fill="url(#e-front)"/>
${stonePath(p)}
${tufts(p, frontCrest, 581, 220)}
${wildflowers(p)}
${lilies(p)}
</svg>`
}

/** The Easter scenes, one per time of day. */
export const easterScenes = (): Record<Phase, string> =>
  Object.fromEntries(PHASES.map(p => [p, easterScene(EASTER_SKIES[p])])) as Record<Phase, string>
