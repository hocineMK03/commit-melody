import type { GenreProfile } from './types'

const trap = {
  name: "Trap",
  bpmRange: [130,150],
  tempoCurve: 0.85,
  feel: {
    kind: "straight",
    swing: 0,
    pulses: 16,
  },
  modes: ["minor","harmonicMinor"],
  progressions: [[0,5,6,0],[0,3,5,0],[0,2,6,5]],
  voicing: "triad",
  registers: {
    bass: [24,41],
    chords: [48,65],
    lead: [57,72],
  },
  instruments: {
    bass: { synth: "sine", db: -11, lowpass: 360, envelope: [0.009,0.19,0.74,0.2], glide: 0.095, bend: 24 },
    chords: { synth: "triangle", db: -24, lowpass: 2200, envelope: [0.35,0.45,0.63,0.6] },
    lead: [{"synth":"fm","db":-15,"lowpass":3000,"envelope":[0.008,0.28,0.19,0.25]},{"synth":"pluck","db":-17,"lowpass":2850,"envelope":[0.008,0.17,0.36,0.16]}],
  },
  bassPattern: "808",
  harmonyPattern: "sparse",
  leadDensity: 0.7,
  leadGate: 0.87,
  drums: {
    kick: [0,6,11],
    snare: [8],
    hat: [2,6,10,14],
    timbre: "kit",
    lowpass: 6600,
    db: -17,
    busyKick: [15],
    rolls: true,
  },
  mix: {
    low: 2,
    high: -1,
    reverb: 0.22,
    decay: 2.9,
  },
  peak: 0.64,
} satisfies GenreProfile

export default trap
