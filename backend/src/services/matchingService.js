const STOP_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'in', 'on', 'at', 'to', 'for', 'of', 'with',
  'near', 'left', 'found', 'lost', 'item', 'my', 'was', 'is', 'inside', 'by',
  'from', 'this', 'that', 'it', 'its', 'has', 'have', 'had', 'around',
]);

function tokenize(text) {
  if (!text) return new Set();
  const tokens = String(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length >= 2 && !STOP_WORDS.has(word));
  return new Set(tokens);
}

function computeDateScore(dateA, dateB) {
  if (!dateA || !dateB) return { score: 0, daysApart: null };
  const msA = new Date(dateA).getTime();
  const msB = new Date(dateB).getTime();
  if (Number.isNaN(msA) || Number.isNaN(msB)) return { score: 0, daysApart: null };

  const daysApart = Math.round(Math.abs(msA - msB) / (1000 * 60 * 60 * 24));
  if (daysApart <= 1) return { score: 15, daysApart };
  if (daysApart <= 3) return { score: 12, daysApart };
  if (daysApart <= 7) return { score: 9, daysApart };
  if (daysApart <= 14) return { score: 5, daysApart };
  if (daysApart <= 30) return { score: 2, daysApart };
  return { score: 0, daysApart };
}

function computeLocationScore(locA, locB) {
  const a = String(locA || '').toLowerCase().trim();
  const b = String(locB || '').toLowerCase().trim();
  if (!a || !b) return { score: 0, reason: null };

  if (a === b) {
    return { score: 20, reason: 'Exact same location reported' };
  }
  if (a.includes(b) || b.includes(a)) {
    return { score: 17, reason: 'Matching campus/community location zone' };
  }

  const tokensA = tokenize(a);
  const tokensB = tokenize(b);
  const overlap = [...tokensA].filter((t) => tokensB.has(t));
  if (!overlap.length) return { score: 0, reason: null };

  const unionSize = new Set([...tokensA, ...tokensB]).size;
  const ratio = unionSize ? overlap.length / unionSize : 0;
  const score = Math.min(18, Math.round(ratio * 24));
  return {
    score,
    reason: score >= 6 ? `Shared location keywords (${overlap.slice(0, 3).join(', ')})` : null,
  };
}

/**
 * Score a target item against a list of opposite-type candidate items using deterministic signals:
 * - Category match: 30 pts
 * - Title + description keyword overlap: 35 pts
 * - Location similarity: 20 pts
 * - Date proximity: 15 pts
 */
export function findPossibleMatches(targetItem, candidateItems, minScore = 25) {
  const targetTokens = tokenize(`${targetItem.title} ${targetItem.description}`);

  const matches = [];

  for (const candidate of candidateItems) {
    if (candidate.id === targetItem.id || candidate.type === targetItem.type) {
      continue;
    }

    let totalScore = 0;
    const reasons = [];

    // 1. Category (30 pts)
    if (Number(candidate.category_id) === Number(targetItem.category_id)) {
      totalScore += 30;
      reasons.push(`Same category (${candidate.category_name || 'Matched'})`);
    }

    // 2. Title & description keywords (35 pts)
    const candidateTokens = tokenize(`${candidate.title} ${candidate.description}`);
    const sharedKeywords = [...targetTokens].filter((t) => candidateTokens.has(t));
    if (sharedKeywords.length > 0) {
      const unionSize = new Set([...targetTokens, ...candidateTokens]).size;
      const jaccard = unionSize ? sharedKeywords.length / unionSize : 0;
      const keywordBoost = Math.min(35, Math.round(jaccard * 55 + Math.min(sharedKeywords.length, 4) * 4));
      totalScore += keywordBoost;
      reasons.push(`Matching keywords: ${sharedKeywords.slice(0, 4).join(', ')}`);
    }

    // 3. Location (20 pts)
    const locResult = computeLocationScore(targetItem.location, candidate.location);
    if (locResult.score > 0) {
      totalScore += locResult.score;
      if (locResult.reason) reasons.push(locResult.reason);
    }

    // 4. Date proximity (15 pts)
    const dateResult = computeDateScore(targetItem.date_occurred, candidate.date_occurred);
    if (dateResult.score > 0) {
      totalScore += dateResult.score;
      reasons.push(
        dateResult.daysApart === 0
          ? 'Reported on the exact same date'
          : `Reported within ${dateResult.daysApart} day(s)`
      );
    }

    const matchPercentage = Math.min(99, totalScore);
    if (matchPercentage >= minScore) {
      matches.push({
        item: candidate,
        matchPercentage,
        reasons,
      });
    }
  }

  return matches.sort((a, b) => b.matchPercentage - a.matchPercentage).slice(0, 6);
}
