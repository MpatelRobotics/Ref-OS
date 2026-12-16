import {excludeHistoricalLeagueMatches} from '../src/vexScoreSync.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {mapVexScores,fetchVexStandings,describeVexScores,mapVexTeams} from '../supabase/functions/vex-event-lookup/matches.js';
import {planScoreUpdates,planMissingVexMatches,planVexRosterUpdates} from '../src/vexScoreSync.js';
const row={round:2,matchnum:3,instance:1,scored:true,alliances:[{color:'red',score:10,teams:[{team:{name:'2A'}},{team:{name:'3B'}}]},{color:'blue',score:0,teams:[{team:{name:'4C'}},{team:{name:'5D'}}]}]};
test('scored results map with zero scores, unsupported rounds and unscored placeholders skip',()=>{const scores=mapVexScores([row,{...row,scored:false,alliances:row.alliances.map(a=>({...a,score:0}))},{...row,round:9}]);assert.equal(scores.length,1);assert.deepEqual(scores[0],{phase:'qual',num:3,red:['2A','3B'],blue:['4C','5D'],redScore:10,blueScore:0});});
test('only existing matching matches update, no creation, reversed teams and duplicates skip',()=>{const score=mapVexScores([row])[0];const matches={'3':{...score,red:['3B','2A'],redScore:null,blueScore:null}};assert.equal(planScoreUpdates(matches,[score]).updates.length,1);assert.equal(planScoreUpdates({},[score]).updates.length,0);assert.equal(planScoreUpdates(matches,[score,score]).updates.length,0);assert.equal(planScoreUpdates(matches,[{...score,red:score.blue,blue:score.red}]).updates.length,0);assert.equal(planScoreUpdates({'3':score},[score]).updates.length,0);});
test('elimination games retain pairing identities rather than collapsing or disappearing',()=>{assert.deepEqual(mapVexScores([{...row,round:3,instance:6,matchnum:1},{...row,round:3,instance:6,matchnum:2}]).map(m=>m.num),[6,1006]);});
test('score sync fetches both published schedule and completed scores',async()=>{let n=0;const urls=[];const fetcher=async url=>{urls.push(String(url));n++;if(String(url).includes('/teams?'))return new Response(JSON.stringify({data:[{number:'2A',team_name:'Example team'}],meta:{last_page:1}}));return new Response(JSON.stringify(n===1?{data:[{id:1,sku:'VE-V5-27-6588'}]}:n===2?{divisions:[{id:1,name:'Main'}]}:{data:[row],meta:{last_page:1}}));};const result=await fetchVexStandings('VE-V5-27-6588',1,'fixture-token',fetcher,'scores');assert.equal(result.scores.length,1);assert.ok(urls[2].includes('/divisions/1/matches?'));assert.deepEqual(result.matches,mapVexScores([row],false));});

test('VEX scored timestamps accept published scores including valid zero scores',()=>{
 const timestamp='2026-10-07T01:33:00+00:00';
 const q1={...row,matchnum:1,scored:timestamp,alliances:row.alliances.map(a=>({...a,score:a.color==='red'?133:0}))};
 const q2={...row,matchnum:2,scored:timestamp,alliances:row.alliances.map(a=>({...a,score:a.color==='red'?24:74}))};
 assert.deepEqual(mapVexScores([q1,q2]).map(m=>[m.num,m.redScore,m.blueScore]),[[1,133,0],[2,24,74]]);
 assert.equal(mapVexScores([{...q1,scored:'not-a-date'}]).length,0);
 assert.equal(mapVexScores([{...q1,alliances:q1.alliances.map(a=>({...a,score:0}))}]).length,1);
});

test('published scores without completion metadata import but placeholders and malformed scores skip',async()=>{
 const {scored,...published}=row;
 const q1={...published,matchnum:1,alliances:row.alliances.map(a=>({...a,score:a.color==='red'?133:0}))};
 const q2={...published,matchnum:2,alliances:row.alliances.map(a=>({...a,score:a.color==='red'?24:74}))};
 const placeholder={...published,alliances:row.alliances.map(a=>({...a,score:0}))};
 assert.deepEqual(mapVexScores([q1,q2]).map(m=>[m.num,m.redScore,m.blueScore]),[[1,133,0],[2,24,74]]);
 assert.equal(mapVexScores([{...q1,scored:null},{...q1,scored:''}]).length,2);
 assert.equal(mapVexScores([placeholder,{...q1,alliances:q1.alliances.map(a=>({...a,score:'133'}))}]).length,0);
 let n=0;
 const fetcher=async url=>String(url).includes('/teams?')?new Response(JSON.stringify({data:[],meta:{last_page:1}})):new Response(JSON.stringify(++n===1?{data:[{id:1,sku:'VE-V5-26-65633'}]}:n===2?{divisions:[{id:1,name:'Main'}]}:{data:[q1,q2,placeholder],meta:{last_page:1}}));
 const result=await fetchVexStandings('VE-V5-26-65633',1,'fixture-token',fetcher,'scores');
 assert.equal(result.scores.length,2);
 assert.deepEqual(result.scoreSummary,{received:3,notScored:1,unsupported:0});
 assert.equal(planScoreUpdates(Object.fromEntries(result.scores.map(score=>[score.num,{...score,redScore:null,blueScore:null}])),result.scores).updates.length,2);
});

test('VEX false completion flag with actual published scores yields three ready matches out of twelve',async()=>{
 const pairs=[[133,0],[24,74],[21,88],...Array.from({length:9},()=>[0,0])];
 const rows=pairs.map(([red,blue],i)=>({...row,matchnum:i+1,scored:false,alliances:row.alliances.map(a=>({...a,score:a.color==='red'?red:blue}))}));
 let n=0;
 const fetcher=async url=>String(url).includes('/teams?')?new Response(JSON.stringify({data:[],meta:{last_page:1}})):new Response(JSON.stringify(++n===1?{data:[{id:1,sku:'VE-V5-26-65633'}]}:n===2?{divisions:[{id:1,name:'Main'}]}:{data:rows,meta:{last_page:1}}));
 const result=await fetchVexStandings('VE-V5-26-65633',1,'fixture-token',fetcher,'scores');
 assert.deepEqual(result.scores.map(m=>[m.num,m.redScore,m.blueScore]),[[1,133,0],[2,24,74],[3,21,88]]);
 assert.deepEqual(result.scoreSummary,{received:12,notScored:9,unsupported:0});
 assert.match(result.scoreDiagnostics.samples[0].completion,/Published scores detected/);
 const existing=Object.fromEntries(result.scores.map(m=>[m.num,{...m,redScore:null,blueScore:null}]));
 assert.equal(planScoreUpdates(existing,result.scores).updates.length,3);
});

test('diagnostics distinguish API placeholders from rejected published scores without exposing raw data',()=>{
 const placeholders=Array.from({length:12},()=>({...row,scored:false,secret:'must-not-return',alliances:row.alliances.map(a=>({...a,score:0}))}));
 const empty=describeVexScores(placeholders,[]);
 assert.match(empty.message,/no nonzero alliance scores/);
 assert.equal(empty.samples.length,5);
 assert.equal(empty.samples[0].completion,'Marked unscored');
 assert.equal(JSON.stringify(empty).includes('must-not-return'),false);
 const rejected=describeVexScores([{...row,scored:false}],[]);
 assert.match(rejected.message,/nonzero scores/);
 assert.equal(rejected.samples[0].redScore,10);
 assert.match(describeVexScores([],[]).message,/no matches/);
 assert.match(describeVexScores([row],mapVexScores([row])).message,/ready to match/);
});

test('unplayed schedule imports without placeholder scores; repeated checks skip existing and ambiguous matches',()=>{
 const unplayed={...row,scored:false,alliances:row.alliances.map(a=>({...a,score:0}))};
 const schedule=mapVexScores([unplayed],false);
 assert.equal(schedule.length,1);assert.equal(schedule[0].redScore,undefined);
 assert.deepEqual(mapVexScores([unplayed]),[]);
 assert.equal(planMissingVexMatches({},schedule).length,1);
 assert.deepEqual(planMissingVexMatches({'3':schedule[0]},schedule),[]);
 assert.deepEqual(planMissingVexMatches({},[...schedule,...schedule]),[]);
 assert.deepEqual(planMissingVexMatches({'3':{...schedule[0],red:['OTHER','TEAM']}},schedule),[]);
});

test('roster includes teams without matches and preserves saved names when upstream name is blank',()=>{
 const roster=mapVexTeams([{number:' 1a ',team_name:'First'},{number:'2B',team_name:''}]);
 assert.deepEqual(roster,[{number:'1A',name:'First'},{number:'2B',name:''}]);
 const existing=[{number:'1A',name:'Old',photoKeys:['photo']},{number:'2B',name:'Saved'}];
 assert.deepEqual(planVexRosterUpdates(existing,roster),[{number:'1A',name:'First'}]);
 assert.equal(existing[0].photoKeys[0],'photo');
 assert.deepEqual(planVexRosterUpdates([],roster),roster);
 assert.throws(()=>mapVexTeams([{number:'1A'},{number:'1A'}]),/duplicate/);
});

test('league VEX sync excludes earlier session matches and results but permits new session pairings',()=>{
 const old={phase:'qual',num:12,red:['32092X','32092E'],blue:['32092B','32092F']};
 const history=[{...old,session_id:'session-2'}];
 const repeated={...old,red:[...old.red].reverse(),redScore:51,blueScore:65};
 const fresh={...old,num:1},newPair={...old,red:['OTHER1','OTHER2']};
 assert.deepEqual(excludeHistoricalLeagueMatches([repeated,fresh,newPair],history),[fresh,newPair]);
 assert.deepEqual(excludeHistoricalLeagueMatches([repeated],[]),[repeated]);
 assert.equal(history.length,1);
});

test('R16-6 tie and blue-winning replay both sync without overwriting game one',()=>{
 const result=(game,red,blue)=>({...row,round:6,instance:6,matchnum:game,alliances:[{color:'red',score:red,teams:[{team:{name:'6047B'}},{team:{name:'31775D'}}]},{color:'blue',score:blue,teams:[{team:{name:'6047E'}},{team:{name:'31775A'}}]}]});
 const scores=mapVexScores([result(1,52,52),result(2,14,94)]);
 assert.deepEqual(scores.map(m=>[m.num,m.redScore,m.blueScore]),[[6,52,52],[1006,14,94]]);
 const missing=planMissingVexMatches([{...scores[0],redScore:null,blueScore:null}],scores);
 assert.deepEqual(missing.map(m=>m.num),[1006]);
 const plan=planScoreUpdates(scores.map(m=>({...m,redScore:null,blueScore:null})),scores);
 assert.equal(plan.updates.length,2);assert.equal(plan.skipped,0);
});

test('team organization follows VEX roster imports and missing source values do not erase saved metadata',()=>{
 assert.deepEqual(mapVexTeams([{number:'123A',team_name:'Demo Team',organization:'Demo School'}]),[{number:'123A',name:'Demo Team',organization:'Demo School'}]);
 assert.deepEqual(planVexRosterUpdates([{number:'123A',name:'Demo Team'}],[{number:'123A',name:'Demo Team',organization:'Demo School'}]),[{number:'123A',name:'Demo Team',organization:'Demo School'}]);
 assert.deepEqual(planVexRosterUpdates([{number:'123A',name:'Demo Team',organization:'Demo School'}],[{number:'123A',name:'Demo Team'}]),[]);
});
