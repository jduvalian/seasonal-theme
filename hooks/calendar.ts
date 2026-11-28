// Which season and which time of day it is, from the local clock.
//
//   easter     Palm Sunday through the Sunday after Easter (Western date, computed each year)
//   july4      June 28 through July 5
//   halloween  October 15 through October 31
//   harvest    September 1 through October 14, and November 1 through Thanksgiving
//   winter     the day after Thanksgiving through the end of February
//   (none)     any other day: the mod leaves the app's own look alone unless a season is pinned

export const SEASONS = ['harvest', 'winter', 'easter', 'july4', 'halloween'] as const
export type Season = (typeof SEASONS)[number]

export const PHASES = ['day', 'golden', 'dusk', 'night'] as const
export type Phase = (typeof PHASES)[number]

export const SEASON_LABEL: Record<Season, string> = {
  harvest: 'Harvest',
  winter: 'Winter',
  easter: 'Easter',
  july4: 'Independence Day',
  halloween: 'Halloween',
}
export const PHASE_LABEL: Record<Phase, string> = { day: 'day', golden: 'golden hour', dusk: 'dusk', night: 'night' }

/** Words /season accepts for each season. */
export const SEASON_WORDS: Record<Season, readonly string[]> = {
  harvest: ['harvest', 'thanksgiving', 'fall', 'autumn'],
  winter: ['winter', 'christmas', 'xmas', 'advent'],
  easter: ['easter', 'resurrection'],
  july4: ['july4', 'fourth', '4th', 'independence', 'july'],
  halloween: ['halloween', 'pumpkin', 'october'],
}

/** Local hour (0-23) → phase. Dawn (5-7) reuses the dusk look. */
export const phaseAt = (hour: number): Phase => {
  if (hour >= 7 && hour < 16) return 'day'
  if (hour >= 16 && hour < 19) return 'golden'
  if (hour >= 19 && hour < 22) return 'dusk'
  if (hour >= 5 && hour < 7) return 'dusk'
  return 'night'
}

/** Day of November that US Thanksgiving falls on (fourth Thursday). */
export const thanksgivingDay = (year: number): number => {
  const firstWeekday = new Date(year, 10, 1).getDay()
  const firstThursday = 1 + ((4 - firstWeekday + 7) % 7)
  return firstThursday + 21
}

/** Western (Gregorian) Easter Sunday for a year: the anonymous Gregorian algorithm. Month is 0-based. */
export const easterSunday = (year: number): { month: number; day: number } => {
  const a = year % 19
  const b = Math.floor(year / 100)
  const c = year % 100
  const d = Math.floor(b / 4)
  const e = b % 4
  const f = Math.floor((b + 8) / 25)
  const g = Math.floor((b - f + 1) / 3)
  const h = (19 * a + b - d - g + 15) % 30
  const i = Math.floor(c / 4)
  const k = c % 4
  const l = (32 + 2 * e + 2 * i - h - k) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const n = h + l - 7 * m + 114
  return { month: Math.floor(n / 31) - 1, day: (n % 31) + 1 }
}

const DAY_MS = 24 * 60 * 60 * 1000
const dayIndex = (y: number, m: number, d: number) => Math.round(Date.UTC(y, m, d) / DAY_MS)

/** Local date → season, or undefined on a day that belongs to none. */
export const seasonAt = (date: Date): Season | undefined => {
  const y = date.getFullYear()
  const month = date.getMonth()
  const day = date.getDate()
  const today = dayIndex(y, month, day)

  const easter = easterSunday(y)
  const easterIndex = dayIndex(y, easter.month, easter.day)
  if (today >= easterIndex - 7 && today <= easterIndex + 7) return 'easter'

  if ((month === 5 && day >= 28) || (month === 6 && day <= 5)) return 'july4'
  if (month === 9 && day >= 15) return 'halloween'
  if (month === 11 || month <= 1) return 'winter'
  if (month === 10) return day > thanksgivingDay(y) ? 'winter' : 'harvest'
  if (month === 8 || month === 9) return 'harvest'
  return undefined
}
