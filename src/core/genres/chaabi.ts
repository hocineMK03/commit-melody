import type { GenreProfile } from './types'

const chaabi = {
  name: "Chaâbi",
  bpmRange: [90,110],
  tempoCurve: 1,
  feel: {
    kind: "shuffle",
    swing: 0.18,
    pulses: 16,
  },
  modes: ["phrygianDominant"],
  progressions: [[0,1,0,3],[0,3,1,0],[0,4,1,0]],
  voicing: "triad",
  registers: {
    bass: [36,48],
    chords: [48,67],
    lead: [60,75],
  },
  instruments: {
    bass: { synth: "triangle", db: -17, lowpass: 660, envelope: [0.015,0.22,0.72,0.18] },
    chords: { synth: "sine", db: -21, lowpass: 2200, envelope: [0.2,0.45,0.63,0.5] },
    lead: [{"synth":"pluck","db":-11,"lowpass":3600,"envelope":[0.008,0.17,0.36,0.16]},{"synth":"pluck","db":-13,"lowpass":3000,"envelope":[0.01,0.2,0.25,0.13]}],
  },
  bassPattern: "broken",
  harmonyPattern: "sustain",
  leadDensity: 0.93,
  leadGate: 0.63,
  drums: {
    kick: [0,6,10],
    snare: [3,8,14],
    hat: [4,7,12,15],
    timbre: "darbouka",
    lowpass: 4900,
    db: -19,
  },
  mix: {
    low: 0,
    high: -1,
    reverb: 0.22,
    decay: 2.7,
  },
  peak: 0.62,
} satisfies GenreProfile

export default chaabi

