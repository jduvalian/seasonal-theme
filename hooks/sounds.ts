// Theme sound: numbers, never a recording. The desktop app makes it from these layers of tones and noise once you
// turn theme sound on with the speaker in the session's title bar. Quiet and sparse on purpose: it sits under hours
// of work. Modelled on the sounds in Anthropic's theme-examples plugin (Apache-2.0).
import type { ThemeSetArgs } from 'claude-code'

import type { Season } from './calendar'

/** `ThemeSound` where this Claude Code has it; read off ThemeSetArgs so an older build's types still check. */
export type Sound = ThemeSetArgs extends { sound?: infer Known } ? NonNullable<Known> : object

/** Harvest: a fire in the hearth. A low rumble, crackle, and a pop now and then. */
const HEARTH: Sound = {
  ambience: {
    reverb: 0.15,
    layers: [
      // The fire's body: a low rumble that breathes slowly.
      { wave: 'brown', drone: true, gain: 0.35, filter: { type: 'lowpass', hz: 320 }, tremolo: { hz: 0.1, depth: 0.3 } },
      // Embers ticking.
      { wave: 'crackle', drone: true, gain: 0.07, filter: { type: 'bandpass', hz: 2200 } },
      // A log pops every seven seconds or so.
      { wave: 'pink', scatter: 0.14, attack: 0.004, release: 0.08, gain: 0.28, filter: { type: 'bandpass', hz: 1800, to: 900 } },
    ],
  },
  cues: {
    // A message goes out: a page turned.
    send: { layers: [{ wave: 'pink', attack: 0.01, release: 0.15, gain: 0.35, filter: { type: 'bandpass', hz: 3200, to: 1500 } }] },
    // A tool call: a single ember.
    tool: { layers: [{ wave: 'crackle', attack: 0.002, release: 0.03, gain: 0.1, filter: { type: 'highpass', hz: 3500 } }] },
    // The turn is over: one warm, low ring.
    done: {
      reverb: 0.4,
      layers: [{ wave: 'sine', notes: ['D4', 'A4'], attack: 0.06, release: 1.2, gain: 0.16, filter: { type: 'lowpass', hz: 1100 } }],
    },
    // Claude waits on you: two knocks on a wooden table.
    ask: {
      layers: [
        { wave: 'triangle', notes: [520, 0, 620], step: 0.11, glide: -12, attack: 0.002, release: 0.05, gain: 0.45 },
        { wave: 'brown', attack: 0.002, release: 0.06, gain: 0.2, filter: { type: 'lowpass', hz: 600 } },
      ],
    },
    // The turn ended in an error: a log settles and sinks.
    error: {
      reverb: 0.2,
      layers: [
        { wave: 'sine', notes: ['A3'], glide: -7, attack: 0.006, release: 0.4, gain: 0.32 },
        { wave: 'brown', attack: 0.004, release: 0.25, gain: 0.22, filter: { type: 'lowpass', hz: 480 } },
      ],
    },
  },
}

/** Winter: wind over snow, a distant fire, and very rarely a faint bell far off. */
const WIND: Sound = {
  ambience: {
    reverb: 0.35,
    layers: [
      // The wind: a soft wash whose filter rises and falls over 16 seconds, gusting slowly.
      { wave: 'pink', drone: true, gain: 0.38, filter: { type: 'bandpass', hz: 480, to: 1100 }, tremolo: { hz: 0.07, depth: 0.45 } },
      // Snow hissing past, higher and thinner.
      { wave: 'white', drone: true, gain: 0.07, filter: { type: 'bandpass', hz: 3000, to: 4200 }, tremolo: { hz: 0.11, depth: 0.5 } },
      // The cabin's fire, very faint.
      { wave: 'crackle', drone: true, gain: 0.025, filter: { type: 'lowpass', hz: 1800 } },
      // A faint bell far off, about once every half minute.
      { wave: 'bell', notes: ['E6', 'G#6', 'B6', 'C#7'], scatter: 0.03, attack: 0.003, release: 1.6, gain: 0.05 },
    ],
  },
  cues: {
    // A message goes out: a footstep in fresh snow.
    send: {
      layers: [
        { wave: 'white', attack: 0.004, release: 0.12, gain: 0.45, filter: { type: 'bandpass', hz: 1800, to: 900 } },
        { wave: 'crackle', attack: 0.004, release: 0.1, gain: 0.18, filter: { type: 'bandpass', hz: 2400 } },
      ],
    },
    // A tool call: a single snowflake's tick.
    tool: { layers: [{ wave: 'crackle', attack: 0.002, release: 0.025, gain: 0.09, filter: { type: 'highpass', hz: 4200 } }] },
    // The turn is over: a soft low ring with a faint bell above it.
    done: {
      reverb: 0.5,
      layers: [
        { wave: 'sine', notes: ['E4', 'B4'], attack: 0.05, release: 1.4, gain: 0.16, filter: { type: 'lowpass', hz: 1200 } },
        { wave: 'bell', notes: ['E6'], attack: 0.004, release: 1.2, gain: 0.05 },
      ],
    },
    // Claude waits on you: two soft taps on frosted glass.
    ask: {
      reverb: 0.15,
      layers: [
        { wave: 'triangle', notes: [880, 0, 1046], step: 0.1, glide: -12, attack: 0.002, release: 0.05, gain: 0.4 },
        { wave: 'white', attack: 0.003, release: 0.04, gain: 0.08, filter: { type: 'highpass', hz: 5000 } },
      ],
    },
    // The turn ended in an error: snow slides off a roof.
    error: {
      reverb: 0.25,
      layers: [
        { wave: 'pink', attack: 0.01, release: 0.5, gain: 0.8, filter: { type: 'bandpass', hz: 900, to: 260 } },
        { wave: 'sine', notes: ['A3'], glide: -7, attack: 0.006, release: 0.35, gain: 0.25 },
      ],
    },
  },
}

/** Easter: a garden in the morning. A soft breeze and birdsong, and a low bell at the end of a turn. */
const GARDEN: Sound = {
  ambience: {
    reverb: 0.3,
    layers: [
      { wave: 'pink', drone: true, gain: 0.18, filter: { type: 'bandpass', hz: 700, to: 1200 }, tremolo: { hz: 0.08, depth: 0.3 } },
      // a small bird, a few notes every couple of seconds
      { wave: 'sine', notes: ['E6', 'G6', 'B6', 'D7'], scatter: 0.5, glide: 6, attack: 0.004, release: 0.08, gain: 0.1 },
      // another, lower and rarer
      { wave: 'sine', notes: ['A6', 'C7'], scatter: 0.15, glide: -4, attack: 0.01, release: 0.2, gain: 0.07 },
    ],
  },
  cues: {
    send: { reverb: 0.2, layers: [{ wave: 'sine', notes: ['G6', 'B6'], step: 0.07, glide: 5, attack: 0.004, release: 0.07, gain: 0.25 }] },
    tool: { layers: [{ wave: 'sine', notes: ['D7'], glide: 4, attack: 0.003, release: 0.03, gain: 0.06 }] },
    done: {
      reverb: 0.55,
      layers: [
        { wave: 'bell', notes: ['C4', 'G4'], attack: 0.01, release: 2.2, gain: 0.09, filter: { type: 'lowpass', hz: 1600 } },
        { wave: 'sine', notes: ['C3'], attack: 0.04, release: 1.6, gain: 0.08 },
      ],
    },
    ask: { reverb: 0.2, layers: [{ wave: 'sine', notes: ['E6', 0, 'A6'], step: 0.1, glide: 6, attack: 0.004, release: 0.08, gain: 0.28 }] },
    error: { reverb: 0.25, layers: [{ wave: 'sine', notes: ['A3'], glide: -7, attack: 0.006, release: 0.4, gain: 0.3 }] },
  },
}

/** Independence Day: a summer night by the water. Crickets, warm air, and fireworks far off. */
const SUMMER_NIGHT: Sound = {
  ambience: {
    reverb: 0.2,
    layers: [
      { wave: 'triangle', notes: [4200, 4600], scatter: 3, attack: 0.002, release: 0.02, gain: 0.04 },
      { wave: 'pink', drone: true, gain: 0.12, filter: { type: 'lowpass', hz: 500 }, tremolo: { hz: 0.06, depth: 0.3 } },
      // a firework far away: a soft thump, then a crackle
      { wave: 'brown', scatter: 0.06, attack: 0.01, release: 0.9, gain: 0.32, filter: { type: 'lowpass', hz: 260 } },
      { wave: 'crackle', scatter: 0.06, attack: 0.02, release: 0.8, gain: 0.1, filter: { type: 'bandpass', hz: 3000 } },
    ],
  },
  cues: {
    send: { layers: [{ wave: 'white', attack: 0.002, release: 0.05, gain: 0.3, filter: { type: 'highpass', hz: 2500 } }] },
    tool: { layers: [{ wave: 'crackle', attack: 0.002, release: 0.025, gain: 0.08, filter: { type: 'highpass', hz: 4000 } }] },
    done: {
      reverb: 0.35,
      layers: [
        { wave: 'brown', attack: 0.005, release: 0.6, gain: 0.45, filter: { type: 'lowpass', hz: 300 } },
        { wave: 'crackle', attack: 0.05, release: 0.9, gain: 0.18, filter: { type: 'bandpass', hz: 3200, to: 1800 } },
      ],
    },
    // two small pops, as at a sparkler
    ask: { layers: [{ wave: 'triangle', notes: [1400, 0, 1700], step: 0.12, glide: -14, attack: 0.002, release: 0.04, gain: 0.3 }] },
    error: { reverb: 0.2, layers: [{ wave: 'brown', attack: 0.004, release: 0.35, gain: 0.5, filter: { type: 'lowpass', hz: 200 } }] },
  },
}

/** Halloween: an autumn evening in the pumpkin patch. Wind in dry leaves, a few crickets, a knock at the door. */
const PATCH: Sound = {
  ambience: {
    reverb: 0.25,
    layers: [
      { wave: 'pink', drone: true, gain: 0.24, filter: { type: 'bandpass', hz: 900, to: 1600 }, tremolo: { hz: 0.09, depth: 0.4 } },
      { wave: 'crackle', drone: true, gain: 0.05, filter: { type: 'bandpass', hz: 2600 } },
      { wave: 'triangle', notes: [3800, 4100], scatter: 2, attack: 0.002, release: 0.02, gain: 0.035 },
    ],
  },
  cues: {
    send: { layers: [{ wave: 'pink', attack: 0.01, release: 0.2, gain: 0.35, filter: { type: 'bandpass', hz: 3000, to: 1200 } }] },
    tool: { layers: [{ wave: 'crackle', attack: 0.002, release: 0.03, gain: 0.09, filter: { type: 'highpass', hz: 3500 } }] },
    done: { reverb: 0.3, layers: [{ wave: 'triangle', notes: [330, 0, 262], step: 0.12, glide: -6, attack: 0.002, release: 0.07, gain: 0.4 }] },
    // trick or treat: knock knock
    ask: { reverb: 0.15, layers: [{ wave: 'triangle', notes: [480, 0, 480], step: 0.14, glide: -10, attack: 0.002, release: 0.05, gain: 0.5 }] },
    error: { reverb: 0.2, layers: [{ wave: 'sine', notes: ['G3'], glide: -6, attack: 0.006, release: 0.4, gain: 0.3 }] },
  },
}

export const SOUNDS: Record<Season, Sound> = { harvest: HEARTH, winter: WIND, easter: GARDEN, july4: SUMMER_NIGHT, halloween: PATCH }
