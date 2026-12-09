import {tmPairingNumber,tmGameNumber,tmMatchIdentity} from '../tmMatchIdentity.js';
// Level Up v2.0: SC1-SC5, T10-T14. TM remains the official standings authority.
export const IQ_LEVELS = [{key:'floor',label:'Floor Goal',points:1},{key:'l1',label:'L1 Goal',points:3},{key:'l2',label:'L2 Goal',points:6},{key:'l3',label:'L3 Goal',points:12},{key:'l4',label:'L4 Goal (yellow only)',points:16}];
export function iqScore(counts) {
  let total=0,bags=0;
  for(const level of IQ_LEVELS){const n=Number(counts[level.key]||0);if(!Number.isInteger(n)||n<0)throw new Error('Enter whole, non-negative bag counts.');if(level.key==='l4'&&n>6)throw new Error('L4 can contain at most the six yellow bags.');bags+=n;total+=n*level.points;}
  if(bags>38)throw new Error('The field has 38 bags. Count each bag only once.');
  return total;
}
// Team color follows the TM / printed order; the starting goal is the opposite color.
export const iqStartingPosition=index=>index===0
 ? {team:1,color:'red',label:'Team 1 (Red) · starts beside the blue Pyramid Goal'}
 : {team:2,color:'blue',label:'Team 2 (Blue) · starts beside the red Pyramid Goal'};
export const iqTeams=m=>[...new Set([...(m.red||[]),...(m.blue||[])])];
export const iqMatchName=m=>`${m.phase==='qual'?'Q':m.phase==='practice'?'P':'F'}${tmPairingNumber(m.phase,m.num)}${tmGameNumber(m.phase,m.num)>1?'-'+tmGameNumber(m.phase,m.num):''}`;
export function iqFinalPairs(teams,count) {
  const n=Number(count);if(!Number.isInteger(n)||n<1)throw new Error('Enter a positive whole number of finals matches.');
  const ranked=teams.filter(t=>Number(t.rank)>0).sort((a,b)=>Number(a.rank)-Number(b.rank));
  if(ranked.length<n*2)throw new Error('Import enough official ranked teams for the requested finals.');
  if(ranked.some((t,i)=>Number(t.rank)!==i+1))throw new Error('Official ranks must be unique and consecutive before forming finals.');
  // Lowest seed plays first. Each partnership plays once; no elimination bracket.
  return Array.from({length:n},(_,i)=>{const seed=n-i;return {phase:'final',num:i+1,red:[ranked[(seed-1)*2].number,ranked[(seed-1)*2+1].number],blue:[],label:`Finals seed ${seed}`};});
}
export function parseIQMatches(text, filename, parseCSV, program='iq') {
  const trimmed=text.trim();let raw;
  if(/\.json$/i.test(filename)||/^[{[]/.test(trimmed)){const data=JSON.parse(trimmed);raw=Array.isArray(data)?data:data.matches||data.items;if(!Array.isArray(raw))throw new Error('Expected a matches array.');}
  else {const table=parseCSV(text);const headers=(table.shift()||[]).map(x=>String(x).toLowerCase().replace(/[^a-z0-9]/g,''));raw=table.filter(r=>r.some(x=>String(x).trim())).map(r=>Object.fromEntries(headers.map((h,i)=>[h,r[i]])));}
  const keys=new Set();
  const rows=raw.map((entry,i)=>{
    const m=Object.fromEntries(Object.entries(entry).map(([k,v])=>[k.toLowerCase().replace(/[^a-z0-9]/g,''),v]));
    const match=String(m.matchnum??m.matchnumber??m.match??m.num??'').trim();
    const round=String(m.phase??m.round??m.type??match).toLowerCase();
    let phase;if(/practice|^p\d/.test(round)||round==='1')phase='practice';else if(/final|^f\d/.test(round)||round==='5')phase='final';else if(/qual|^q\d/.test(round)||round==='2')phase='qual';else throw new Error(`Row ${i+1}: use Qualification, Practice or Finals in Round.`);
    const originalNum=Number(match.match(/\d+/)?.[0]);const num=tmMatchIdentity({round:({qual:'QUAL',practice:'PRACTICE',final:'FINAL'})[phase],match:originalNum,instance:m.instance==null||m.instance===''?1:Number(m.instance)})?.num;if(!Number.isInteger(num)||num<1)throw new Error(`Row ${i+1}: invalid match number.`);
    const teamSlots=Array.isArray(m.teams)?m.teams:Array.isArray(m.red)?[...m.red,...(m.blue||[])]:Object.entries(m).filter(([k])=>/^(?:team|red|blue)(?:team)?[123]$/.test(k)).map(([,v])=>v);
    const members=teamSlots.map(v=>String(v?.number??v??'').trim().toUpperCase()).filter(Boolean);
    if(!members.length||members.length>2||new Set(members).size!==members.length||members.some(t=>!(program==='air'?/^[A-Z0-9-]{1,30}$/:/^\d{1,6}(?:[A-Z]{1,3})?$/).test(t)))throw new Error(`Row ${i+1}: IQ matches require one or two distinct team numbers (for example 7 or 123A), not opposing alliances.`);
    const key=phase+':'+num;if(keys.has(key))throw new Error(`Duplicate match ${key}. Give tiebreaker matches their own number.`);keys.add(key);
    const rawScore=m.score??m.teamworkscore??m.alliancescore??m.redscore;
    const state=String(m.scored??m.state??m.status??'').toLowerCase();
    const scored=rawScore!=null&&String(rawScore).trim()!==''&&!/^(false|0|unscored|scheduled|pending)$/.test(state);
    const score=scored?Number(rawScore):null;
    if(scored&&(!Number.isInteger(score)||score<0))throw new Error(`Row ${i+1}: invalid shared score.`);
    if(m.bluescore!=null&&String(m.bluescore).trim()!==''&&Number(m.bluescore)!==0)throw new Error(`Row ${i+1}: two opposing scores are not an IQ teamwork result.`);
    return {phase,num,red:members,blue:[],field:String(m.field??''),label:String(m.label??''),...(scored?{redScore:score,blueScore:null,winner:null}: {})};
  });
  if(!rows.length)throw new Error('No IQ matches found. Export Match List and Results from TM, or include Round, Match, Team1, Team2 and optional Score columns.');
  return rows;
}

export function iqFinalsLeader(matches, tiebreaks, teams) {
  const pair = match => iqTeams(match).sort().join('|');
  const finals = matches.filter(match => match.phase === 'final');
  const metadata = match => {
    const entry = tiebreaks[match.num];
    return entry?.teams?.join('|') === pair(match) ? entry : null;
  };
  const regular = finals.filter(match => !metadata(match)?.round);
  if (!regular.length || regular.some(match => match.redScore == null)) return null;
  const best = Math.max(...regular.map(match => match.redScore));
  const originalLeaders = new Map(regular.filter(match => match.redScore === best).map(match => [pair(match), match]));
  if (originalLeaders.size < 2) return null;

  let contenders = [...originalLeaders.keys()];
  for (const round of [1, 2]) {
    const results = finals.filter(match => contenders.includes(pair(match)) && metadata(match)?.round === round);
    if (results.length !== contenders.length || new Set(results.map(pair)).size !== contenders.length || results.some(match => match.redScore == null)) {
      return `First place tied · Awaiting tiebreaker round ${round}`;
    }
    const highScore = Math.max(...results.map(match => match.redScore));
    const leaders = results.filter(match => match.redScore === highScore);
    if (leaders.length === 1) return `First-place tiebreak leader · ${iqTeams(leaders[0]).join(' + ')}`;
    if (leaders.some(match => metadata(match).stopTime == null)) return 'First place tied · Enter both alliances’ Match Stop Times.';
    const highTime = Math.max(...leaders.map(match => metadata(match).stopTime));
    contenders = leaders.filter(match => metadata(match).stopTime === highTime).map(pair);
    if (contenders.length === 1) return `First-place tiebreak leader · ${contenders[0].split('|').join(' + ')}`;
  }
  const ranks = new Map(teams.map(team => [team.number, Number(team.rank) || Infinity]));
  const seeds = contenders.map(key => ({ key, rank: Math.min(...key.split('|').map(team => ranks.get(team) ?? Infinity)) }))
    .sort((a,b) => a.rank - b.rank);
  return seeds[0].rank < seeds[1].rank
    ? `First-place tiebreak leader by seed · ${seeds[0].key.split('|').join(' + ')}`
    : 'First place tied · Confirm alliance seeds in Tournament Manager.';
}
