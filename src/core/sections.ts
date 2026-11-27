import type { GenreProfile, SectionKind } from './genres/types'

export const sectionSettings = {
  intro: { cutoff: 0.55, wet: 0.12, density: 0.45 },
  build: { cutoff: 0.78, wet: 0.05, density: 0.72 },
  main: { cutoff: 0.96, wet: -0.035, density: 1 },
  breakdown: { cutoff: 0.45, wet: 0.16, density: 0.38 },
  outro: { cutoff: 0.63, wet: 0.13, density: 0.55 },
} satisfies Record<SectionKind, { cutoff: number; wet: number; density: number }>

export function planSections(energy: readonly number[], weeks: readonly number[], profile: GenreProfile): SectionKind[] {
  const curve = energy.map((center, index) => {
    const left = energy[index - 1] ?? center
    const right = energy[index + 1] ?? center
    return center * 0.56 + (left + right) * 0.22
  })
  const loudest = Math.max(...curve, 0.001)
  const peak = Math.min(profile.peak, loudest * 0.82)
  const first = weeks.findIndex(week => curve[week] >= peak)
  const last = weeks.map(week => curve[week] >= peak * 0.65).lastIndexOf(true)

  return weeks.map((week, bar) => {
    if (bar === 0) return 'intro'
    if (bar === weeks.length - 1 || (last >= 0 && bar > last)) return 'outro'
    if (curve[week] >= peak) return 'main'
    if (first >= 0 && bar < first) return bar >= first - 2 ? 'build' : 'intro'
    if ((curve[weeks[bar + 1]] ?? 0) - curve[week] > loudest * 0.19) return 'build'
    return 'breakdown'
  })
}
