import { activityLevels } from './normalize'
import { chooseProgression, chordForDegree, hashUsername, melodyPitch, seededRandom, weekContour, type Scale } from './theory'

export interface ContributionDay { date: string; count: number }
export const arrangements = { lofi: 'Lo-fi', ambient: 'Ambient', pulse: 'Pulse', chaabi: 'Chaâbi', metal: 'Metal' } as const
export type Arrangement = keyof typeof arrangements
export interface Options { root?: number; scale?: Scale; percussion?: boolean; arrangement?: Arrangement }

const arrangementPatterns = {
  lofi: { bassSteps: [0], bassDuration: 6.5, gate: 1, hats: [1, 3, 5], percussion: true },
  ambient: { bassSteps: [0], bassDuration: 7.75, gate: 1.12, hats: [3, 5], percussion: false },
  pulse: { bassSteps: [0, 4], bassDuration: 2.4, gate: 0.66, hats: [1, 2, 3, 5, 6], percussion: true },
  chaabi: { bassSteps: [0, 3], bassDuration: 2.4, gate: 0.6, hats: [1, 3, 4, 6, 7], percussion: true },
  metal: { bassSteps: [0, 4], bassDuration: 2.8, gate: 0.56, hats: [1, 3, 5, 7], percussion: true },
}
export type Articulation = 'muted' | 'ringing'

export interface NoteEvent {
  step: number
  midi: number
  durationSteps: number
  velocity: number
  voice: 'pad' | 'bass' | 'melody' | 'kick' | 'hat' | 'snare'
  harmony?: number[]
  articulation?: Articulation
  jitterSeconds: number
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
  const scale = options.scale ?? 'minor'
  const root = options.root ?? 60 + hashUsername(username) % 12
  const active = days.filter(day => day.count > 0).length
  const bpm = Math.min(120, 80 + Math.round(40 * active / Math.max(1, days.length)))
  const key = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'][((root % 12) + 12) % 12] + ' ' + scale
  return { root, scale, key, bpm, title: username + ' in ' + key + ', ' + bpm + ' bpm' }
}

export function buildSong(username: string, days: readonly ContributionDay[], options: Options = {}) {
  const meta = songMetadata(username, days, options)
  const arrangement = options.arrangement ?? 'lofi'
  const pattern = arrangementPatterns[arrangement]
  const withPercussion = options.percussion ?? pattern.percussion
  const counts = calendarCounts(days)
  const levels = activityLevels(counts)
  const totals = Array.from({ length: calendarWeeks }, (_, week) =>
    counts.slice(week * 7, week * 7 + 7).reduce((sum, count) => sum + count, 0))
  const weeklyLevels = activityLevels(totals)
  const seed = hashUsername(username)
  const phrasing = seededRandom(seed)
  const percussion = seededRandom(seed ^ 0x85ebca6b)
  const harmony = seededRandom(seed ^ 0x27d4eb2d)
  const style = arrangement === 'metal' || arrangement === 'chaabi' ? arrangement : 'standard'
  const voices = ['pad', 'bass', 'kick', 'hat', 'melody', 'snare']
  const notes: NoteEvent[] = []
  let previous: number | undefined

  function add(voice: NoteEvent['voice'], step: number, midi: number, durationSteps: number, velocity: number, harmony?: number[], articulation?: Articulation) {
    const random = seededRandom(seed ^ Math.imul(step * voices.length + voices.indexOf(voice) + 1, 0x9e3779b1))
    const jitterSeconds = (random() - 0.5) * 0.02
    const humanVelocity = velocity * (0.95 + random() * 0.10)
    notes.push({
      voice, step, midi, durationSteps, harmony, articulation, jitterSeconds,
      velocity: voice === 'melody' ? Math.max(0.3, Math.min(0.9, humanVelocity)) : humanVelocity,
    })
  }

  const weeks = playbackWeeks(counts)
  let progression: readonly number[] | undefined
  for (const [bar, week] of weeks.entries()) {
    const phraseStart = bar - bar % 4
    if (!progression || bar === phraseStart) {
      const phraseActivity = weeks.slice(bar, bar + 4).map(column => weeklyLevels[column])
      progression = chooseProgression(meta.scale, style, phraseActivity, harmony(), progression)
    }
    const start = bar * 8
    const weekStart = week * 7
    const dayLevels = levels.slice(weekStart, weekStart + 7)
    const dayCounts = counts.slice(weekStart, weekStart + 7)
    const contour = weekContour(dayLevels, bar, phrasing())
    const finalDay = dayCounts.map(count => count > 0).lastIndexOf(true)
    const weekly = weeklyLevels[week]
    const activeDays = dayCounts.filter(count => count > 0).length
    const double = activeDays >= 6
    const degree = progression[bar % 4]
    const chord = chordForDegree(meta.root, meta.scale, degree)
    const lateSurge = dayLevels.slice(4).some(level => level >= 0.8)
      && dayLevels.slice(4).reduce((sum, level) => sum + level, 0) -
        dayLevels.slice(0, 3).reduce((sum, level) => sum + level, 0) >= 0.75
    const nextDegree = progression[(bar + 1) % 4]
    const lift = lateSurge && nextDegree !== degree
    const secondChord = lift ? chordForDegree(meta.root, meta.scale, nextDegree) : chord

    function playChord(notes: number[], beat: number, duration: number) {
      const root = 36 + notes[0] % 12
      const pad = style === 'metal'
        ? [root, root + notes[2] - notes[0], root + 12]
        : notes.map(note => 48 + note % 12).sort((a, b) => a - b)
      if (weekly >= 0.7 && style !== 'metal') pad[2] += 12
      add('pad', start + beat, pad[0], duration, 0.27 + 0.10 * weekly, pad.slice(1))
    }

    if (style === 'metal') {
      for (const beat of activeDays >= 4 ? [0, 1, 2, 3, 4, 6, 7] : [0, 2, 4, 6]) {
        playChord(beat < 4 ? chord : secondChord, beat, beat % 2 === 0 ? 0.72 : 0.38)
      }
    } else {
      playChord(chord, 0, lift ? 4 : 8)
      if (lift) playChord(secondChord, 4, 4)
    }
    const bassSteps = lift ? [...new Set([...pattern.bassSteps, 4])] : pattern.bassSteps
    for (const beat of bassSteps) {
      const root = 36 + (beat < 4 ? chord : secondChord)[0] % 12
      const duration = lift && beat < 4 ? Math.min(pattern.bassDuration, 4 - beat) : pattern.bassDuration
      add('bass', start + beat, root, duration, (0.27 + 0.34 * weekly) * (beat === 0 ? 1 : 0.8))
    }

    if (withPercussion) {
      add('kick', start, style === 'chaabi' ? 43 : 36, 0.3, 0.24)
      if (style === 'chaabi') add('kick', start + 3, 48, 0.16, 0.18)
      if (style === 'metal') {
        add('kick', start + 4, 36, 0.24, 0.24)
        add('snare', start + 2, 0, 0.2, 0.21)
        add('snare', start + 6, 0, 0.2, 0.21)
      }
    }
    for (let day = 0; day < 8; day++) {
      const step = start + day
      const hatChance = percussion()
      if (withPercussion && pattern.hats.includes(day) && hatChance < weekly) add('hat', step, 0, 0.12, 0.12)
      const variation = phrasing()
      if (day === 7 || dayCounts[day] <= 0) continue
      const level = dayLevels[day]
      const cadence = bar % 4 === 3 && day === finalDay
      const accent = level >= 0.8 && level - (dayLevels[day - 1] ?? 0) >= 0.25
      const ringing = cadence || accent || (day % 4 === 2 && level >= 0.75)
      const articulation = style === 'metal' ? (ringing ? 'ringing' : 'muted') : undefined
      const chordWeight = cadence ? 7 : style === 'metal' ? 6 : (day % 2 === 0 ? 3 : 1) + variation
      const phraseShape = contour[day] + (bar % 8 >= 4 ? 2 : -1) + (cadence ? -3 : 0)
      const pitchShape = style === 'metal'
        ? 0.35 * phraseShape - 8 - 8 * level + (ringing ? 5 : 0)
        : phraseShape + (style === 'chaabi' ? [2, 4, 1, 5, 2, 4, 1][day] : 0)
      const midi = melodyPitch(
        meta.root, meta.scale, day < 4 ? chord : secondChord, level, chordWeight, previous, pitchShape, style === 'metal' ? 0.25 : 2,
      )
      const sustain = dayCounts[day + 1] ? 0 : cadence ? 0.64 : 0.30
      const gate = style === 'metal'
        ? ringing ? 0.65 + 0.42 * level : 0.22 + 0.23 * level
        : (0.28 + 0.5 * level + sustain) * pattern.gate * (style === 'chaabi' && ringing ? 1.35 : 1)
      const duration = Math.min(day === 6 ? 1.6 : 1.3, gate)
      const velocity = 0.3 + 0.48 * level + (double ? 0.06 : 0) + (accent ? 0.06 : 0)
      const octave = double && (style !== 'metal' || ringing) ? [midi + 12] : undefined
      add('melody', step, midi, duration, velocity, octave, articulation)
      previous = midi
    }
  }
  return { ...meta, arrangement, weeks, steps: weeks.length * 8, notes }
}

export function mapContributionsToNotes(days: ContributionDay[], options: Options & { username?: string } = {}): NoteEvent[] {
  return buildSong(options.username ?? '', days, options).notes
}
