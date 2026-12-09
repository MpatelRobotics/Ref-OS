import {test,expect} from '@playwright/test';
const eventId='33333333-3333-4333-8333-333333333333';
test('AIR workspace exposes its own rules, drone photos and shared-score match logging',async({page})=>{
 await page.route('https://example.supabase.co/**',route=>route.fulfill({contentType:'application/json',body:'[]'}));
 await page.route('**/src/api.js*',async route=>{
  const response=await route.fetch();let body=await response.text();
  body=body.replace('export async function listSelectableEvents() {',`export async function listSelectableEvents() {return [{id:'${eventId}',name:'AIR Test Event',competitionProgram:'air'}];`);
  body=body.replace('export async function getEvent(id,{strict=false}={}) {',`export async function getEvent(id,{strict=false}={}) {return {id,name:'AIR Test Event',competitionProgram:'air',quals:1,bracket:0,finalsBestOf:1};`);
  body=body.replace('export async function listEventSettings(eventId) {',`export async function listEventSettings(eventId) {return {competition_program:{key:'competition_program',value:{program:'air'}}};`);
  body=body.replace('export async function getEventCompetitionProgram(eventId) {',`export async function getEventCompetitionProgram(eventId) {return {key:'competition_program',value:{program:'air'}};`);
  body=body.replace('export async function listTeams(eventId) {',`export async function listTeams(eventId) {return [{number:'123A',name:'Drone One'},{number:'456B',name:'Drone Two'}];`);
  body=body.replace('export async function listMatches(eventId, { strict = false } = {}) {',`export async function listMatches(eventId, { strict = false } = {}) {return [{id:'1',phase:'qual',num:1,red:['123A','456B'],blue:[],redScore:25,blueScore:null,field:'Field 1'}];`);
  await route.fulfill({response,body});
 });
 await page.goto('/?page=events',{waitUntil:'domcontentloaded'});await page.getByRole('button',{name:'Expand all',exact:true}).click();await page.getByRole('button',{name:/AIR Test Event/}).first().click();await page.getByRole('button',{name:'Staff login',exact:true}).click();
 for(const key of '1B23')await page.getByRole('button',{name:key,exact:true}).click();
 await page.getByPlaceholder('e.g. Maharshi').fill('Air Ref');await page.getByPlaceholder('Required for exports').nth(0).fill('Air');await page.getByPlaceholder('Required for exports').nth(1).fill('Referee');await page.getByRole('button',{name:'Start logging',exact:true}).click();await page.getByRole('button',{name:'Close Quick Start'}).click();
 await page.getByRole('button',{name:'Rules',exact:true}).click();await expect(page.getByRole('heading',{name:'VEX AIR · Pick & Drop'})).toBeVisible();
 await page.getByRole('textbox',{name:'Search AIR rules'}).fill('GG12');await expect(page.getByText('Automatic timeout conditions',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Matches',exact:true}).click();
 await expect(page.getByRole('button',{name:'Preview finals from qualification ranks'})).toHaveCount(0);
 await page.getByRole('button',{name:/^Q1\b/}).first().click();
 await expect(page.getByText(/Pyramid Goal/)).toHaveCount(0);await expect(page.getByRole('button',{name:'AWP check',exact:true})).toHaveCount(0);
 await page.getByRole('button',{name:'+ Log',exact:true}).first().click();await page.getByRole('button',{name:'Select rules',exact:true}).click();
 await expect(page.getByText('Automatic timeout conditions',{exact:true})).toBeVisible();
});

test('AIR finals do not offer IQ pair generation or IQ stop-time tiebreakers',async({page})=>{
 await page.route('**/air-finals-test',route=>route.fulfill({contentType:'text/html',body:`<div id="root"></div><script type="module">import R from '/@react-refresh';R.injectIntoGlobalHook(window);window.$RefreshReg$=()=>{};window.$RefreshSig$=()=>(t)=>t;window.__vite_plugin_react_preamble_installed__=true;const React=(await import('/node_modules/.vite/deps/react.js')).default;const DOM=(await import('/node_modules/.vite/deps/react-dom_client.js')).default;const {default:View}=await import('/src/iq/IQWorkflows.jsx');DOM.createRoot(document.getElementById('root')).render(React.createElement(View,{program:'air',canEdit:true,finals:true,matches:{f:{id:'f',phase:'final',num:1,red:['123A','456B'],blue:[],redScore:40}},teams:[],onSaveTiebreak:()=>{}}));</script>`}));
 await page.goto('/air-finals-test',{waitUntil:'domcontentloaded'});
 await expect(page.getByText(/official alliance selection/)).toBeVisible();
 await expect(page.getByRole('button',{name:'Preview finals from qualification ranks'})).toHaveCount(0);await expect(page.getByText(/higher Match Stop Time/)).toHaveCount(0);
});
