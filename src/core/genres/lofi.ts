import type { GenreProfile } from './types'

const lofi = {
  name: "Lo-fi",
  bpmRange: [80,100],
  tempoCurve: 1.2,
  feel: {
    kind: "swing",
    swing: 0.25,
    pulses: 16,
  },
  modes: ["dorian","minor"],
  optionalModes: ["major","pentatonic"],
  progressions: [[0,3,1,4],[0,5,2,3],[1,4,0,3]],
  voicing: "seventh",
  registers: {
    bass: [36,48],
    chords: [48,72],
    lead: [60,72],
  },
  instruments: {
    bass: { synth: "sine", db: -13, lowpass: 480, envelope: [0.015,0.22,0.72,0.18] },
    chords: { synth: "fm", db: -17, lowpass: 2400, envelope: [0.03,0.45,0.63,0.55] },
    lead: [{"synth":"fm","db":-13,"lowpass":2800,"envelope":[0.008,0.17,0.36,0.16]},{"synth":"fm","db":-14,"lowpass":2100,"envelope":[0.015,0.27,0.32,0.25]}],
  },
  bassPattern: "broken",
  harmonyPattern: "sustain",
  leadDensity: 0.9,
  leadGate: 0.8,
  drums: {
    kick: [0,6,11],
    snare: [4,12],
    hat: [2,7,10,14],
    timbre: "kit",
    lowpass: 3400,
    db: -20,
  },
  mix: {
    low: 1,
    high: -2,
    reverb: 0.25,
    decay: 2.5,
  },
  peak: 0.64,
  texture: "vinyl",
} satisfies GenreProfile

export default lofi
