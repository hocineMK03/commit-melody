import type { GenreProfile } from './types'

const cinematic = {
  name: "Cinematic",
  bpmRange: [70,95],
  tempoCurve: 1.3,
  feel: {
    kind: "compound",
    swing: 0.3333333333333333,
    pulses: 12,
  },
  modes: ["minor","dorian","major"],
  optionalModes: ["pentatonic"],
  progressions: [[0,5,2,6],[0,3,5,4],[5,3,0,4]],
  voicing: "triad",
  registers: {
    bass: [31,43],
    chords: [45,69],
    lead: [57,74],
  },
  instruments: {
    bass: { synth: "sawtooth", db: -17, lowpass: 980, envelope: [0.22,0.35,0.69,0.4] },
    chords: { synth: "fatsawtooth", db: -20, lowpass: 3300, envelope: [0.6,0.45,0.63,1.4] },
    lead: [{"synth":"triangle","db":-17,"lowpass":3200,"envelope":[0.07,0.31,0.52,0.34]},{"synth":"fm","db":-19,"lowpass":2900,"envelope":[0.04,0.35,0.46,0.4]}],
  },
  bassPattern: "drone",
  harmonyPattern: "sustain",
  leadDensity: 0.62,
  leadGate: 1.02,
  drums: {
    kick: [],
    snare: [],
    hat: [],
    timbre: "orchestral",
    lowpass: 3500,
    db: -17,
  },
  mix: {
    low: 1,
    high: -2,
    reverb: 0.45,
    decay: 4.4,
  },
  peak: 0.67,
} satisfies GenreProfile

export default cinematic
