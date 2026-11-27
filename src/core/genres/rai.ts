import type { GenreProfile } from './types'

const rai = {
  name: "Raï",
  bpmRange: [95,110],
  tempoCurve: 0.9,
  feel: {
    kind: "compound",
    swing: 0.3333333333333333,
    pulses: 12,
  },
  modes: ["phrygianDominant"],
  progressions: [[0,1,0,4],[0,3,1,0],[0,4,1,0]],
  voicing: "triad",
  registers: {
    bass: [35,48],
    chords: [48,69],
    lead: [60,75],
  },
  instruments: {
    bass: { synth: "triangle", db: -15, lowpass: 700, envelope: [0.015,0.22,0.72,0.18] },
    chords: { synth: "triangle", db: -23, lowpass: 2500, envelope: [0.14,0.45,0.63,0.55] },
    lead: [{"synth":"fatsawtooth","db":-18,"lowpass":3900,"envelope":[0.035,0.18,0.5,0.13],"spread":13,"oscillators":3,"bend":50},{"synth":"square","db":-20,"lowpass":3350,"envelope":[0.028,0.15,0.43,0.13],"bend":50}],
  },
  bassPattern: "broken",
  harmonyPattern: "sustain",
  leadDensity: 0.91,
  leadGate: 0.86,
  drums: {
    kick: [0,5,8],
    snare: [2,6,10],
    hat: [1,4,7,11],
    timbre: "darbouka",
    lowpass: 5100,
    db: -19,
  },
  mix: {
    low: 0,
    high: -1,
    reverb: 0.23,
    decay: 2.7,
  },
  peak: 0.62,
} satisfies GenreProfile

export default rai

