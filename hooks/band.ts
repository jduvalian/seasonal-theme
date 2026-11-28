// The terminal's version of the theme: a strip of pixel art above the prompt, the current scene in miniature.
// The terminal draws no backdrop, so the band draws the scene itself in colored cells: each cell is the upper half
// block, its foreground the upper pixel and its background the lower, so a band of R rows shows 2R rows of pixels.
// In winter a little snow falls through it.

import { STRIP_HEIGHT, STRIP_WIDTH, STRIPS } from './pixels'

const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
const B64_INDEX = new Map([...B64].map((c, i) => [c, i] as const))

const fromBase64 = (s: string): Uint8Array => {
  const clean = s.replace(/=+$/, '')
  const out = new Uint8Array(Math.floor((clean.length * 3) / 4))
  let bits = 0
  let value = 0
  let o = 0
  for (const ch of clean) {
    value = ((value << 6) | (B64_INDEX.get(ch) ?? 0)) & 0xffff
    bits += 6
    if (bits >= 8) {
      bits -= 8
      out[o++] = (value >> bits) & 255
    }
  }
  return out
}

const toBase64 = (bytes: Uint8Array): string => {
  let s = ''
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i]!
    const b = bytes[i + 1]
    const c = bytes[i + 2]
    const n = (a << 16) | ((b ?? 0) << 8) | (c ?? 0)
    s += B64[(n >> 18) & 63]! + B64[(n >> 12) & 63]! + (b === undefined ? '=' : B64[(n >> 6) & 63]!) + (c === undefined ? '=' : B64[n & 63]!)
  }
  return s
}

const decoded = new Map<string, Uint32Array>()

/** A scene's strip as 0xRRGGBB pixels, row by row, STRIP_WIDTH x STRIP_HEIGHT. */
const strip = (scene: string): Uint32Array | undefined => {
  const hit = decoded.get(scene)
  if (hit) return hit
  const s = STRIPS[scene]
  if (!s) return undefined
  const palette: number[] = []
  for (let i = 0; i < s.palette.length; i += 6) palette.push(parseInt(s.palette.slice(i, i + 6), 16))
  const index = fromBase64(s.data)
  const rgb = new Uint32Array(STRIP_WIDTH * STRIP_HEIGHT)
  for (let i = 0; i < rgb.length; i++) rgb[i] = palette[index[i] ?? 0] ?? 0
  decoded.set(scene, rgb)
  return rgb
}

const resampled = new Map<string, Uint32Array>()

/** The strip box-averaged down to `cols` x `pxH` pixels. */
const pixelsFor = (scene: string, cols: number, pxH: number): Uint32Array | undefined => {
  const key = `${scene}:${cols}x${pxH}`
  const hit = resampled.get(key)
  if (hit) return hit
  const src = strip(scene)
  if (!src) return undefined
  const out = new Uint32Array(cols * pxH)
  for (let y = 0; y < pxH; y++) {
    const y0 = Math.floor((y * STRIP_HEIGHT) / pxH)
    const y1 = Math.max(y0 + 1, Math.floor(((y + 1) * STRIP_HEIGHT) / pxH))
    for (let x = 0; x < cols; x++) {
      const x0 = Math.floor((x * STRIP_WIDTH) / cols)
      const x1 = Math.max(x0 + 1, Math.floor(((x + 1) * STRIP_WIDTH) / cols))
      let r = 0
      let g = 0
      let b = 0
      let n = 0
      for (let sy = y0; sy < y1; sy++) {
        for (let sx = x0; sx < x1; sx++) {
          const p = src[sy * STRIP_WIDTH + sx]!
          r += (p >> 16) & 255
          g += (p >> 8) & 255
          b += p & 255
          n++
        }
      }
      out[y * cols + x] = (Math.round(r / n) << 16) | (Math.round(g / n) << 8) | Math.round(b / n)
    }
  }
  resampled.set(key, out)
  return out
}

/** How big to draw the band in a box `bodyColumns` wide with `maxRows` to spare; undefined when too small. */
export const bandSize = (bodyColumns: number, maxRows: number): { cols: number; rows: number } | undefined => {
  let cols = Math.min(bodyColumns, STRIP_WIDTH)
  if (cols < 40) return undefined
  // keep the strip's shape: a row is two pixels, and the strip is five times wider than tall
  let rows = Math.max(1, Math.round(cols / 10))
  const room = maxRows - 2
  if (rows > room) {
    rows = room
    cols = Math.min(cols, rows * 10)
  }
  return rows >= 3 && cols >= 30 ? { cols, rows } : undefined
}

export type Flake = { x: number; y: number; v: number }

/** A small, steady snowfall for a band of this size: a deterministic sequence, the same every time. */
export const makeFlakes = (cols: number, rows: number): Flake[] => {
  let seed = 7
  const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff)
  const count = Math.round((cols * rows) / 16)
  return Array.from({ length: count }, () => ({ x: rnd() * cols, y: rnd() * rows * 2, v: 0.18 + rnd() * 0.3 }))
}

/** Moves the snow down a step; a flake that falls out of the bottom comes back in at the top. */
export const stepFlakes = (flakes: Flake[], cols: number, rows: number): void => {
  const h = rows * 2
  for (const f of flakes) {
    f.y += f.v
    f.x += Math.sin(f.y * 0.7) * 0.15
    if (f.y >= h) f.y -= h
    if (f.x < 0) f.x += cols
    if (f.x >= cols) f.x -= cols
  }
}

const blend = (a: number, b: number, t: number) => {
  const ch = (shift: number) => Math.round(((a >> shift) & 255) * (1 - t) + ((b >> shift) & 255) * t)
  return (ch(16) << 16) | (ch(8) << 8) | ch(0)
}

const UPPER_HALF = 0x2580

/** The band's cells, packed as the Raster element takes them, with any snow drawn over the scene. */
export const cellsFor = (scene: string, cols: number, rows: number, flakes?: Flake[], flakeColor = 0xffffff): string | undefined => {
  const base = pixelsFor(scene, cols, rows * 2)
  if (!base) return undefined
  let frame = base
  if (flakes && flakes.length > 0) {
    frame = base.slice()
    for (const f of flakes) {
      const i = Math.floor(f.y) * cols + Math.floor(f.x)
      if (i >= 0 && i < frame.length) frame[i] = blend(frame[i]!, flakeColor, 0.85)
    }
  }
  const words = new Uint32Array(cols * rows * 3)
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const k = (r * cols + c) * 3
      words[k] = UPPER_HALF
      words[k + 1] = frame[2 * r * cols + c]!
      words[k + 2] = frame[(2 * r + 1) * cols + c]!
    }
  }
  return toBase64(new Uint8Array(words.buffer))
}
