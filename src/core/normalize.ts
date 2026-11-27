// Ties share their midrank. A single distinct nonzero level sits in the middle.
export function activityLevels(counts: readonly number[]): number[] {
  const sorted = counts.filter(count => count > 0).sort((a, b) => a - b)
  const levels = new Map<number, number>()
  for (let first = 0; first < sorted.length;) {
    let end = first + 1
    while (end < sorted.length && sorted[end] === sorted[first]) end++
    const percentile = sorted.length === 1 ? 0.5 : (first + end - 1) / (2 * (sorted.length - 1))
    levels.set(sorted[first], Math.pow(percentile, 0.7))
    first = end
  }
  return counts.map(count => levels.get(count) ?? 0)
}
