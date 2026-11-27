import type { GenreProfile } from './types'

const pulse = {
  name: "Pulse",
  bpmRange: [110,128],
  tempoCurve: 0.8,
  feel: {
    kind: "straight",
    swing: 0,
    pulses: 16,
  },
  modes: ["minor","dorian","major"],
  optionalModes: ["pentatonic"],
  progressions: [[0,5,2,6],[0,3,5,4],[0,2,3,5]],
  voicing: "triad",
  registers: {
    bass: [36,48],
    chords: [48,67],
    lead: [57,72],
    arp: [48,72],
  },
  instruments: {
    bass: { synth: "triangle", db: -13, lowpass: 480, envelope: [0.015,0.22,0.72,0.18] },
    chords: { synth: "sawtooth", db: -21, lowpass: 2300, envelope: [0.18,0.45,0.63,0.4] },
    lead: [{"synth":"triangle","db":-13,"lowpass":3600,"envelope":[0.008,0.17,0.36,0.16]},{"synth":"fatsawtooth","db":-17,"lowpass":3100,"envelope":[0.008,0.17,0.36,0.16]}],
    arp: { synth: "square", db: -24, lowpass: 2800, envelope: [0.007,0.085,0.15,0.08] },
  },
  bassPattern: "eighth",
  harmonyPattern: "sustain",
  leadDensity: 0.84,
  leadGate: 0.63,
  drums: {
    kick: [0,4,8,12],
    snare: [4,12],
    hat: [2,6,10,14],
    timbre: "kit",
    lowpass: 5200,
    db: -19,
  },
  mix: {
    low: 1,
    high: 0,
    reverb: 0.19,
    decay: 2.3,
  },
  peak: 0.63,
} satisfies GenreProfile

export default pulse
