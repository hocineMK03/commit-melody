import type { GenreProfile } from './types'

const synthwave = {
  name: "Synthwave",
  bpmRange: [90,110],
  tempoCurve: 1,
  feel: {
    kind: "straight",
    swing: 0,
    pulses: 16,
  },
  modes: ["minor","dorian"],
  optionalModes: ["major","pentatonic"],
  progressions: [[0,5,3,6],[0,2,5,4],[0,3,6,5]],
  voicing: "triad",
  registers: {
    bass: [36,48],
    chords: [48,71],
    lead: [57,73],
    arp: [48,72],
  },
  instruments: {
    bass: { synth: "sawtooth", db: -17, lowpass: 950, envelope: [0.015,0.22,0.72,0.18] },
    chords: { synth: "fatsawtooth", db: -22, lowpass: 3100, envelope: [0.25,0.45,0.63,0.7] },
    lead: [{"synth":"sawtooth","db":-17,"lowpass":3500,"envelope":[0.012,0.22,0.3,0.2],"chorus":true},{"synth":"triangle","db":-15,"lowpass":2900,"envelope":[0.008,0.17,0.36,0.16]}],
    arp: { synth: "triangle", db: -24, lowpass: 3200, envelope: [0.007,0.085,0.15,0.08] },
  },
  bassPattern: "eighth",
  harmonyPattern: "sustain",
  leadDensity: 0.84,
  leadGate: 0.76,
  drums: {
    kick: [0,6,8],
    snare: [4,12],
    hat: [2,6,10,14],
    timbre: "gated",
    lowpass: 5300,
    db: -18,
  },
  mix: {
    low: 1,
    high: -1,
    reverb: 0.28,
    decay: 3.1,
  },
  peak: 0.65,
} satisfies GenreProfile

export default synthwave
