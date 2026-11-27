import type { GenreProfile } from './types'

const dnb = {
  name: "Drum & Bass",
  bpmRange: [170,175],
  tempoCurve: 0.66,
  feel: {
    kind: "straight",
    swing: 0,
    pulses: 16,
  },
  modes: ["minor","dorian"],
  progressions: [[0,5,6,0],[0,3,5,4],[0,6,2,5]],
  voicing: "triad",
  registers: {
    bass: [24,36],
    chords: [48,65],
    lead: [57,72],
  },
  instruments: {
    bass: { synth: "fatsawtooth", db: -19, lowpass: 750, envelope: [0.015,0.22,0.72,0.18], spread: 26, oscillators: 3 },
    sub: { synth: "sine", db: -13, lowpass: 210, envelope: [0.015,0.22,0.72,0.18] },
    chords: { synth: "sine", db: -24, lowpass: 1800, envelope: [0.38,0.45,0.63,0.8] },
    lead: [{"synth":"fm","db":-18,"lowpass":3200,"envelope":[0.008,0.17,0.36,0.16]},{"synth":"triangle","db":-18,"lowpass":2300,"envelope":[0.008,0.17,0.36,0.16]}],
  },
  bassPattern: "broken",
  harmonyPattern: "sparse",
  leadDensity: 0.68,
  leadGate: 0.73,
  drums: {
    kick: [0,7,10],
    snare: [4,12],
    hat: [2,5,8,11,14,15],
    timbre: "kit",
    lowpass: 6800,
    db: -15,
    busyKick: [9,14],
  },
  mix: {
    low: 2,
    high: -1,
    reverb: 0.21,
    decay: 2.7,
  },
  peak: 0.65,
} satisfies GenreProfile

export default dnb
