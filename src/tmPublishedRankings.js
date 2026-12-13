// Copy explicit standings from TM's own local web page when its API is empty.
// Never infer a rank or an IQ average from scores, totals, or row order.
const text = value => value.replace(/<[^>]*>/g, ' ').replace(/&(?:nbsp|#160);/gi, ' ').replace(/&amp;/gi, '&').replace(/\s+/g, ' ').trim();
export function parseTmPublishedRankings(html, teams) {
  if (typeof html !== 'string' || html.length > 2000000) throw Error('TM rankings page is unavailable.');
  const heading = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1] || '';
  if (!/^Rankings(?:\s|<|$)/i.test(heading.trim()) || /final|skills|elimination/i.test(text(heading))) throw Error('TM did not return qualification standings.');
  const roster = new Set(teams.map(t => String(t.number).trim().toUpperCase()));
  const tables = [...html.matchAll(/<table\b[^>]*>([\s\S]*?)<\/table>/gi)];
  const candidates = tables.filter(m => /<th\b[^>]*>\s*Rank\s*<\/th>/i.test(m[1]));
  if (candidates.length !== 1) throw Error('TM standings table is unavailable.');
  const table = candidates[0][1];
  const headers = [...table.matchAll(/<th\b[^>]*>([\s\S]*?)<\/th>/gi)].map(m => text(m[1]).toLowerCase());
  const rankIndex = headers.indexOf('rank'), teamIndex = headers.indexOf('team #'), playedIndex = headers.indexOf('matches');
  if (rankIndex < 0 || teamIndex < 0) throw Error('TM standings columns are unavailable.');
  const seen = new Set(), rows = [];
  for (const row of table.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const cells = [...row[1].matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map(m => text(m[1]));
    if (!cells.length) continue;
    const number = cells[teamIndex]?.toUpperCase(), rawRank = cells[rankIndex];
    if (cells.length !== headers.length || !/^\d+$/.test(rawRank) || !Number.isSafeInteger(Number(rawRank)) || Number(rawRank) < 1 || !roster.has(number) || seen.has(number)) throw Error('TM standings do not match this division.');
    seen.add(number);
    const played = cells[playedIndex];
    rows.push({ rank: Number(rawRank), number, ...(/^\d+$/.test(played || '') ? { numMatches: Number(played) } : {}) });
  }
  return rows;
}

// A failed fallback must not stop scores, clear prior ranks, or claim success.
export async function resolveTmRankings({ rankings, teams, readPublished }) {
  if (!Array.isArray(rankings)) throw Error('TM returned an invalid rankings list.');
  if (rankings.length) return { rankings, rankingSource: 'TM API' };
  try {
    const rows = parseTmPublishedRankings(await readPublished(), teams);
    if (rows.length) return { rankings: rows, rankingSource: 'TM local standings' };
  } catch { /* Keep the API's empty result and preserve saved standings. */ }
  return { rankings: [], rankingSource: 'TM API', rankingWarning: 'TM returned no qualification rankings. Existing rankings are kept; import a TM rankings file if needed.' };
}
