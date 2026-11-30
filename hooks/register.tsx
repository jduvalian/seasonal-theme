import type { EngineInterface, Register, ThemeMessageRule, ThemeSetArgs, ThemeStyle } from 'claude-code'

import {
  PHASE_LABEL,
  PHASES,
  type Phase,
  phaseAt,
  SEASON_LABEL,
  SEASON_WORDS,
  type Season,
  seasonAt,
  SEASONS,
} from './calendar'
import { makeColors } from './make-colors.js'
import { altFor, SCENES, sceneName } from './scene-index'
import { bandSize, cellsFor, type Flake, makeFlakes, stepFlakes } from './band'
import { SOUNDS } from './sounds'

// A seasonal theme for the Claude desktop app: harvest, winter (with a nativity), Easter, Independence Day and
// Halloween, each in four lights from day to night, getting darker the later it is. See calendar.ts for the dates.

export { easterSunday, PHASES, phaseAt, SEASONS, seasonAt, thanksgivingDay } from './calendar'
export { SCENES, sceneName } from './scene-index'

const PLUGIN = 'seasonal-theme'

// ---------------------------------------------------------------------------
// Colors: one makeColors palette per season, for both modes
// ---------------------------------------------------------------------------

type Anchors = { 'surface-0': `#${string}`; 'text-primary': `#${string}` } & Partial<
  Record<'surface-1' | 'surface-2' | 'surface-3' | 'text-secondary' | 'text-muted', `#${string}`>
>
const palette = (label: string, roles: Record<string, `#${string}`>, light: Anchors, dark: Anchors) =>
  makeColors({ label, roles, light: { gray: { anchors: light } }, dark: { gray: { anchors: dark } } })

export const COLORS: Record<Season, ReturnType<typeof makeColors>> = {
  harvest: palette(
    'Harvest',
    { accent: '#b5562a', danger: '#a3302a', success: '#5b7a2f', warning: '#c0841c', pro: '#7a3e5a' },
    { 'surface-0': '#eadcc2', 'surface-1': '#f2e6d0', 'surface-2': '#f8efdf', 'text-primary': '#3a2414', 'text-secondary': '#5a3d25', 'text-muted': '#6e5440' },
    { 'surface-0': '#24160d', 'surface-1': '#2e1d12', 'surface-2': '#38261a', 'surface-3': '#43301f', 'text-primary': '#f6e8cf', 'text-secondary': '#dcc7a6', 'text-muted': '#b59f80' },
  ),
  winter: palette(
    'Winter',
    { accent: '#2f6f8f', danger: '#b3263a', success: '#2e7d4f', warning: '#b8862b', pro: '#6a4f8f' },
    { 'surface-0': '#e3eaf0', 'surface-1': '#ecf1f5', 'surface-2': '#f5f8fa', 'text-primary': '#1b2733', 'text-secondary': '#384a5a', 'text-muted': '#566878' },
    { 'surface-0': '#111821', 'surface-1': '#18212c', 'surface-2': '#1f2a36', 'surface-3': '#283442', 'text-primary': '#e6edf3', 'text-secondary': '#c1ccd6', 'text-muted': '#97a6b4' },
  ),
  easter: palette(
    'Easter',
    { accent: '#6a5aa8', danger: '#b0383c', success: '#4f8a3a', warning: '#b8862b', pro: '#3f7aa0' },
    { 'surface-0': '#efece2', 'surface-1': '#f5f2ea', 'surface-2': '#fbf9f3', 'text-primary': '#2a2620', 'text-secondary': '#4c463c', 'text-muted': '#685f52' },
    { 'surface-0': '#17151c', 'surface-1': '#1f1c26', 'surface-2': '#27232f', 'surface-3': '#302b39', 'text-primary': '#efeae0', 'text-secondary': '#cdc6b8', 'text-muted': '#a69e90' },
  ),
  july4: palette(
    'Independence Day',
    { accent: '#2f5fa8', danger: '#c0353d', success: '#3f8a4a', warning: '#c08a1c', pro: '#6a4fa0' },
    { 'surface-0': '#e8edf3', 'surface-1': '#f0f3f7', 'surface-2': '#f8fafc', 'text-primary': '#17223a', 'text-secondary': '#34425c', 'text-muted': '#53617a' },
    { 'surface-0': '#0e1424', 'surface-1': '#141b2e', 'surface-2': '#1b2338', 'surface-3': '#232c44', 'text-primary': '#e9eef7', 'text-secondary': '#c3ccdc', 'text-muted': '#99a4b8' },
  ),
  halloween: palette(
    'Halloween',
    { accent: '#c8622a', danger: '#b03a2e', success: '#6b8a2f', warning: '#c99a1c', pro: '#7a4f9a' },
    { 'surface-0': '#efe3cf', 'surface-1': '#f5ebdb', 'surface-2': '#faf4e8', 'text-primary': '#2e2218', 'text-secondary': '#4f3e2e', 'text-muted': '#6a5644' },
    { 'surface-0': '#17120e', 'surface-1': '#1f1813', 'surface-2': '#282018', 'surface-3': '#31281f', 'text-primary': '#f1e6d6', 'text-secondary': '#d2c3ad', 'text-muted': '#ab9a83' },
  ),
}

// ---------------------------------------------------------------------------
// Message styling, one palette per season and time of day
// ---------------------------------------------------------------------------

type Hex = `#${string}`

type Palette = {
  scheme: 'light' | 'dark'
  ink: Hex
  heading: Hex
  paper: Hex
  fold: Hex
  rule: Hex
  rule2?: Hex
  ornament: Hex
  berry?: Hex
  tape: Hex
  index: readonly [Hex, Hex, Hex]
  shadow: Hex
  tool: { bg: Hex; fg: Hex; border: Hex }
  glass: { blur: number; tint: string; opacity: number }
}

const P = (
  scheme: 'light' | 'dark',
  ink: Hex, heading: Hex, paper: Hex, fold: Hex, rule: Hex, rule2: Hex | undefined, ornament: Hex, berry: Hex | undefined,
  tape: Hex, index: readonly [Hex, Hex, Hex], shadow: Hex, tool: readonly [Hex, Hex, Hex], glass: readonly [number, string, number],
): Palette => ({
  scheme, ink, heading, paper, fold, rule, ornament, tape, index, shadow,
  ...(rule2 ? { rule2 } : {}),
  ...(berry ? { berry } : {}),
  tool: { bg: tool[0], fg: tool[1], border: tool[2] },
  glass: { blur: glass[0], tint: glass[1], opacity: glass[2] },
})

const PALETTES: Record<Season, Record<Phase, Palette>> = {
  harvest: {
    day: P('light', '#3a2414', '#8a3a1a', '#fbf6ea', '#e0d2b4', '#b5562a', undefined, '#a3302a', undefined, '#f5d77ecc', ['#fbf3e2', '#f3d9b8', '#e3e8cf'], '#0005', ['#5a3a1e', '#f6e8cf', '#3a2414'], [2, '#24160d', 0.2]),
    golden: P('light', '#33200f', '#7a3216', '#f3e6cc', '#d4c19c', '#a84e24', undefined, '#943026', undefined, '#e9c86ecc', ['#f1e1c2', '#e8c79c', '#d7dcbc'], '#0006', ['#4e321a', '#f3e3c6', '#33200f'], [2, '#24160d', 0.3]),
    dusk: P('dark', '#ecdcc0', '#e39a5c', '#3a2a1c', '#24180f', '#c0703a', undefined, '#b0452f', undefined, '#b8964a99', ['#43301f', '#4a2e1d', '#34392a'], '#0008', ['#24180f', '#e2d2b4', '#5a3e26'], [4, '#140c07', 0.4]),
    night: P('dark', '#d6c8ad', '#c98a55', '#21170f', '#140d08', '#7a4224', undefined, '#7e3526', undefined, '#7a6638aa', ['#281c13', '#2c1c13', '#202418'], '#000a', ['#160f09', '#c6b799', '#33251a'], [6, '#0a0705', 0.5]),
  },
  winter: {
    day: P('light', '#1b2733', '#a3243a', '#fbfcfd', '#d9e2ea', '#b3263a', '#2e6b45', '#2e6b45', '#b3263a', '#b3263acc', ['#fbfcfd', '#e8f1f8', '#e6f2ec'], '#0003', ['#2e5a44', '#f2f6f3', '#1f3f30'], [2, '#1b2733', 0.15]),
    golden: P('light', '#22232f', '#962238', '#f6f1f3', '#d8d0d6', '#a8233a', '#2a6141', '#2a6141', '#a8233a', '#a8233acc', ['#f6f1f3', '#ece6f0', '#e7eee9'], '#0004', ['#2a5240', '#f0f2ee', '#1b3a2c'], [2, '#22232f', 0.22]),
    dusk: P('dark', '#e3e9f0', '#f08a9a', '#26324a', '#1a2336', '#c94a5c', '#4f9a6e', '#4f9a6e', '#e0606f', '#c94a5c99', ['#2b3852', '#2e3550', '#26393a'], '#0008', ['#1b3a2c', '#dfe9e3', '#2f5a46'], [4, '#0d1322', 0.4]),
    night: P('dark', '#cdd6df', '#d07a88', '#151d2b', '#0d131d', '#7d2f3c', '#2f5f45', '#2f5f45', '#a04050', '#7d2f3caa', ['#18212f', '#1b2030', '#152224'], '#000a', ['#0f1a14', '#bfcac4', '#21352b'], [6, '#05080f', 0.5]),
  },
  easter: {
    day: P('light', '#2a2620', '#7a5a1a', '#fdfbf6', '#e6e0d2', '#c9a227', '#6a5aa8', '#b8902a', '#6a5aa8', '#c9a227cc', ['#fdfbf6', '#f3f0f8', '#eef5ea'], '#0003', ['#4f6a3a', '#f6f8f0', '#3a5028'], [2, '#2a2620', 0.15]),
    golden: P('light', '#2a221a', '#7a4e1a', '#fbf3e6', '#e2d2b6', '#c98a27', '#7a5aa0', '#b07a20', '#7a5aa0', '#d9a240cc', ['#fbf3e6', '#f3e8ef', '#eef0e0'], '#0004', ['#5a5a30', '#f8f4e6', '#3e3e20'], [2, '#2a221a', 0.22]),
    dusk: P('dark', '#ece6f4', '#e8c46a', '#2c2840', '#1c1a2c', '#c9a240', '#9a86d8', '#e8c46a', '#9a86d8', '#c9a24099', ['#332e4a', '#2e2a48', '#2a3436'], '#0008', ['#1e2a20', '#e2e8dc', '#3a4a38'], [4, '#120f20', 0.4]),
    night: P('dark', '#d6d2de', '#d4b25a', '#1a1824', '#100f18', '#8a7230', '#6a5aa0', '#d4b25a', '#6a5aa0', '#8a7230aa', ['#1e1c2a', '#211d2c', '#1a2224'], '#000a', ['#121a14', '#c6ccc2', '#25302a'], [6, '#06050c', 0.5]),
  },
  july4: {
    day: P('light', '#17223a', '#b22234', '#ffffff', '#dfe5ee', '#b22234', '#3c3b6e', '#3c3b6e', '#b22234', '#3c3b6ecc', ['#ffffff', '#eef3fa', '#fbeeee'], '#0003', ['#3c3b6e', '#ffffff', '#2a2950'], [2, '#17223a', 0.15]),
    golden: P('light', '#1c2236', '#a8283a', '#fdf7ef', '#e6dccc', '#a8283a', '#3c3b6e', '#3c3b6e', '#a8283a', '#3c3b6ecc', ['#fdf7ef', '#eef0f6', '#f8ebe6'], '#0004', ['#34335e', '#fdf7ef', '#24234a'], [2, '#1c2236', 0.22]),
    dusk: P('dark', '#e8ecf6', '#ff8a96', '#1e2440', '#141a30', '#d04a58', '#7a86d8', '#e8ecf6', '#d04a58', '#7a86d899', ['#232a4a', '#262848', '#2a2440'], '#0008', ['#141a36', '#e2e6f2', '#3a4270'], [4, '#0a0e20', 0.4]),
    night: P('dark', '#d4d9e6', '#e07a86', '#141a30', '#0c1020', '#8a2e3a', '#4a5290', '#c9cfe0', '#8a2e3a', '#4a5290aa', ['#18203a', '#1a1e38', '#1e1a32'], '#000a', ['#0e1226', '#c6ccdc', '#262c4a'], [6, '#04060f', 0.5]),
  },
  halloween: {
    day: P('light', '#2e2218', '#b8561c', '#f6ead2', '#ddc8a0', '#d0702a', undefined, '#e8812a', '#5e6a2a', '#d9b45acc', ['#f8efdc', '#f6e2c6', '#eceed8'], '#0004', ['#2e2218', '#f8c27a', '#1a120c'], [2, '#2e2218', 0.15]),
    golden: P('light', '#2a1e14', '#a84a18', '#f2e0c0', '#d6bc8e', '#c8622a', undefined, '#d8742a', '#5e6a2a', '#d0a450cc', ['#f4e6cc', '#f2d8b6', '#e6e6c8'], '#0005', ['#2a1e14', '#f6b86a', '#1a120c'], [2, '#2a1e14', 0.22]),
    dusk: P('dark', '#f2e6d6', '#f2a05a', '#2e2420', '#1e1814', '#d0702a', undefined, '#e8812a', '#8a9a3a', '#c9a24a99', ['#342a24', '#3a2a20', '#2c2e24'], '#0008', ['#1a1410', '#f2a85a', '#4a3424'], [4, '#120c0a', 0.4]),
    night: P('dark', '#dccfbf', '#d88a48', '#1c1714', '#120e0c', '#8a4a20', undefined, '#b8641e', '#5e6a2a', '#8a6a30aa', ['#221c18', '#261c16', '#1e2018'], '#000a', ['#120e0a', '#d8984a', '#2e2218'], [6, '#080604', 0.5]),
  },
}

type VectorPath = { d: string; color: Hex }

const TAPE = 'M8 2L38 0L39 14L9 16Z'
const RIBBON = 'M0 12L12 0H22L0 22Z'

/** The strip in each of your cards' top-left corner. */
const cardStrip = (season: Season, p: Palette): VectorPath[] => {
  switch (season) {
    case 'winter':
    case 'easter':
      return [{ d: RIBBON, color: p.tape }]
    case 'july4':
      return [{ d: 'M0 0H26L0 26Z', color: p.rule2 ?? p.rule }, { d: 'M6 5l1.4 3h3.2l-2.6 2 1 3.2-3-2-2.8 2 1-3.2-2.6-2h3.2Z', color: '#ffffff' }]
    default:
      return [{ d: TAPE, color: p.tape }]
  }
}

/** A 5-point star as path data. */
const starPath = (cx: number, cy: number, r: number) => {
  let d = ''
  for (let k = 0; k < 10; k++) {
    const a = -Math.PI / 2 + (k * Math.PI) / 5
    const rr = k % 2 ? r * 0.42 : r
    d += `${k ? 'L' : 'M'}${(cx + Math.cos(a) * rr).toFixed(1)} ${(cy + Math.sin(a) * rr).toFixed(1)}`
  }
  return `${d}Z`
}

/** The ornament in the top-right corner of Claude's reply card. */
const cornerOrnament = (season: Season, p: Palette): VectorPath[] => {
  switch (season) {
    case 'winter':
      return [
        { d: 'M72 10Q78 3 86 9Q79 15 72 10Z', color: p.ornament },
        { d: 'M86 9Q93 3 96 11Q90 16 86 9Z', color: p.ornament },
        { d: 'M84 11L86 13L84 15L82 13Z', color: p.berry ?? p.rule },
        { d: 'M88 12L90 14L88 16L86 14Z', color: p.berry ?? p.rule },
      ]
    case 'easter':
      // a plain cross with a few rays of light
      return [
        { d: 'M84 1h3v5h5v3h-5v10h-3v-10h-5v-3h5Z', color: p.ornament },
        { d: 'M76 4l-4 -2l0.6 1.2ZM95 4l4 -2l-0.6 1.2ZM76 12l-4 1l0.6 -1ZM95 12l4 1l-0.6 -1Z', color: p.ornament },
      ]
    case 'july4':
      return [{ d: starPath(86, 10, 8), color: p.ornament }]
    case 'halloween':
      return [
        { d: 'M77 11q0 -6 8 -6q8 0 8 6q0 6 -8 6q-8 0 -8 -6Z', color: p.ornament },
        { d: 'M84 6l0.4 -4l2 0.5l-1 3.5Z', color: p.berry ?? p.rule },
      ]
    default:
      return [{ d: 'M84 4L87 8L91 7L90 11L94 12L90 14L91 18L87 16L84 19L81 16L77 18L78 14L74 12L78 11L77 7L81 8Z', color: p.ornament }]
  }
}

// Your messages: index cards, gift tags or note cards, each a slightly different color and tilt.
const indexCard = (season: Season, p: Palette, paper: Hex, rotate: number): ThemeMessageRule => ({
  color: p.ink,
  backgroundColor: paper,
  radius: 3,
  padding: 14,
  paddingTop: 22,
  rotate,
  shadow: { y: 2, blur: 6, color: p.shadow },
  fill: { vector: { viewBox: 96, slice: 40, paths: [{ d: 'M0 0H96V96H0Z', color: paper }, ...cardStrip(season, p)] } },
})

// Claude's replies: a card with a rule across the top, an ornament in the corner and a folded corner.
const replyCard = (season: Season, p: Palette): ThemeMessageRule => ({
  color: p.ink,
  backgroundColor: p.paper,
  radius: 2,
  padding: 18,
  paddingTop: 32,
  shadow: { y: 3, blur: 10, color: p.shadow },
  fill: {
    vector: {
      viewBox: 96,
      slice: 40,
      paths: [
        { d: 'M0 0H96V84L84 96H0Z', color: p.paper },
        { d: 'M84 96V84H96Z', color: p.fold },
        { d: 'M0 22H96V23.5H0Z', color: p.rule },
        ...(p.rule2 ? [{ d: 'M0 25H96V26H0Z', color: p.rule2 }] : []),
        ...cornerOrnament(season, p),
      ],
    },
  },
})

const styleFor = (season: Season, p: Palette): ThemeStyle => ({
  Text: { fontFamily: ['serif'], fontSize: 16, lineHeight: 25 },
  Heading: { fontFamily: ['serif'], fontWeight: 'bold', color: p.heading, letterSpacing: 0.5 },
  UserMessage: [indexCard(season, p, p.index[0], -1.2), indexCard(season, p, p.index[1], 0.9), indexCard(season, p, p.index[2], -0.5)],
  AssistantMessage: replyCard(season, p),
  ToolUse: {
    color: p.tool.fg,
    fontFamily: ['mono'],
    backgroundColor: p.tool.bg,
    borderColor: p.tool.border,
    borderWidth: 1,
    radius: 4,
    paddingX: 10,
    paddingY: 4,
  },
})

/** The whole look for a season and time of day; `withSound` false leaves the sound out for an engine without it. */
export const lookFor = (season: Season, phase: Phase, withSound = true): ThemeSetArgs => {
  const p = PALETTES[season][phase]
  const look: ThemeSetArgs = {
    colors: COLORS[season].theme,
    overrideColorScheme: p.scheme,
    backdrop: { scene: sceneName(season, phase), glass: p.glass },
    style: styleFor(season, p),
  }
  return withSound ? { ...look, sound: SOUNDS[season] } : look
}

// ---------------------------------------------------------------------------
// Wiring
// ---------------------------------------------------------------------------

const CHECK_EVERY_MS = 5 * 60 * 1000

// Module state: a reload re-runs session.start, which sets these again.
let shown: string | undefined
let pinnedSeason: Season | undefined
let pinnedPhase: Phase | undefined
let engineLacksSound = false

// The terminal band: whether it shows (and whether its snow moves), and what it last drew, for the snow to repaint.
type BandMode = 'on' | 'still' | 'off'
let bandMode: BandMode = 'on'
let band: { requestId: string; scene: string; cols: number; rows: number; collapsed: boolean } | undefined
let flakes: Flake[] = []
const SNOW_EVERY_MS = 450
const FLAKE_COLOR: Record<Phase, number> = { day: 0xffffff, golden: 0xfff8f2, dusk: 0xdfe4fb, night: 0xc6cfea }
const SEASON_MARK: Record<Season, string> = { harvest: '🍂', winter: '❄', easter: '✝', july4: '★', halloween: '🎃' }

const current = async ($: EngineInterface): Promise<{ season: Season | undefined; phase: Phase }> => {
  const now = new Date(await $.clock.now())
  return { season: pinnedSeason ?? seasonAt(now), phase: pinnedPhase ?? phaseAt(now.getHours()) }
}

const describe = async ($: EngineInterface) => {
  const { season, phase } = await current($)
  return season ? `${SEASON_LABEL[season]}, ${PHASE_LABEL[phase]}` : `no season today (the app's own look), ${PHASE_LABEL[phase]}`
}

/**
 * Sets the look: first with its sound, then without it (an engine from before theme sound refuses the whole set),
 * then with colors alone, saying why, so a refused look is never silent.
 */
const apply = async ($: EngineInterface, season: Season, phase: Phase) => {
  shown = sceneName(season, phase)
  // the terminal's band draws the same scene: redraw it
  $.ui.invalidate('ui.render')
  const pins = [pinnedSeason && 'season pinned', pinnedPhase && 'time pinned'].filter(Boolean).join(', ')
  const label = `${SEASON_LABEL[season]} · ${PHASE_LABEL[phase]}${pins ? ` (${pins})` : ''}`

  if (!engineLacksSound) {
    try {
      const set = await $.theme.set(lookFor(season, phase, true))
      $.ui.status(set.isDrawn ? label : set.reason)
      return
    } catch (error) {
      if (String(error).includes('"sound"')) engineLacksSound = true
      else $.ui.log(`${PLUGIN}: the look was refused with its sound, so it was set without: ${String(error)}`, { to: 'debug' })
    }
  }

  try {
    const set = await $.theme.set(lookFor(season, phase, false))
    $.ui.status(set.isDrawn ? label : set.reason)
  } catch (error) {
    $.ui.toast(`${PLUGIN}: the full look was refused, so only its colors are set. ${String(error)}`)
    await $.theme.set({ colors: COLORS[season].theme, overrideColorScheme: PALETTES[season][phase].scheme })
  }
}

const refresh = async ($: EngineInterface, force = false) => {
  const { season, phase } = await current($)
  if (!season) {
    // No season today: leave the app's own look alone. A look set earlier in this session stays until it ends.
    if (shown === undefined) $.ui.status(undefined)
    return
  }
  if (force || sceneName(season, phase) !== shown) await apply($, season, phase)
}

const seasonFromWord = (word: string): Season | undefined => SEASONS.find(s => SEASON_WORDS[s].includes(word))

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    // While you build: a line that would stop Desktop painting one of the looks.
    for (const season of SEASONS) {
      const unpainted = COLORS[season].problems.find(line => line.startsWith("Desktop won't paint"))
      if (unpainted !== undefined) $.ui.toast(`${SEASON_LABEL[season]}: ${unpainted}`)
    }

    await $.command.register({
      name: 'season',
      description: 'Pick the theme season: harvest, winter, easter, july4, halloween, or auto (by date)',
    })
    await $.command.register({
      name: 'daylight',
      description: 'Preview a time of day: day, golden, dusk, night, or auto (by clock)',
    })
    await $.command.register({
      name: 'seasonband',
      description: 'The terminal band above the prompt: on, still (no falling snow), or off',
    })

    shown = undefined
    band = undefined
    await refresh($, true)
    $.clock.every(CHECK_EVERY_MS, () => void refresh($))

    // Snow in the terminal band: repaint its cells in place, only while it is winter, shown and not collapsed.
    $.clock.every(SNOW_EVERY_MS, () => {
      if (!band || band.collapsed || bandMode !== 'on' || !band.scene.startsWith('winter-')) return
      const { requestId, scene, cols, rows } = band
      if (flakes.length === 0) flakes = makeFlakes(cols, rows)
      stepFlakes(flakes, cols, rows)
      const phase = scene.slice('winter-'.length) as Phase
      const cells = cellsFor(scene, cols, rows, flakes, FLAKE_COLOR[phase])
      if (cells) void $.ui.blit({ requestId, key: 'scene', cells, columns: cols, rows }).catch(() => undefined)
    })

    return next(e)
  })

  on('command.run', { command: 'seasonband' }, async ($, e) => {
    const arg = e.args.trim().toLowerCase()
    const mode = (['on', 'still', 'off'] as const).find(m => m === arg)
    if (mode === undefined) {
      return { text: `The band is ${bandMode}. Try: /seasonband on, still, or off.`, isTextDisplayOnly: true }
    }
    bandMode = mode
    flakes = []
    $.ui.invalidate('ui.render')
    const said = { on: 'The band is on, with snow in winter.', still: 'The band is on, without falling snow.', off: 'The band is off.' }
    return { text: `${said[mode]} It shows in terminal sessions; the desktop app draws the full scene instead.`, isTextDisplayOnly: true }
  })

  // The terminal draws no backdrop, so the band above the prompt shows the scene in miniature.
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.surface !== 'terminal' || e.props.hasSurvey || bandMode === 'off') return next(e)
    const { season, phase } = await current($)
    const size = bandSize(e.props.bodyColumns, e.props.maxRows)
    if (!season || !size) return next(e)

    const scene = sceneName(season, phase)
    const { cols, rows } = size
    if (!band || band.cols !== cols || band.rows !== rows || band.scene !== scene) flakes = []
    band = { requestId: e.requestId, scene, cols, rows, collapsed: e.props.isCollapsed }
    const snowing = bandMode === 'on' && season === 'winter' && flakes.length > 0
    const cells = cellsFor(scene, cols, rows, snowing ? flakes : undefined, FLAKE_COLOR[phase])
    if (!cells) return next(e)

    const { Box, Raster, Text } = $.ui.resolve(e)
    return (
      <Box flexDirection="column">
        <Raster key="scene" columns={cols} rows={rows} cells={cells} />
        <Text dimColor>
          {SEASON_MARK[season]} {SEASON_LABEL[season]} · {PHASE_LABEL[phase]}   /season · /daylight · /seasonband
        </Text>
      </Box>
    )
  })

  on('command.run', { command: 'season' }, async ($, e) => {
    const arg = e.args.trim().toLowerCase()

    if (arg === '' || arg === 'auto') {
      pinnedSeason = undefined
      await refresh($, true)
      return { text: `Season follows the date again: ${await describe($)}.`, isTextDisplayOnly: true }
    }

    const match = seasonFromWord(arg)
    if (match === undefined) {
      return { text: `Unknown season "${arg}". Try: ${SEASONS.join(', ')}, or auto.`, isTextDisplayOnly: true }
    }

    pinnedSeason = match
    await refresh($, true)
    return { text: `Season pinned: ${await describe($)}. Run /season auto to follow the date.`, isTextDisplayOnly: true }
  })

  on('command.run', { command: 'daylight' }, async ($, e) => {
    const arg = e.args.trim().toLowerCase()

    if (arg === '' || arg === 'auto') {
      pinnedPhase = undefined
      await refresh($, true)
      return { text: `Time of day follows the clock again: ${await describe($)}.`, isTextDisplayOnly: true }
    }

    const match = PHASES.find(p => p === arg || PHASE_LABEL[p] === arg)
    if (match === undefined) {
      return { text: `Unknown time of day "${arg}". Try: ${PHASES.join(', ')}, or auto.`, isTextDisplayOnly: true }
    }

    pinnedPhase = match
    await refresh($, true)
    return { text: `Time of day pinned: ${await describe($)}. Run /daylight auto to follow the clock.`, isTextDisplayOnly: true }
  })

  // A session shows one theme at a time, and another mod's clear takes away whichever stands, ours included: a
  // fireworks show or a preview in another mod ends on a bare window. Whenever anything clears the theme, put the
  // season's look straight back. Another mod that sets a theme of its own is left alone: that is someone's choice.
  on('theme.clear', async ($, e, next) => {
    const result = await next(e)
    shown = undefined
    await refresh($, true)
    return result
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    const source = SCENES[e.props.scene]
    // Another mod's scene, or a surface that draws no scenes: leave it to them.
    if (source === undefined || (e.surface !== 'desktop' && e.surface !== 'mobile')) return next(e)

    const { Svg } = $.ui.resolve(e)
    return <Svg source={source} alt={altFor(e.props.scene)} isInteractive />
  })
}
