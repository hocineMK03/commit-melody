export type Mode = 'major' | 'minor' | 'pentatonic' | 'dorian' | 'harmonicMinor' | 'phrygianDominant' | 'phrygian' | 'mixolydian' | 'minorPentatonic'
export type Register = readonly [low: number, high: number]
export type Feel = { kind: 'straight' | 'swing' | 'shuffle' | 'compound'; swing: number; pulses: 12 | 16 }
export type SynthKind = 'sine' | 'triangle' | 'sawtooth' | 'fatsawtooth' | 'square' | 'pwm' | 'fm' | 'pluck'
export interface Instrument {
  synth: SynthKind
  db: number
  lowpass: number
  envelope: readonly [attack: number, decay: number, sustain: number, release: number]
  spread?: number
  oscillators?: number
  glide?: number
  chorus?: boolean
  distortion?: number
  bend?: number
}
export type SectionKind = 'intro' | 'build' | 'main' | 'breakdown' | 'outro'
export interface GenreProfile {
  name: string
  bpmRange: Register
  tempoCurve: number
  feel: Feel
  modes: readonly Mode[]
  optionalModes?: readonly Mode[]
  progressions: readonly (readonly number[])[]
  rootClasses?: readonly number[]
  voicing: 'triad' | 'seventh' | 'power'
  registers: { bass: Register; chords: Register; lead: Register; arp?: Register }
  instruments: { bass: Instrument; chords: Instrument; lead: readonly Instrument[]; arp?: Instrument; sub?: Instrument }
  bassPattern: 'drone' | 'quarter' | 'eighth' | 'octaves' | '808' | 'broken'
  harmonyPattern: 'sustain' | 'chugs' | 'sparse' | 'strum'
  guitarRhythms?: readonly (readonly number[])[]
  leadDensity: number
  leadGate: number
  drums: {
    kick: readonly number[]; snare: readonly number[]; hat: readonly number[]
    busyKick?: readonly number[]; openHat?: boolean; rolls?: boolean
    lowpass: number; db: number; timbre: 'kit' | 'darbouka' | 'gated' | 'noise' | 'orchestral'
  }
  mix: { low: number; high: number; reverb: number; decay: number }
  peak: number
  texture?: 'vinyl'
  finaleTranspose?: number
}
