export const contributionColors = ['#ebedf0', '#9be9a8', '#40c463', '#30a14e', '#216e39'] as const

export function contributionLevels(counts: readonly number[]): number[] {
  const active = counts.filter(count => count > 0).sort((a, b) => a - b)
  const ceiling = Math.log1p(active[Math.floor((active.length - 1) * 0.9)] ?? 1)
  return counts.map(count => count > 0 ? Math.min(4, Math.ceil(4 * Math.log1p(count) / ceiling)) : 0)
}
