import type { GenreProfile } from './types'

const chiptune = {
  name: "Chiptune",
  bpmRange: [120,150],
  tempoCurve: 0.85,
  feel: {
    kind: "straight",
    swing: 0,
    pulses: 16,
  },
  modes: ["major","minor","dorian"],
  optionalModes: ["pentatonic"],
  progressions: [[0,3,4,0],[0,5,3,4],[0,2,3,5]],
  voicing: "triad",
  registers: {
    bass: [36,48],
    chords: [48,67],
    lead: [60,77],
    arp: [52,74],
  },
  instruments: {
    bass: { synth: "triangle", db: -15, lowpass: 900, envelope: [0.015,0.22,0.72,0.18] },
    chords: { synth: "square", db: -28, lowpass: 2200, envelope: [0.014,0.45,0.63,0.24] },
    lead: [{"synth":"pwm","db":-19,"lowpass":4000,"envelope":[0.006,0.1,0.28,0.09]},{"synth":"square","db":-21,"lowpass":3800,"envelope":[0.007,0.09,0.3,0.1]}],
    arp: { synth: "pwm", db: -25, lowpass: 4000, envelope: [0.007,0.085,0.15,0.08] },
  },
  bassPattern: "eighth",
  harmonyPattern: "sustain",
  leadDensity: 0.92,
  leadGate: 0.54,
  drums: {
    kick: [0,8],
    snare: [4,12],
    hat: [2,6,10,14],
    timbre: "noise",
    lowpass: 5300,
    db: -20,
  },
  mix: {
    low: 0,
    high: -1,
    reverb: 0.1,
    decay: 1.45,
  },
  peak: 0.62,
} satisfies GenreProfile

export default chiptune
