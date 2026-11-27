import * as Tone from 'tone'
import { arrangements, buildSong, calendarSteps, genres, stepSeconds, type Arrangement, type ContributionDay, type GenreProfile } from '@/core'
import { createEngine } from './engine'

const patterns = {
  sparse: (step: number) => step % 20 === 0 ? 1 + step % 3 : 0,
  dense: (step: number) => 20 + (83 * step) % 281,
  bursty: (step: number) => step % 55 < 6 ? 500 * (step % 6 + 1) : 0,
}

export async function debugAudio(arrangement?: Arrangement, full = false) {
  const results = []
  for (const genre of arrangement ? [arrangement] : Object.keys(arrangements) as Arrangement[]) {
    const profile: GenreProfile = genres[genre]
    for (const [name, countAt] of Object.entries(patterns)) {
      const days: ContributionDay[] = Array.from({ length: calendarSteps }, (_, step) => ({
        date: new Date(Date.UTC(2026, 0, 4 + step)).toISOString().slice(0, 10),
        count: countAt(step),
      }))
      const song = buildSong('debug-' + name, days, { arrangement: genre })
      const peakBar = song.automation.reduce((best, bar) => bar.cutoff > best.cutoff ? bar : best)
      const start = full ? 0 : Math.max(0, peakBar.step - 8)
      const end = full ? song.steps : Math.min(song.steps, start + 24)
      const timeOf = (step: number) => stepSeconds(step, song.bpm, song.feel) - stepSeconds(start, song.bpm, song.feel)
      const live = Tone.getContext()
      const offline = new Tone.OfflineContext(2, timeOf(end) + (full ? profile.mix.decay : 0.9) + 0.04, 16000)
      let engine: ReturnType<typeof createEngine>
      try {
        Tone.setContext(offline)
        engine = createEngine(song.bpm, genre, song.leadVariant)
      } finally {
        Tone.setContext(live)
      }
      let peak = 0
      let finite = true
      try {
        await engine.ready
        for (const event of song.automation) {
          if (event.step >= start && event.step < end) engine.automate(event, 0.01 + timeOf(event.step))
        }
        for (const note of song.notes) {
          if (note.step >= start && note.step < end) engine.trigger(note, 0.025 + timeOf(note.step))
        }
        const buffer = await offline.render(false)
        for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
          for (const sample of buffer.getChannelData(channel)) {
            if (!Number.isFinite(sample)) finite = false
            peak = Math.max(peak, Math.abs(sample))
          }
        }
      } finally {
        engine.dispose()
      }

      const pitches = song.notes.filter(note => note.voice === 'melody').flatMap(note => [note.midi, ...(note.harmony ?? [])])
      const averagePitch = pitches.length ? pitches.reduce((sum, midi) => sum + midi, 0) / pitches.length : null
      const highestPitch = pitches.length ? Math.max(...pitches) : null
      const pitchAboveCeiling = highestPitch !== null && highestPitch > profile.registers.lead[1]
      const peakDbFS = 20 * Math.log10(peak)
      const clipping = !finite || peak > Tone.dbToGain(-3)
      const report = {
        genre, name, bpm: song.bpm, averagePitch, highestPitch, pitchCeiling: profile.registers.lead[1],
        peakDbFS, clipping, pitchAboveCeiling, passes: peak > 0 && !clipping && !pitchAboveCeiling,
      }
      console.info('Commit Melody audio check', report)
      results.push(report)
    }
  }
  return results
}
