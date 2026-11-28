import { expect, test } from 'claude-code/testing'

import { bandSize, cellsFor, makeFlakes, stepFlakes } from './band'
import { COLORS, easterSunday, lookFor, PHASES, phaseAt, SCENES, sceneName, SEASONS, seasonAt, thanksgivingDay } from './register'

test('the terminal band keeps its shape and fits the room it has', () => {
  expect(bandSize(120, 30)).toEqual({ cols: 120, rows: 12 })
  expect(bandSize(200, 30)).toEqual({ cols: 120, rows: 12 })
  expect(bandSize(80, 40)).toEqual({ cols: 80, rows: 8 })
  expect(bandSize(120, 8)).toEqual({ cols: 60, rows: 6 })
  expect(bandSize(30, 40)).toBeUndefined()
  expect(bandSize(120, 4)).toBeUndefined()
})

test('every scene packs into band cells of the right size, with and without snow', () => {
  for (const season of SEASONS) {
    for (const phase of PHASES) {
      for (const [cols, rows] of [[120, 12], [80, 8], [57, 6]] as const) {
        const cells = cellsFor(sceneName(season, phase), cols, rows)
        expect(cells).toBeDefined()
        expect(cells!.length).toBe(Math.ceil((cols * rows * 12) / 3) * 4)
      }
    }
  }
  const flakes = makeFlakes(80, 8)
  stepFlakes(flakes, 80, 8)
  expect(cellsFor('winter-night', 80, 8, flakes)!.length).toBe(Math.ceil((80 * 8 * 12) / 3) * 4)
  expect(cellsFor('no-such-scene', 80, 8)).toBeUndefined()
})

const BAND = (surface: 'terminal' | 'desktop', bodyColumns = 100) => ({
  plugin: 'seasonal-theme',
  component: 'AbovePrompt',
  requestId: 'band',
  surface,
  props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 20, bodyColumns, scroll: { offset: 0, bodyRows: 19 }, view: {} },
}) as const

test('the band draws the scene on the terminal only, and /seasonband off hides it', async ($, on) => {
  const now = new Date(2026, 11, 3, 21, 0).getTime()
  on('theme.set', () => ({ value: { isDrawn: true, requestId: 'theme' } }))
  on('command.register', (_, e) => ({ value: { command: e.name } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('clock.now', () => ({ value: now }))
  on('clock.every', () => ({ value: undefined }))
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })

  const terminal = await $.ui.mount(BAND('terminal'))
  expect(await terminal.find({ type: 'Raster' })).toBeDefined()
  expect((await terminal.find({ type: 'Text', text: /Winter · dusk/ }))?.text).toContain('Winter · dusk')
  await terminal.unmount()

  const desktop = await $.ui.mount(BAND('desktop'))
  expect(await desktop.find({ type: 'Raster' })).toBeUndefined()
  await desktop.unmount()

  await $.command.run({ command: 'seasonband', args: 'off', origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 80 } })
  const hidden = await $.ui.mount(BAND('terminal'))
  expect(await hidden.find({ type: 'Raster' })).toBeUndefined()
  await hidden.unmount()
  await $.command.run({ command: 'seasonband', args: 'on', origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 80 } })
})

test('the hour maps to a phase that darkens through the evening', () => {
  expect(phaseAt(9)).toBe('day')
  expect(phaseAt(17)).toBe('golden')
  expect(phaseAt(20)).toBe('dusk')
  expect(phaseAt(23)).toBe('night')
  expect(phaseAt(2)).toBe('night')
  expect(phaseAt(6)).toBe('dusk')
})

test('Thanksgiving is the fourth Thursday of November', () => {
  expect(thanksgivingDay(2026)).toBe(26)
  expect(thanksgivingDay(2027)).toBe(25)
  expect(thanksgivingDay(2025)).toBe(27)
})

test('Easter Sunday is computed for known years', () => {
  expect(easterSunday(2025)).toEqual({ month: 3, day: 20 })
  expect(easterSunday(2026)).toEqual({ month: 3, day: 5 })
  expect(easterSunday(2027)).toEqual({ month: 2, day: 28 })
  expect(easterSunday(2038)).toEqual({ month: 3, day: 25 })
})

test('each date falls in the right season, or none', () => {
  const at = (y: number, m: number, d: number) => seasonAt(new Date(y, m, d))
  // Easter 2026 is April 5: Palm Sunday March 29 through April 12
  expect(at(2026, 2, 28)).toBeUndefined()
  expect(at(2026, 2, 29)).toBe('easter')
  expect(at(2026, 3, 5)).toBe('easter')
  expect(at(2026, 3, 12)).toBe('easter')
  expect(at(2026, 3, 13)).toBeUndefined()
  expect(at(2026, 5, 27)).toBeUndefined()
  expect(at(2026, 5, 28)).toBe('july4')
  expect(at(2026, 6, 4)).toBe('july4')
  expect(at(2026, 6, 6)).toBeUndefined()
  expect(at(2026, 8, 1)).toBe('harvest')
  expect(at(2026, 9, 14)).toBe('harvest')
  expect(at(2026, 9, 15)).toBe('halloween')
  expect(at(2026, 9, 31)).toBe('halloween')
  expect(at(2026, 10, 1)).toBe('harvest')
  expect(at(2026, 10, 26)).toBe('harvest')
  expect(at(2026, 10, 27)).toBe('winter')
  expect(at(2026, 11, 25)).toBe('winter')
  expect(at(2027, 1, 28)).toBe('winter')
  expect(at(2027, 2, 1)).toBeUndefined()
})

test('no season palette is one Desktop refuses to paint', () => {
  for (const season of SEASONS) {
    expect(COLORS[season].problems.filter(l => l.startsWith("Desktop won't paint"))).toEqual([])
  }
})

test('every scene exists, is under the size limit, and uses only hyphenated ids', () => {
  for (const season of SEASONS) {
    for (const phase of PHASES) {
      const svg = SCENES[sceneName(season, phase)]
      expect(svg).toBeDefined()
      expect(svg!.length).toBeLessThan(131072)
      expect(svg!).not.toMatch(/<image|href=|<!\[CDATA\[/)
      const ids = [...svg!.matchAll(/ id="([^"]+)"/g)].map(m => m[1]!)
      expect(ids.filter(id => !id.includes('-'))).toEqual([])
    }
  }
})

test('every look has a valid scene name, a mode and a sound', () => {
  for (const season of SEASONS) {
    for (const phase of PHASES) {
      const look = lookFor(season, phase)
      const backdrop = look.backdrop as { scene: string }
      expect(backdrop.scene).toBe(sceneName(season, phase))
      expect(backdrop.scene).toMatch(/^[A-Za-z0-9_-]{1,64}$/)
      expect(look.overrideColorScheme).toBe(phase === 'day' || phase === 'golden' ? 'light' : 'dark')
      expect(look.style).toBeDefined()
      expect(look.sound).toBeDefined()
      expect(lookFor(season, phase, false).sound).toBeUndefined()
    }
  }
})

test('session start sets the look once, and /season and /daylight pin it', async ($, on) => {
  const scenes: string[] = []
  // A fixed local time: Dec 3 2026, 10:00, so the season is winter and it is day.
  const now = new Date(2026, 11, 3, 10, 0).getTime()

  on('theme.set', (_, e) => {
    scenes.push((e.backdrop as { scene?: string } | undefined)?.scene ?? 'none')
    return { value: { isDrawn: true, requestId: 'theme' } }
  })
  on('command.register', (_, e) => ({ value: { command: e.name } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('clock.now', () => ({ value: now }))
  on('clock.every', () => ({ value: undefined }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  expect(scenes).toEqual(['winter-day'])

  const run = (command: string, args: string) =>
    $.command.run({ command, args, origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 80 } })

  await run('daylight', 'night')
  expect(scenes.at(-1)).toBe('winter-night')
  await run('season', 'easter')
  expect(scenes.at(-1)).toBe('easter-night')
  await run('season', 'fourth')
  expect(scenes.at(-1)).toBe('july4-night')
  await run('season', 'pumpkin')
  expect(scenes.at(-1)).toBe('halloween-night')
  await run('season', 'auto')
  await run('daylight', 'auto')
  expect(scenes.at(-1)).toBe('winter-day')
})

test('the backdrop draws an Svg for every scene, and leaves other scenes alone', async $ => {
  for (const surface of ['desktop', 'mobile'] as const) {
    for (const season of SEASONS) {
      for (const phase of PHASES) {
        const ui = await $.ui.mount({
          plugin: 'seasonal-theme',
          component: 'Backdrop',
          requestId: 'backdrop',
          props: { scene: sceneName(season, phase), plugin: 'seasonal-theme', glass: { blur: 2, opacity: 0.25 } },
          surface,
        })
        expect(await ui.find({ type: 'Svg' })).toBeDefined()
        await ui.unmount()
      }
    }
  }
})
