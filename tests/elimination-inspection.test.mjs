import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {inspectionTeam,inspectionAngle,eliminationTeams} from '../src/eliminationInspection.js';
test('inspection stages keep original storage keys and isolate divisions, queued pictures and regular views',()=>{
 const regular='event/team/123A/s-session/front-original.webp';
 const elim='event/team/123A/s-session/elim_d1_front-new.webp';
 const other='event/team/123A/s-session/elim_d2_front-other.webp';
 const team={number:'123A',photoKeys:[regular,elim,other],_pendingRobotPhotos:[{id:'a',angle:'front'},{id:'b',angle:'elim_d1_side'},{id:'c',angle:'elim_d2_side'}]};
 assert.deepEqual(inspectionTeam(team,'regular',1).photoKeys,[regular]);
 const inspected=inspectionTeam(team,'elimination',1);
 assert.deepEqual(inspected.photoKeys,[elim]);
 assert.deepEqual(inspected._pendingRobotPhotos,[{id:'b',angle:'side'}]);
 assert.equal(inspectionAngle('front','elimination',2),'elim_d2_front');
 assert.equal(inspectionAngle('front','regular',2),'front');
 assert.equal(team.photoKeys.length,3);
});
test('only complete saved alliances supply elimination inspection teams',()=>{
 const teams=['1A','2B','3C','4D'].map(number=>({number}));
 assert.deepEqual(eliminationTeams(teams,{1:['1A','2B'],2:['3C','']}),teams.slice(0,2));
 assert.deepEqual(eliminationTeams(teams,{}),[]);
});
test('uploader preserves elimination slot identity and replaces only that stage/division',()=>{
 const source=readFileSync(new URL('../src/api.js',import.meta.url),'utf8');
 const angles=source.slice(source.indexOf('const ROBOT_PHOTO_ANGLES'),source.indexOf('export async function addTeamPhoto')).replaceAll('export ','');
 const api=vm.runInNewContext(`${angles};({robotPhotoPath,pathAngle})`,{leagueSessionFor:()=>null});
 const path=api.robotPhotoPath('event','123a','elim_d2_front','upload','image/webp','session');
 assert.equal(path,'event/team/123A/s-session/elim_d2_front-upload.webp');
 assert.equal(api.pathAngle(path),'elim_d2_front');
 assert.equal(api.pathAngle(api.robotPhotoPath('event','123A','top','upload')),'top');
 assert.equal(api.pathAngle(api.robotPhotoPath('event','123A','elim_d2_top','upload')),'elim_d2_top');
 assert.notEqual(api.pathAngle(path),api.pathAngle('event/team/123A/s-session/front-original.webp'));
 assert.notEqual(api.pathAngle(path),api.pathAngle('event/team/123A/s-session/elim_d1_front-original.webp'));
});
