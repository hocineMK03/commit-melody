import type { GenreProfile } from './types'

const metal = {
  name: "Metal",
  bpmRange: [130,180],
  tempoCurve: 0.7,
  feel: {
    kind: "straight",
    swing: 0,
    pulses: 16,
  },
  modes: ["minor","harmonicMinor"],
  progressions: [[0,5,2,6],[0,6,5,4],[0,2,6,5]],
  voicing: "power",
  registers: {
    bass: [28,40],
    chords: [28,52],
    lead: [64,76],
  },
  instruments: {
    bass: { synth: "triangle", db: -13, lowpass: 510, envelope: [0.015,0.22,0.72,0.18] },
    chords: { synth: "fatsawtooth", db: -21, lowpass: 3900, envelope: [0.007,0.1,0.31,0.07], distortion: 0.62 },
    lead: [{"synth":"sawtooth","db":-16,"lowpass":4000,"envelope":[0.008,0.13,0.46,0.13],"distortion":0.58},{"synth":"fatsawtooth","db":-18,"lowpass":3900,"envelope":[0.008,0.15,0.42,0.12],"distortion":0.55}],
  },
  bassPattern: "quarter",
  harmonyPattern: "chugs",
  leadDensity: 0.92,
  leadGate: 0.62,
  drums: {
    kick: [0,4,8,12],
    snare: [4,12],
    hat: [2,6,10,14],
    timbre: "kit",
    lowpass: 5300,
    db: -16,
    busyKick: [1,3,5,9,11,13,15],
  },
  mix: {
    low: 1,
    high: -1,
    reverb: 0.11,
    decay: 1.7,
  },
  peak: 0.63,
  rootClasses: [4,2,0,1],
} satisfies GenreProfile

export default metal
