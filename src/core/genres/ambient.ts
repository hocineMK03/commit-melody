import type { GenreProfile } from './types'

const ambient = {
  name: "Ambient",
  bpmRange: [50,70],
  tempoCurve: 1.35,
  feel: {
    kind: "straight",
    swing: 0,
    pulses: 16,
  },
  modes: ["dorian","minor","major"],
  optionalModes: ["pentatonic"],
  progressions: [[0,3,5,0],[0,4,1,3],[5,3,0,4]],
  voicing: "triad",
  registers: {
    bass: [24,36],
    chords: [48,72],
    lead: [60,74],
    arp: [81,90],
  },
  instruments: {
    bass: { synth: "sine", db: -18, lowpass: 250, envelope: [0.015,0.22,0.72,0.18] },
    chords: { synth: "triangle", db: -16, lowpass: 2000, envelope: [1,0.45,0.63,1.4] },
    lead: [{"synth":"fm","db":-19,"lowpass":2500,"envelope":[0.03,0.3,0.2,0.6]},{"synth":"pluck","db":-21,"lowpass":2700,"envelope":[0.008,0.17,0.36,0.16]}],
    arp: { synth: "fm", db: -30, lowpass: 3000, envelope: [0.007,0.085,0.15,0.08] },
  },
  bassPattern: "drone",
  harmonyPattern: "sustain",
  leadDensity: 0.47,
  leadGate: 1.05,
  drums: {
    kick: [],
    snare: [],
    hat: [],
    timbre: "kit",
    lowpass: 3000,
    db: -28,
  },
  mix: {
    low: 0,
    high: -2,
    reverb: 0.54,
    decay: 5.5,
  },
  peak: 0.72,
} satisfies GenreProfile

export default ambient
