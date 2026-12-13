import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {transformSync} from 'esbuild';
const source=readFileSync(new URL('../src/App.jsx',import.meta.url),'utf8');
const phases=source.slice(source.indexOf('const MATCH_PHASES ='),source.indexOf('const splitRuleCodes'));
const picker=source.slice(source.indexOf('function RulePicker('),source.indexOf('/* ============================ MATCH LIST'));
const modal=source.slice(source.indexOf('function LogModal('),source.indexOf('/* ============================ RULE PICKER'));
const moduleText=transformSync(`import {resetViewport} from '/src/resetViewport.js';import useBackDismiss from '/src/useBackDismiss.js';import {parseViolationRuleNotes,validViolationRuleDetails,formatViolationRuleNotes} from '/src/violationRuleNotes.js';import React from '/node_modules/.vite/deps/react.js';const {useState,useMemo,useRef,useEffect}=React;import {X,Camera,Plus,UserCircle2,AlertTriangle,ShieldAlert,ClipboardCheck,ChevronLeft,Search,Star} from '/node_modules/.vite/deps/lucide-react.js';const ORDER=['minor','major','inspection'];const TYPES=Object.fromEntries(ORDER.map(key=>[key,{label:key,Icon:AlertTriangle,solid:'bg-red-700',solidHover:'hover:bg-red-800'}]));const Label=({children})=>React.createElement('p',null,children);const Thumb=()=>null;const normNum=value=>String(value||'').trim().toUpperCase();const splitRuleCodes=value=>String(value||'').split('|').filter(Boolean);const splitRuleDescs=value=>String(value||'').split('|');const fmtRule=value=>value;const fieldDisplayName=value=>value;const DEFAULT_FIELD_NAMES=[];const createPortal=(await import('/node_modules/.vite/deps/react-dom.js')).default.createPortal;const compress=async()=> 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/6l8AAAAASUVORK5CYII=';${picker}${phases}${modal.replace('function LogModal(','export default function LogModal(')}`,{loader:'jsx',format:'esm'}).code;
async function mount(page,scoped=true,teams=[{number:"1069A",name:"Team"}],presetMatch=null,program="v5"){await page.route('**/skills-log.js',r=>r.fulfill({contentType:'text/javascript',body:moduleText}));await page.route('**/skills-test',r=>r.fulfill({contentType:'text/html',body:`<html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><div id="root"></div><script type="module">import '/src/index.css';const React=(await import('/node_modules/.vite/deps/react.js')).default;const ReactDOM=(await import('/node_modules/.vite/deps/react-dom_client.js')).default;const Modal=(await import('/skills-log.js')).default;ReactDOM.createRoot(document.getElementById('root')).render(React.createElement(Modal,{teams:${JSON.stringify(teams)},presetTeam:${scoped?"'1069A'":"null"},presetMatch:${JSON.stringify(presetMatch)},viols:[],knownRules:{},me:{name:'Staff'},isIQ:${['iq','air'].includes(program)},event:{id:'event',competitionProgram:${JSON.stringify(program)}},matches:{},rules:[{code:'SG9',desc:'Protected goals',category:'Game'},{code:'SG10',desc:'Neutral goals',category:'Game'}],onSave:async data=>{window.saved=data;},onClose:()=>{}}));</script></body></html>`}));await page.goto('/skills-test');}

test('save rule details, notes and photos directly without Done, retaining draft across rule changes',async({page},testInfo)=>{
 await mount(page);await page.getByRole('button',{name:'Select rules',exact:true}).click();
 await page.getByRole('button',{name:'SG9 Protected goals',exact:true}).click();
 await expect(page.getByRole('button',{name:/^Done/})).toHaveCount(0);
 await page.getByLabel('What happened?',{exact:true}).selectOption('Touch');
 await page.getByLabel('SG9: How many touched?').fill('3');await page.getByLabel('Notes for SG9',{exact:true}).fill('SG9 observation\nRef spoke to driver');
 await page.getByPlaceholder(/What happened, where/).fill('Observed from the blue side');
 await page.getByLabel('Violation photos',{exact:true}).setInputFiles({name:'robot.png',mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/6l8AAAAASUVORK5CYII=','base64')});
 await expect(page.getByAltText('robot',{exact:true})).toHaveCount(1);

 await page.getByPlaceholder('Search code or description').fill('SG10');
 await page.getByRole('button',{name:'SG10 Neutral goals',exact:true}).click();
 await expect(page.getByPlaceholder(/What happened, where/)).toHaveValue('Observed from the blue side');
 await page.getByRole('group',{name:'Violation type for SG10',exact:true}).getByRole('button',{name:'Major',exact:true}).click();await page.getByLabel('Notes for SG10',{exact:true}).fill('SG10 observation');
 await expect(page.getByLabel('What happened?',{exact:true})).toHaveValue('Touch');
 const save=page.getByRole('button',{name:'Save violation',exact:true});await expect(save).toBeEnabled();const box=await save.boundingBox();expect(box.y+box.height).toBeLessThanOrEqual(page.viewportSize().height);await page.screenshot({path:testInfo.outputPath('direct-violation-entry.png')});await save.click();
 const saved=await page.evaluate(()=>window.saved);expect(saved.code).toBe('SG9 | SG10');expect(saved.notes).toContain('Observed from the blue side');expect(saved.notes).toContain('[SG9] Touch; count: 3');expect(saved.photos).toHaveLength(1);expect(saved.ruleGroups.map(r=>r.type)).toEqual(['minor','major']);expect(saved.ruleGroups[0].notes).toContain('SG9 observation');expect(saved.ruleGroups[0].notes).not.toContain('SG10 observation');expect(saved.ruleGroups[1].notes).toContain('SG10 observation');expect(saved.ruleGroups[1].notes).not.toContain('SG9 observation');
});
test('removing a selected rule disables save and back preserves the remaining draft',async({page})=>{
 await mount(page);await page.getByRole('button',{name:'Select rules',exact:true}).click();await page.getByRole('button',{name:'SG9 Protected goals',exact:true}).click();
 await page.getByPlaceholder(/What happened, where/).fill('Draft');await page.getByRole('button',{name:/SG9 Protected goals/}).click();await expect(page.getByRole('button',{name:'Save violation',exact:true})).toBeDisabled();
 await page.getByRole('button',{name:'Back',exact:true}).click();await expect(page.getByPlaceholder(/What happened, where/)).toHaveValue('Draft');await expect(page.getByRole('button',{name:'Save violation',exact:true})).toBeDisabled();
});

test('match team log opens rule selection immediately without the global Type section',async({page})=>{
 await mount(page,true,undefined,{phase:'qual',num:'9'});await expect(page.getByPlaceholder('Search code or description')).toBeVisible();
 await expect(page.getByRole('button',{name:'minor',exact:true})).toHaveCount(0);await expect(page.getByRole('button',{name:'inspection',exact:true})).toHaveCount(0);
 await page.getByRole('button',{name:'SG9 Protected goals',exact:true}).click();await expect(page.getByLabel('Notes for SG9',{exact:true})).toBeVisible();await page.getByRole('group',{name:'Violation type for SG9',exact:true}).getByRole('button',{name:'Major',exact:true}).click();await page.getByRole('button',{name:'Save violation',exact:true}).click();
 const saved=await page.evaluate(()=>window.saved);expect(saved.type).toBe('major');expect(saved.team).toBe('1069A');expect(saved.match).toEqual({phase:'qual',num:'9'});
});

test('multiple rule notes, severity and photos remain in rule selection without Continue',async({page})=>{
 await mount(page,true,undefined,{phase:'qual',num:'9'});await expect(page.getByRole('button',{name:/^Continue/})).toHaveCount(0);
 await page.getByRole('button',{name:'SG9 Protected goals',exact:true}).click();await page.getByLabel('Notes for SG9',{exact:true}).fill('First rule note');
 await page.getByPlaceholder('Search code or description').fill('SG10');await page.getByRole('button',{name:'SG10 Neutral goals',exact:true}).click();await page.getByLabel('Notes for SG10',{exact:true}).fill('Second rule note');
 await page.getByRole('group',{name:'Violation type for SG10',exact:true}).getByRole('button',{name:'Major',exact:true}).click();await expect(page.getByLabel('Notes for SG9',{exact:true})).toHaveValue('First rule note');await expect(page.getByLabel('Violation photos',{exact:true})).toHaveCount(1);
 await page.getByRole('button',{name:'Save violation',exact:true}).click();const saved=await page.evaluate(()=>window.saved);expect(saved.code).toBe('SG9 | SG10');expect(saved.ruleGroups[0].notes).toContain('First rule note');expect(saved.ruleGroups[1].notes).toContain('Second rule note');
});

test('save multiple rules straight from selection when notes and photos are unnecessary',async({page})=>{
 await mount(page,true,undefined,{phase:'qual',num:'9'});await page.getByRole('button',{name:'SG9 Protected goals',exact:true}).click();await page.getByPlaceholder('Search code or description').fill('SG10');await page.getByRole('button',{name:'SG10 Neutral goals',exact:true}).click();
 await expect(page.getByPlaceholder('Search code or description')).toBeVisible();await page.getByRole('button',{name:'Save violation',exact:true}).click();expect((await page.evaluate(()=>window.saved)).code).toBe('SG9 | SG10');
});

test('selecting a rule scrolls its form into view without focusing the keyboard',async({page})=>{
 await mount(page,true,undefined,{phase:'qual',num:'9'});
 await page.getByRole('button',{name:'SG9 Protected goals',exact:true}).click();await page.getByPlaceholder('Search code or description').fill('SG10');
 await page.getByRole('button',{name:'SG10 Neutral goals',exact:true}).click();
 const form=page.locator('[data-rule-form="SG10"]');await expect(form).toBeInViewport();await expect(page.getByLabel('Notes for SG10',{exact:true})).toBeInViewport();await expect(page.getByLabel('Notes for SG10',{exact:true})).not.toBeFocused();
 const top=await form.boundingBox();expect(top.y).toBeLessThan(page.viewportSize().height/2);
});

test('rule search clears after standard and custom selections while retaining selected rules',async({page})=>{
 await mount(page,true,undefined,{phase:'qual',num:'9'});const search=page.getByPlaceholder('Search code or description');await search.fill('SG9');await page.getByRole('button',{name:'SG9 Protected goals',exact:true}).click();await expect(search).toHaveValue('');await expect(page.getByLabel('Notes for SG9',{exact:true})).toBeVisible();
 await search.fill('CUSTOM');await page.getByRole('button',{name:/Use CUSTOM/}).click();await expect(search).toHaveValue('');await expect(page.getByLabel('Notes for CUSTOM',{exact:true})).toBeVisible();await expect(page.getByLabel('Notes for SG9',{exact:true})).toHaveCount(1);
});

test('search results precede selected forms and selected forms return to the top after selection',async({page})=>{
 await mount(page,true,undefined,{phase:'qual',num:'9'});const search=page.getByPlaceholder('Search code or description');await page.getByRole('button',{name:'SG9 Protected goals',exact:true}).click();await page.getByLabel('Notes for SG9',{exact:true}).fill('Keep this note');
 await search.fill('SG10');const result=page.getByRole('button',{name:'SG10 Neutral goals',exact:true});
 const order=await result.evaluate((node)=>Boolean(node.compareDocumentPosition(document.querySelector('[data-rule-form="SG9"]')) & Node.DOCUMENT_POSITION_FOLLOWING));expect(order).toBe(true);
 await result.click();await expect(search).toHaveValue('');await expect(page.getByLabel('Notes for SG9',{exact:true})).toHaveValue('Keep this note');await expect(page.locator('[data-rule-form]')).toHaveCount(2);
});

test('V5 SG9 and SG10 quick selects stay above search and retain drafts',async({page})=>{
 await mount(page,true,undefined,{phase:'qual',num:'9'});const quick=page.getByRole('group',{name:'Quick select rules',exact:true}),search=page.getByPlaceholder('Search code or description');
 await expect(quick).toBeVisible();await search.fill('unmatched');await expect(page.getByRole('button',{name:'Quick select SG9',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Quick select SG9',exact:true}).click();await expect(search).toHaveValue('');await expect(page.getByRole('button',{name:'Quick select SG9',exact:true})).toHaveAttribute('aria-pressed','true');await page.getByLabel('Notes for SG9',{exact:true}).fill('Keep note');
 await page.getByRole('button',{name:'Quick select SG10',exact:true}).click();await expect(page.getByLabel('Notes for SG9',{exact:true})).toHaveValue('Keep note');await expect(quick).toBeInViewport();const q=await quick.boundingBox(),s=await search.boundingBox();expect(q.y+q.height).toBeLessThanOrEqual(s.y);
});
for(const program of ['iq','vexu'])test(`${program} does not show V5 quick selects`,async({page})=>{
 await mount(page,true,undefined,{phase:'qual',num:'9'},program);await expect(page.getByRole('group',{name:'Quick select rules',exact:true})).toHaveCount(0);
});
