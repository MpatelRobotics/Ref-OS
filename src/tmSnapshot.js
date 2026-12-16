import {tmRankingIdentity} from './tmRankings.js';
import {eventCodeProgram} from '../supabase/functions/_shared/competitionProgram.js';
import { tmMatchIdentity } from './tmMatchIdentity.js';
const teamNumber = (value,program) => (typeof value === 'string' || Number.isSafeInteger(value)) && (['vexu','air'].includes(program)?/^[A-Z0-9-]{1,30}$/i:/^[0-9]+[A-Z]*$/i).test(String(value).trim()) ? String(value).trim().toUpperCase() : null;
const integer = value => Number.isSafeInteger(value) && value >= 0;
const positive = value => integer(value) && value > 0;
function list(value, label) { if (!Array.isArray(value)) throw Error(`TM returned an invalid ${label} list.`); return value; }
export function normalizeTmSnapshot(data, session, program = 'v5') {
  if (!data.event || typeof data.event.name !== 'string' || data.event.code != null && typeof data.event.code !== 'string') throw Error('TM returned invalid event information.');
  const iq = ['iq','air'].includes(program);
  const number = value => teamNumber(value,program);
  const sourceProgram = eventCodeProgram(data.event.code);
  if(program==='air'&&sourceProgram!=='air')throw Error('VEX AIR sync requires a VEX AIR TM event code.');
  if(program==='vexu'&&sourceProgram!=='vexu')throw Error('VEX U events require a VEX U TM event code. V5 and IQ codes are not accepted.');
  if (sourceProgram && sourceProgram !== program) throw Error('TM event program does not match this Ref OS event.');
  const warnings = data.rankingWarning ? [data.rankingWarning] : [];
  const rankingSource = data.rankingSource === 'TM local standings' ? data.rankingSource : 'TM API';
  const teams = list(data.teams, 'teams').map(t => ({ number: number(t.number), name: typeof t.name === 'string' ? t.name : '',...(typeof t.organization==='string'&&t.organization.trim()?{organization:t.organization.trim().slice(0,180)}:{}) })).filter(t => t.number);
  const rankings = list(data.rankings, 'rankings').flatMap(r => {
    const identity=tmRankingIdentity(r,number);if(!identity)return [];
    return [{ ...identity, ...(iq ? {avgPoints: [r.averageScore,r.average_score,r.avgPoints,r.averagePoints].find(v=>typeof v==='number'&&Number.isFinite(v)&&v>=0) ?? null, played:[r.matchesPlayed,r.played,r.numMatches].find(integer) ?? null} : {}), w: r.wins, l: r.losses, t: r.ties, wp: r.wp, ap: r.ap, sp: r.sp }];
  });
  const skills = list(data.skills, 'skills').flatMap(r => !number(r.number) || !positive(r.rank) || ![r.totalScore, r.driverHighScore, r.progHighScore].every(integer) ? [] : [{ number: number(r.number), rank: r.rank, total: r.totalScore, driver: r.driverHighScore, programming: r.progHighScore, driverAttempts: r.driverAttempts, programmingAttempts: r.progAttempts }]);
  const rawMatches = list(data.matches, 'matches');
  const sessions = [...new Set(rawMatches.map(m => m.matchInfo?.matchTuple?.session).filter(integer))].sort((a,b) => a-b);
  const selectedSession = session ?? (sessions.length === 1 ? sessions[0] : null);
  const candidates = rawMatches.flatMap(m => {
    const info = m.matchInfo, tuple = info?.matchTuple;
    const identity = tmMatchIdentity(tuple);
    if (!identity || tuple.session !== selectedSession) return [];
    const alliances = info.alliances;
    if (!Array.isArray(alliances) || (iq ? ![1,2].includes(alliances.length) : alliances.length !== 2)) return [];
    const red = (alliances[0].teams || []).map(t => number(t.number));
    const blue = (alliances[1]?.teams || []).map(t => number(t.number));
    const partners = [...red,...blue];
    if (iq ? (!['practice','qual','final'].includes(identity.phase) || partners.length < 1 || partners.length > 2 || partners.some(t=>!t) || new Set(partners).size !== partners.length) : (red.length !== (program==='vexu'?1:2) || blue.length !== (program==='vexu'?1:2) || partners.some(t=>!t) || new Set(partners).size !== (program==='vexu'?2:4))) return [];
    const row = { ...identity, red: iq ? partners : red, blue: iq ? [] : blue, ...(iq ? {program} : {}) };
    const field = [info.fieldName, info.field?.name, info.field].find(value => typeof value === 'string' && value.trim() || Number.isSafeInteger(value) && value > 0);
    if (field != null) row.field = String(field).trim();
    if(Number.isSafeInteger(info.timeScheduled)&&info.timeScheduled>0&&Number.isFinite(new Date(info.timeScheduled*1000).getTime()))row.scheduledAt=new Date(info.timeScheduled*1000).toISOString();
    if (iq && info.state === 'SCORED') {
      const scores = m.finalScore;
      if (!Array.isArray(scores) || !scores.length || scores.length>2 || !scores.every(integer) || scores.length===2 && scores[1]!==0 && scores[1]!==scores[0]) return [];
      row.redScore=scores[0]; row.blueScore=null; row.winner=null;
    }
    if (!iq && info.state === 'SCORED' && Array.isArray(m.finalScore) && m.finalScore.length === 2 && m.finalScore.every(integer)) {
      row.redScore = m.finalScore[0]; row.blueScore = m.finalScore[1];
    }
    return [row];
  });
  const selectedRaw=rawMatches.filter(m=>m.matchInfo?.matchTuple?.session===selectedSession);
  const counts = new Map();
  for (const row of candidates) { const key = `${row.phase}:${row.num}`; counts.set(key, (counts.get(key) || 0) + 1); }
  // Only genuinely duplicate pairing/game identities are ambiguous.
  const matches = candidates.filter(row => counts.get(`${row.phase}:${row.num}`) === 1);
  if (rawMatches.length - matches.length) warnings.push(`${rawMatches.length - matches.length} matches outside the selected session or with invalid identities, duplicate games were skipped.`);
  if (rankings.length !== data.rankings.length) warnings.push(`${rankings.length} of ${data.rankings.length} qualification rankings accepted; unsupported or ambiguous rows were kept out. Existing rankings are preserved for skipped teams.`);
  if (skills.length !== data.skills.length) warnings.push('Invalid skills rows were skipped.');
  if (teams.length !== data.teams.length) warnings.push('Invalid team rows were skipped.');
  for (const [name, rows] of Object.entries({ teams, rankings, skills })) {
    if (new Set(rows.map(r => r.number)).size !== rows.length) throw Error(`TM returned duplicate ${name} rows. Existing data is kept.`);
  }
  const checkIns = data.teams.filter(t => number(t.number)).map(t => ({ number: number(t.number), checkedIn: typeof t.checkedIn === 'boolean' ? t.checkedIn : null }));
  return { program, rankingSource, rankingDiagnostics:{rankingSource,received:data.rankings.length,accepted:rankings.length,skipped:data.rankings.length-rankings.length,rowKeys:Object.keys(data.rankings.find(r=>r&&typeof r==='object')||{}).slice(0,20),rankType:typeof data.rankings[0]?.rank}, event: data.event, teams, checkIns, rankings, skills, scheduleComplete:selectedSession!=null&&selectedRaw.length>0&&matches.length===selectedRaw.length, matches, scores: matches.filter(m => m.redScore != null), sessions, selectedSession, warnings };
}
