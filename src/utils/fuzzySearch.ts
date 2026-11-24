/**
 * Fuzzy search utility for Japanese and English text
 * Computes scores based on exact substring matches, prefix matches,
 * and sequential character appearances with distance penalties.
 */

export interface FuzzyScoreResult {
  score: number
  isMatch: boolean
}

/**
 * Calculates a match score between a candidate string and a search query.
 * Returns score > 0 if matched, 0 if no match.
 */
export function scoreFuzzyMatch(target: string | undefined | null, query: string): number {
  if (!target || !query) return 0

  const targetLower = target.trim().toLowerCase()
  const queryLower = query.trim().toLowerCase()

  if (!queryLower) return 1
  if (!targetLower) return 0

  // 1. Exact match
  if (targetLower === queryLower) {
    return 1000
  }

  // 2. Exact prefix match
  if (targetLower.startsWith(queryLower)) {
    return 500 + (100 / (targetLower.length + 1))
  }

  // 3. Exact substring match
  const substringIndex = targetLower.indexOf(queryLower)
  if (substringIndex !== -1) {
    // Closer to the beginning gets a higher score
    return 200 + (50 / (substringIndex + 1))
  }

  // 4. Sequential fuzzy character match
  // Each character of the query must appear in the target in order
  let targetIdx = 0
  let queryIdx = 0
  let score = 50
  let consecutiveMatches = 0
  let lastMatchIndex = -1

  while (targetIdx < targetLower.length && queryIdx < queryLower.length) {
    if (targetLower[targetIdx] === queryLower[queryIdx]) {
      // Bonus for consecutive matches
      consecutiveMatches++
      score += 15 * consecutiveMatches

      // Penalty for gaps between matches
      if (lastMatchIndex !== -1) {
        const gap = targetIdx - lastMatchIndex - 1
        score -= Math.min(gap * 2, 20)
      }

      // Bonus if match occurs at word boundary (after space, hyphen, or punctuation)
      if (targetIdx === 0 || /[\s\-_/(\[]/.test(targetLower[targetIdx - 1])) {
        score += 25
      }

      lastMatchIndex = targetIdx
      queryIdx++
    } else {
      consecutiveMatches = 0
    }
    targetIdx++
  }

  // Did all query characters match?
  if (queryIdx === queryLower.length) {
    return Math.max(score, 10)
  }

  return 0
}

/**
 * Filters and sorts an array of items using fuzzy matching across multiple extracted fields.
 * Returns items sorted by highest relevance score descending.
 */
export function fuzzySearchList<T>(
  items: T[],
  query: string,
  extractors: ((item: T) => string | undefined | null)[]
): T[] {
  const trimmed = query.trim()
  if (!trimmed) return items

  const scoredItems: { item: T; maxScore: number }[] = []

  for (const item of items) {
    let maxScore = 0

    for (const extractor of extractors) {
      const fieldVal = extractor(item)
      if (!fieldVal) continue

      const fieldScore = scoreFuzzyMatch(fieldVal, trimmed)
      if (fieldScore > maxScore) {
        maxScore = fieldScore
      }
    }

    if (maxScore > 0) {
      scoredItems.push({ item, maxScore })
    }
  }

  // Sort descending by highest score
  scoredItems.sort((a, b) => b.maxScore - a.maxScore)

  return scoredItems.map((entry) => entry.item)
}
