import type { GenreProfile } from './types'

const chaabi = {
  name: "Chaâbi",
  bpmRange: [90,110],
  tempoCurve: 1,
  feel: {
    kind: "compound",
    swing: 1 / 3,
    pulses: 12,
  },
  modes: ["phrygianDominant"],
  progressions: [[0,0,1,0],[0,3,1,0],[0,1,4,0]],
  voicing: "triad",
  registers: {
    bass: [36,48],
    chords: [48,67],
    lead: [59,72],
    arp: [55,67],
  },
  instruments: {
    bass: { synth: "triangle", db: -13, lowpass: 660, envelope: [0.015,0.22,0.72,0.18] },
    chords: { synth: "triangle", db: -21, lowpass: 1600, envelope: [0.26,0.45,0.52,0.44] },
    arp: { synth: "pluck", db: -17, lowpass: 2750, envelope: [0.008, 0.14, 0.17, 0.15] },
    lead: [{"synth":"pluck","db":-7,"lowpass":3600,"envelope":[0.008,0.17,0.36,0.16]},{"synth":"pluck","db":-9,"lowpass":3000,"envelope":[0.01,0.2,0.25,0.13]}],
  },
  bassPattern: "broken",
  harmonyPattern: "sustain",
  leadDensity: 0.93,
  leadGate: 0.63,
  drums: {
    kick: [0, 5, 8],
    snare: [2, 6, 10],
    hat: [3, 7, 11],
    timbre: "darbouka",
    lowpass: 4900,
    db: -13,
  },
  mix: {
    low: 0,
    high: -1,
    reverb: 0.16,
    decay: 2.7,
  },
  peak: 0.62,
} satisfies GenreProfile

export default chaabi
