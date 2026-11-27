import { activityLevels } from './normalize'
import { chordForBar, hashUsername, melodyPitch, seededRandom, weekContour, type Scale } from './theory'

export interface ContributionDay { date: string; count: number }
export const arrangements = { lofi: 'Lo-fi', ambient: 'Ambient', pulse: 'Pulse' } as const
export type Arrangement = keyof typeof arrangements
export interface Options { root?: number; scale?: Scale; percussion?: boolean; arrangement?: Arrangement }

const arrangementPatterns = {
  lofi: { bassSteps: [0], bassDuration: 6.5, gate: 1, hats: [1, 3, 5], percussion: true },
  ambient: { bassSteps: [0], bassDuration: 7.75, gate: 1.12, hats: [3, 5], percussion: false },
  pulse: { bassSteps: [0, 4], bassDuration: 2.4, gate: 0.66, hats: [1, 2, 3, 5, 6], percussion: true },
}
export interface NoteEvent {
  step: number
  midi: number
  durationSteps: number
  velocity: number
  voice: 'pad' | 'bass' | 'melody' | 'kick' | 'hat'
  harmony?: number[]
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
  const voices = ['pad', 'bass', 'kick', 'hat', 'melody']
  const notes: NoteEvent[] = []
  let previous: number | undefined

  function add(voice: NoteEvent['voice'], step: number, midi: number, durationSteps: number, velocity: number, harmony?: number[]) {
    const random = seededRandom(seed ^ Math.imul(step * voices.length + voices.indexOf(voice) + 1, 0x9e3779b1))
    const jitterSeconds = (random() - 0.5) * 0.02
    const humanVelocity = velocity * (0.95 + random() * 0.10)
    notes.push({
      voice, step, midi, durationSteps, harmony, jitterSeconds,
      velocity: voice === 'melody' ? Math.max(0.3, Math.min(0.9, humanVelocity)) : humanVelocity,
    })
  }

  const weeks = playbackWeeks(counts)
  for (const [bar, week] of weeks.entries()) {
    const start = bar * 8
    const chord = chordForBar(meta.root, meta.scale, bar)
    const bass = 36 + chord[0] % 12
    const pad = chord.map(note => 48 + note % 12).sort((a, b) => a - b)
    const weekStart = week * 7
    const dayLevels = levels.slice(weekStart, weekStart + 7)
    const dayCounts = counts.slice(weekStart, weekStart + 7)
    const contour = weekContour(dayLevels, bar, phrasing())
    const finalDay = dayCounts.map(count => count > 0).lastIndexOf(true)
    const weekly = weeklyLevels[week]
    const activeDays = dayCounts.filter(count => count > 0).length
    const double = activeDays >= 6
    const openVoicing = weekly >= 0.7
    const upperVoice = pad[2] + (openVoicing ? 12 : 0)
    add('pad', start, pad[0], 8, 0.27 + 0.10 * weekly, [pad[1], upperVoice])
    for (const beat of pattern.bassSteps) {
      add('bass', start + beat, bass, pattern.bassDuration, (0.27 + 0.34 * weekly) * (beat === 0 ? 1 : 0.8))
    }
    if (withPercussion) add('kick', start, 36, 0.3, 0.24)

    for (let day = 0; day < 7; day++) {
      const step = start + day
      const hatChance = percussion()
      if (withPercussion && pattern.hats.includes(day) && hatChance < weekly) add('hat', step, 0, 0.12, 0.12)
      const variation = phrasing()
      if (dayCounts[day] <= 0) continue
      const level = dayLevels[day]
      const cadence = bar % 4 === 3 && day === finalDay
      const accent = level >= 0.8 && level - (dayLevels[day - 1] ?? 0) >= 0.25
      const chordWeight = cadence ? 7 : (day % 2 === 0 ? 3 : 1) + variation
      const pitchShape = contour[day] + (bar % 8 >= 4 ? 2 : -1) + (cadence ? -3 : 0)
      const midi = melodyPitch(meta.root, meta.scale, chord, level, chordWeight, previous, pitchShape)
      const sustain = dayCounts[day + 1] ? 0 : cadence ? 0.64 : 0.30
      const duration = Math.min(day === 6 ? 1.6 : 1.3, (0.28 + 0.5 * level + sustain) * pattern.gate)
      const velocity = 0.3 + 0.48 * level + (double ? 0.06 : 0) + (accent ? 0.06 : 0)
      add('melody', step, midi, duration, velocity, double ? [midi + 12] : undefined)
      previous = midi
    }
  }
  return { ...meta, arrangement, weeks, steps: weeks.length * 8, notes }
}

export function mapContributionsToNotes(days: ContributionDay[], options: Options & { username?: string } = {}): NoteEvent[] {
  return buildSong(options.username ?? '', days, options).notes
}




