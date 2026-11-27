import { activityLevels } from './normalize'
import { genres, type Arrangement, type Feel, type GenreProfile, type SectionKind } from './genres'
import { sectionSettings, planSections } from './sections'
import { chordRoot, hashUsername, leadPitch, modeNames, pitchClass, pitchesIn, pulseStep, seededRandom, stepSeconds, voiceChord, type Scale } from './theory'

export { arrangements, genres } from './genres'
export type { Arrangement, GenreProfile } from './genres'
export { stepSeconds } from './theory'

export interface ContributionDay { date: string; count: number }
export interface Options { root?: number; scale?: Scale; percussion?: boolean; arrangement?: Arrangement }
export type Articulation = 'muted' | 'ringing' | 'clean'
export type Voice = 'pad' | 'bass' | 'melody' | 'kick' | 'hat' | 'snare' | 'arp' | 'sub' | 'timpani' | 'texture'
export interface NoteEvent {
  step: number
  midi: number
  durationSteps: number
  velocity: number
  voice: Voice
  harmony?: number[]
  articulation?: Articulation
  bend?: number
  open?: boolean
  jitterSeconds: number
}
export interface Automation {
  step: number
  section: SectionKind
  cutoff: number
  wet: number
}

export const calendarWeeks = 53
export const calendarSteps = calendarWeeks * 7
const dayMs = 86_400_000

export function calendarCounts(days: readonly ContributionDay[]): number[] {
  const counts = Array<number>(calendarSteps).fill(0)
  if (!days.length) return counts
  const first = new Date(days.reduce((earliest, day) => day.date < earliest ? day.date : earliest, days[0].date))
  const sunday = first.getTime() - first.getUTCDay() * dayMs
  for (const day of days) {
    const index = (Date.parse(day.date) - sunday) / dayMs
    if (Number.isInteger(index) && index >= 0 && index < calendarSteps) counts[index] = day.count
  }
  return counts
}

export function playbackWeeks(counts: readonly number[]): number[] {
  const weeks: number[] = []
  let inGap = false
  for (let week = 0; week < calendarWeeks; week++) {
    const active = counts.slice(week * 7, week * 7 + 7).some(count => count > 0)
    if (active || !inGap) weeks.push(week)
    inGap = !active
  }
  return weeks
}

export function songMetadata(username: string, days: readonly ContributionDay[], options: Options = {}) {
  const arrangement = options.arrangement ?? 'lofi'
  const profile: GenreProfile = genres[arrangement]
  const seed = hashUsername(username)
  const pick = seededRandom(seed ^ 0x045d9f3b)
  const scale = options.scale ?? profile.modes[Math.floor(pick() * profile.modes.length)]
  const roots = profile.rootClasses ?? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
  const root = options.root ?? 60 + roots[seed % roots.length]
  const activity = days.filter(day => day.count > 0).length / Math.max(1, days.length)
  const [min, max] = profile.bpmRange
  const bpm = Math.round(min + (max - min) * Math.pow(activity, profile.tempoCurve))
  const key = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'][pitchClass(root)] + ' ' + modeNames[scale]
  return { root, scale, key, bpm, title: username + ' in ' + key + ', ' + bpm + ' bpm' }
}

function bassHits(pattern: GenreProfile['bassPattern'], intensity: number, variant: number) {
  if (pattern === 'octaves') return Array.from({ length: 16 }, (_, index) => index / 2)
  if (pattern === 'eighth') return intensity < 0.36 ? [0, 2, 4, 6] : [0, 1, 2, 3, 4, 5, 6, 7]
  if (pattern === 'quarter') return intensity < 0.4 ? [0, 4] : [0, 2, 4, 6]
  if (pattern === '808') return intensity > 0.6 ? [0, 3, 5.5, 7] : [0, 4]
  if (pattern === 'broken') return intensity > 0.5 ? [0, variant ? 2.5 : 3, 4, 6.5] : [0, 4]
  return [0]
}

export function buildSong(username: string, days: readonly ContributionDay[], options: Options = {}) {
  const arrangement = options.arrangement ?? 'lofi'
  const profile: GenreProfile = genres[arrangement]
  const requested = options.scale
  const allowed = requested && (profile.modes.includes(requested) || profile.optionalModes?.includes(requested))
  const meta = songMetadata(username, days, { ...options, scale: allowed ? requested : undefined })
  const counts = calendarCounts(days)
  const levels = activityLevels(counts)
  const weeks = playbackWeeks(counts)
  const presence = Array.from({ length: calendarWeeks }, (_, week) => {
    const start = week * 7
    return counts.slice(start, start + 7).reduce((sum, count, day) =>
      sum + (count > 0 ? 0.65 + 0.35 * levels[start + day] : 0), 0) / 7
  })
  const sections = planSections(presence, weeks, profile)
  const seed = hashUsername(username)
  const pick = seededRandom(seed ^ hashUsername(arrangement))
  const baseProgression = Math.floor(pick() * profile.progressions.length)
  const rhythmVariant = Math.floor(pick() * 2)
  const leadVariant = Math.floor(pick() * profile.instruments.lead.length)
  const notes: NoteEvent[] = []
  const automation: Automation[] = []
  let previous: number | undefined
  let progression = profile.progressions[baseProgression]
  const add = (voice: Voice, step: number, midi: number, durationSteps: number, velocity: number, extra: Partial<Pick<NoteEvent, 'harmony' | 'open' | 'articulation' | 'bend'>> = {}) => {
    notes.push({ voice, step, midi, durationSteps, velocity: Math.min(0.9, velocity * (0.95 + pick() * 0.1)), jitterSeconds: (pick() - 0.5) * 0.012, ...extra })
  }

  for (const [bar, week] of weeks.entries()) {
    const start = bar * 8
    const section = sections[bar]
    const settings = sectionSettings[section]
    const activity = presence[week]
    const intensity = (activity * 0.7 + settings.density * 0.3)
    const sectionChanged = bar > 0 && section !== sections[bar - 1]
    if (bar % 4 === 0 || sectionChanged) {
      const accent = section === 'main' ? 1 : section === 'breakdown' ? 2 : 0
      const rising = (presence[weeks[bar + 2]] ?? activity) - activity > 0.22 ? 1 : 0
      progression = profile.progressions[(baseProgression + accent + rising + Math.floor(bar / 4)) % profile.progressions.length]
    }

    const transpose = section === 'outro' ? profile.finaleTranspose ?? 0 : 0
    const root = meta.root + transpose
    const degree = progression[bar % progression.length]
    const harmonicRoot = chordRoot(root, meta.scale, degree)
    const chord = voiceChord(root, meta.scale, degree, profile.registers.chords, profile.voicing)
    const bass = profile.registers.bass[0] + pitchClass(harmonicRoot - profile.registers.bass[0])
    automation.push({
      step: start, section, cutoff: Math.min(1, settings.cutoff + activity * 0.17),
      wet: Math.max(0, Math.min(0.68, profile.mix.reverb + settings.wet)),
    })

    const metal = arrangement === 'metal'
    const cleanBreak = metal && (section === 'intro' || section === 'breakdown')
    const riff = rhythmVariant ? [0, 0.5, 1.5, 3, 4, 4.5, 6, 7.5] : [0, 1, 1.5, 3.5, 4, 5, 5.5, 7]
    if (profile.harmonyPattern === 'chugs') {
      const beats = cleanBreak ? [1, 3, 5, 7] : riff
      for (const [index, beat] of beats.entries()) {
        const open = !cleanBreak && index % 4 === 0
        add('pad', start + beat, chord[0], open ? 0.72 : 0.25, (open ? 0.51 : 0.33) + 0.14 * intensity, {
          harmony: chord.slice(1), articulation: cleanBreak ? 'clean' : open ? 'ringing' : 'muted',
        })
      }
    } else if (profile.harmonyPattern === 'strum' && profile.guitarRhythms) {
      const rhythm = profile.guitarRhythms[rhythmVariant]
      const beats = section === 'breakdown' ? [0, 4] : rhythm
      for (const [index, beat] of beats.entries()) {
        const next = beats[index + 1] ?? 8
        const accent = index === 0 || beat === 4
        add('pad', start + beat, chord[0], Math.min(next - beat, accent ? 1.35 : 0.62),
          (accent ? 0.54 : 0.36) + 0.16 * intensity, { harmony: chord.slice(1) })
      }
    } else if (profile.harmonyPattern !== 'sparse' || sectionChanged || bar % 2 === 0) {
      add('pad', start, chord[0], profile.harmonyPattern === 'sparse' ? 5.6 : 7.75, 0.27 + 0.13 * intensity, { harmony: chord.slice(1) })
    }

    const hits = bassHits(profile.bassPattern, intensity, rhythmVariant)
    for (const [index, beat] of hits.entries()) {
      const next = hits[index + 1] ?? 8
      const duration = (next - beat) * (profile.bassPattern === '808' ? 0.99 : hits.length === 1 ? 0.97 : 0.82)
      const octave = profile.bassPattern === 'octaves' && index % 2 === 1 && bass + 12 <= profile.registers.bass[1] ? 12 : 0
      add('bass', start + beat, bass + octave, duration, 0.38 + 0.22 * intensity, { bend: profile.bassPattern === '808' && index > 0 ? -24 : undefined })
      if (profile.instruments.sub) add('sub', start + beat, bass, duration, 0.38 + 0.18 * intensity)
    }

    if (options.percussion !== false) {
      const drums = profile.drums
      const kickPulses = metal
        ? cleanBreak ? [0, 8] : [...riff.map(beat => beat * 2), ...(intensity >= 0.66 ? drums.busyKick ?? [] : [])]
        : intensity >= 0.6 ? [...drums.kick, ...(drums.busyKick ?? [])] : drums.kick
      for (const pulse of new Set(kickPulses)) {
        if (section === 'breakdown' && pulse !== 0 && pulse % 4 !== 0) continue
        add('kick', start + pulseStep(pulse, profile.feel), drums.timbre === 'darbouka' ? pulse % 4 ? 50 : 42 : 34,
          0.24, 0.32 + 0.22 * intensity)
      }
      for (const pulse of cleanBreak ? [8] : drums.snare) {
        if (section !== 'intro' || pulse < profile.feel.pulses / 2) {
          add('snare', start + pulseStep(pulse, profile.feel), 0, 0.17, 0.4 + 0.19 * intensity)
        }
      }
      const rolls = drums.rolls && intensity >= 0.61
      if (section !== 'breakdown') {
        for (const [index, pulse] of drums.hat.entries()) {
          if (rolls && pulseStep(pulse, profile.feel) === 7) continue
          if (index % 2 !== rhythmVariant && intensity < 0.33 && !drums.openHat) continue
          add('hat', start + pulseStep(pulse, profile.feel), 0, drums.openHat ? 0.53 : 0.17, 0.24 + 0.2 * intensity, { open: drums.openHat })
        }
      }
      if (rolls) {
        for (const beat of [7, 7.25, 7.5, 7.75]) add('hat', start + beat, 0, 0.065, 0.26 + (beat - 7) * 0.5)
      }
      if (sectionChanged) {
        if (drums.timbre === 'orchestral') add('timpani', start, bass, 1.4, 0.55)
        else if (drums.snare.length && (section === 'main' || section === 'outro')) {
          for (const beat of [7.25, 7.5, 7.75]) add('snare', start - 8 + beat, 0, 0.085, 0.32 + (beat - 7) * 0.32)
        }
      }
    }
    if (profile.texture && pick() < 0.7) add('texture', start + 1.25 + pick() * 5, 0, 0.045, 0.18)

    const bounds = profile.registers.lead
    const candidates = pitchesIn(bounds, root, meta.scale)
    const instrument = profile.instruments.lead[leadVariant]
    const dayStart = week * 7
    const lastActiveDay = counts.slice(dayStart, dayStart + 7).map(count => count > 0).lastIndexOf(true)
    let played = false
    for (let day = 0; day < 7; day++) {
      const index = dayStart + day
      if (counts[index] <= 0) continue
      const level = levels[index]
      const accent = level > 0.83
      if (played && !accent && pick() > profile.leadDensity * (0.72 + 0.28 * intensity)) continue
      const middle = (bounds[0] + bounds[1]) / 2
      const chaabi = arrangement === 'chaabi'
      const phraseEnd = (chaabi || metal) && day === lastActiveDay && bar % 2 === 1
      const answer = chaabi ? (bar % 2 ? 3 - day : day - 2) : (bar % 2 ? -1 : 1) * (arrangement === 'rai' ? 2 : 1)
      const rank = chaabi && phraseEnd ? 0.22 : bar % 2 ? 1 - level : level
      const midi = leadPitch(candidates, chord, rank, middle + answer, day % 2 === 0 || day === 6 || phraseEnd, previous)
      if (midi === undefined) continue
      const muted = metal && section !== 'main' && !accent
      const gate = muted ? 0.29 : profile.leadGate * (0.66 + 0.34 * level) + (phraseEnd ? 0.23 : 0)
      const bend = instrument.bend && day % 2 === rhythmVariant ? -instrument.bend : undefined
      add('melody', start + day, midi, gate, 0.49 + level * 0.29 + (accent ? 0.05 : 0), {
        articulation: arrangement === 'metal' ? muted ? 'muted' : 'ringing' : undefined,
        bend,
      })
      previous = midi
      played = true
    }

    if (profile.registers.arp && profile.instruments.arp && (section === 'main' || section === 'build')) {
      const tones = pitchesIn(profile.registers.arp, root, meta.scale).filter(pitch =>
        chord.some(note => pitchClass(note) === pitchClass(pitch)))
      if (arrangement === 'chaabi') {
        const response = bar % 2 ? [3.5, 6.5, 7] : [2.5, 5.5]
        for (const [index, beat] of response.entries()) {
          if (tones.length) add('arp', start + beat, tones[(index + rhythmVariant) % tones.length], 0.31, 0.44)
        }
        continue
      }
      const notesPerBar = arrangement === 'ambient' ? 2 : intensity > 0.58 || arrangement === 'eurobeat' ? 16 : 8
      for (let index = 0; index < notesPerBar && tones.length; index++) {
        const beat = index * 8 / notesPerBar
        add('arp', start + beat, tones[(index + rhythmVariant) % tones.length], Math.min(2, 5 / notesPerBar), 0.24 + 0.2 * intensity)
      }
    }
  }

  const melody = notes.filter(note => note.voice === 'melody')
  const average = melody.reduce((sum, note) => sum + note.midi, 0) / Math.max(1, melody.length)
  if (average > profile.registers.lead[1]) {
    for (const note of melody) note.midi -= 12
  }
  const feel: Feel = profile.feel
  notes.sort((a, b) => (stepSeconds(a.step, meta.bpm, feel) + a.jitterSeconds) - (stepSeconds(b.step, meta.bpm, feel) + b.jitterSeconds))
  return { ...meta, arrangement, weeks, steps: weeks.length * 8, notes, feel, automation, leadVariant, rhythmVariant, progressionVariant: baseProgression }
}

export function mapContributionsToNotes(days: ContributionDay[], options: Options & { username?: string } = {}): NoteEvent[] {
  return buildSong(options.username ?? '', days, options).notes
}
