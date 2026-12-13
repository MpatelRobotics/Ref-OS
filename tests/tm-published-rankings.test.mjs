import test from 'node:test';
import assert from 'node:assert/strict';
import { parseTmPublishedRankings, resolveTmRankings } from '../src/tmPublishedRankings.js';
import { allowedHttp } from '../browser-extension/security.js';
const teams = [{number:'28D'},{number:'44J'}];
const html = '<h1>Rankings<br><small>Plum</small></h1><table><tr><th>Rank</th><th>Team #</th><th>Team Name</th><th>Matches</th><th>Points</th></tr><tr><td>2</td><td>28D</td><td>Wired Up</td><td>2</td><td>122</td></tr><tr><td>1</td><td>44J</td><td>Just Jaguars</td><td>3</td><td>210</td></tr></table>';
test('published standings copy explicit ranks and never derive IQ averages or ordering',()=>{
 assert.deepEqual(parseTmPublishedRankings(html,teams),[{rank:2,number:'28D',numMatches:2},{rank:1,number:'44J',numMatches:3}]);
});
test('wrong division, duplicate teams, malformed ranks, and non-qualification pages are rejected entirely',()=>{
 for(const bad of [html.replace('28D','999A'),html.replace('28D','44J'),html.replace('<td>2</td>','<td>invalid</td>'),html.replace('<h1>Rankings','<h1>Final Rankings'),html.replace('<h1>Rankings','<h1>Skills Rankings'),'<h1>Login</h1>'+html.replace(/<h1>[\s\S]*?<\/h1>/,'')]) assert.throws(()=>parseTmPublishedRankings(bad,teams));
});
test('nonempty API rankings are preferred, failed fallback preserves empty result with warning',async()=>{
 let calls=0;
 const readPublished=async()=>{calls++;return html;};
 const api=[{number:'28D',rank:1}];
 assert.deepEqual(await resolveTmRankings({rankings:api,teams,readPublished}),{rankings:api,rankingSource:'TM API'});
 assert.equal(calls,0);
 const fallback=await resolveTmRankings({rankings:[],teams,readPublished});
 assert.equal(calls,1);assert.equal(fallback.rankingSource,'TM local standings');assert.equal(fallback.rankings.length,2);
 const failed=await resolveTmRankings({rankings:[],teams,readPublished:async()=>{throw Error('offline');}});
 assert.deepEqual(failed.rankings,[]);assert.match(failed.rankingWarning,/Existing rankings are kept/);
 await assert.rejects(resolveTmRankings({rankings:undefined,teams,readPublished}));
});
test('extension permits only the selected server standings path',()=>{
 assert.equal(allowedHttp('http://tm-server/division12/rankings','GET','http://tm-server'),true);
 for(const [url,method] of [['http://other-server/division1/rankings','GET'],['http://tm-server/admin/login','GET'],['http://tm-server/division1/rankings?x=1','GET'],['http://tm-server/division1/rankings','POST']])assert.equal(allowedHttp(url,method,'http://tm-server'),false);
});
