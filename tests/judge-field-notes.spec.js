import {test,expect} from '@playwright/test';
test.setTimeout(60000);
async function mount(page,restricted=false,defaultTeam=''){
 await page.route('**/judge-notes-test',route=>route.fulfill({contentType:'text/html',body:`<meta name="viewport" content="width=device-width,initial-scale=1"><div id="root"></div><script type="module">
 import '/@vite/client';import '/src/index.css';import R from '/@react-refresh';R.injectIntoGlobalHook(window);window.$RefreshReg$=()=>{};window.$RefreshSig$=()=>(t)=>t;window.__vite_plugin_react_preamble_installed__=true;
 const React=(await import('/node_modules/.vite/deps/react.js')).default,DOM=(await import('/node_modules/.vite/deps/react-dom_client.js')).default;
 const {JudgeFieldNoteButton,JudgeFieldNotes}=await import('/src/components/JudgeFieldNotes.jsx');
 window.sent=[];window.fail=false;
 function Harness(){const[version,setVersion]=React.useState(0);return React.createElement('main',null,React.createElement(JudgeFieldNoteButton,{eventId:'event-one',sessionId:null,divisionId:1,meName:'Field Ref',userId:'33333333-3333-4333-8333-333333333333',teams:[{number:'123A',name:'Test team',organization:'Demo Robotics School'},...['456B','789C','900D','555E'].map(number=>({number,name:'Team '+number,organization:'School '+number}))],defaultTeam:${JSON.stringify(defaultTeam)},defaultContext:${JSON.stringify(defaultTeam?'non_match':'match')},matchTeams:${restricted?JSON.stringify(['123A','456B','789C','900D']):'null'},matchRef:'Q6',submit:async row=>{if(window.fail)throw Error('Connection unavailable');window.sent.push(row);setVersion(v=>v+1);}}),React.createElement(JudgeFieldNotes,{key:version,eventId:'event-one',divisionId:1,list:async()=>{if(window.readFail)throw Error('Access no longer available');return window.sent.map(row=>({id:row.id,team:row.team,submitted_by:row.submitter,form_details:row.formDetails,context_type:row.contextType,match_ref:row.matchRef,sentiment:row.sentiment,note:row.note,created_at:new Date().toISOString()}));}}));}
 DOM.createRoot(document.getElementById('root')).render(React.createElement(Harness));</script>`}));await page.goto('/judge-notes-test',{waitUntil:'domcontentloaded'});
}
async function completeForm(page){
 await expect(page.getByLabel('Team name',{exact:true})).toHaveValue('Test team');
 await expect(page.getByLabel('Organization name',{exact:true})).toHaveValue('Demo Robotics School');
 await page.getByLabel('Volunteer position',{exact:true}).fill('Referee');
 await expect(page.getByText('Leadership sign-off (optional)',{exact:true})).toBeVisible();
}

test('field note supports optional match, skills and non-match; failed save retains draft',async({page})=>{
 await mount(page);await page.getByRole('button',{name:/Field note to judges/}).click();
 await expect(page.getByLabel('Submitted by')).toHaveValue('Field Ref');await expect(page.getByLabel('Match number (optional)')).toHaveValue('Q6');
 await page.getByLabel('Choose team',{exact:true}).selectOption('123A');await expect(page.getByLabel('Team number',{exact:true})).toHaveValue('123A');await completeForm(page);await page.getByLabel('Activity').selectOption('non_match');
 await expect(page.getByLabel('Match number (optional)')).toHaveCount(0);
 await page.getByLabel('Activity').selectOption('skills');await expect(page.getByLabel('Skills run (optional)')).toHaveValue('');
 await page.getByLabel('Skills run (optional)').fill('Driver Skills run 2');await page.getByLabel('Note type').selectOption('positive');await page.getByLabel('Notes',{exact:true}).fill('Helped another team prepare.');
 await page.evaluate(()=>window.fail=true);await page.getByRole('button',{name:'Send field note',exact:true}).click();await expect(page.getByRole('alert')).toHaveText('Connection unavailable');await expect(page.getByLabel('Notes',{exact:true})).toHaveValue('Helped another team prepare.');
 await page.evaluate(()=>window.fail=false);await page.getByRole('button',{name:'Send field note',exact:true}).click();await expect(page.getByRole('status')).toHaveText('Field note sent to judges.');
 const saved=await page.evaluate(()=>window.sent[0]);expect(saved).toMatchObject({team:'123A',submitter:'Field Ref',contextType:'skills',matchRef:'Driver Skills run 2',divisionId:1,formDetails:{signerName:'',signerRole:'',signedDate:'',signedTime:''}});
 await page.getByText('Field notes to judges (1)',{exact:true}).click();await expect(page.getByText('Helped another team prepare.',{exact:true})).toBeVisible();await expect(page.getByText('Skills - Driver Skills run 2',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:/Field note to judges/}).click();await page.getByLabel('Team number').fill('123A');await completeForm(page);await page.getByLabel('Activity').selectOption('non_match');await page.getByLabel('Note type').selectOption('negative');await page.getByLabel('Notes',{exact:true}).fill('Observation outside a match.');await page.getByRole('button',{name:'Send field note',exact:true}).click();
 expect(await page.evaluate(()=>window.sent[1])).toMatchObject({contextType:'non_match',matchRef:'',sentiment:'negative'});
});

test('authorized reader downloads field notes as a PDF',async({page})=>{
 await mount(page);await page.getByRole('button',{name:/Field note to judges/}).click();
 await page.getByLabel('Team number').fill('123A');await completeForm(page);await page.getByLabel('Note type').selectOption('positive');await page.getByLabel('Notes',{exact:true}).fill('Helped another team during Q6.');await page.getByRole('button',{name:'Send field note',exact:true}).click();
 await page.getByText('Field notes to judges (1)',{exact:true}).click();
 const pending=page.waitForEvent('download');await page.getByRole('button',{name:'Export PDF',exact:true}).click();const download=await pending;
 expect(download.suggestedFilename()).toBe('Event-Field-Notes-to-Judges.pdf');expect(await download.failure()).toBeNull();
 await page.evaluate(()=>window.readFail=true);await page.getByRole('button',{name:'Export PDF',exact:true}).click();await expect(page.getByRole('alert')).toHaveText('Access no longer available');
});

test('match field notes offer only participating teams; other activities keep the event roster',async({page})=>{
 await mount(page,true);await page.getByRole('button',{name:/Field note to judges/}).click();
 const chooser=page.getByLabel('Choose team',{exact:true});
 await expect(chooser.locator('option')).toHaveCount(5);await expect(chooser.locator('option[value="555E"]')).toHaveCount(0);
 await chooser.selectOption('123A');await expect(page.getByLabel('Team number',{exact:true})).toHaveValue('123A');await expect(page.getByLabel('Organization name',{exact:true})).toHaveValue('Demo Robotics School');
 await page.getByLabel('Activity').selectOption('non_match');await expect(chooser.locator('option')).toHaveCount(6);await chooser.selectOption('555E');
 await page.getByLabel('Activity').selectOption('match');await expect(chooser.locator('option')).toHaveCount(5);await expect(page.getByLabel('Team number',{exact:true})).toHaveValue('');
 await page.getByLabel('Activity').selectOption('skills');await expect(chooser.locator('option')).toHaveCount(6);
});

test('field note drafts restore after closing and reloading and clear after submission',async({page})=>{
 await mount(page);await page.getByRole('button',{name:/Field note to judges/}).click();await page.getByLabel('Choose team',{exact:true}).selectOption('123A');await completeForm(page);
 await page.getByLabel('Note type').selectOption('positive');await page.getByLabel('Notes',{exact:true}).fill('Private draft survives page reload.');
 await page.getByRole('button',{name:'Save draft & close',exact:true}).click();await expect(page.getByRole('dialog')).toHaveCount(0);
 await page.reload();await page.getByRole('button',{name:/Field note to judges/}).click();await expect(page.getByLabel('Notes',{exact:true})).toHaveValue('Private draft survives page reload.');await expect(page.getByLabel('Team number',{exact:true})).toHaveValue('123A');
 await page.getByRole('button',{name:'Send field note',exact:true}).click();await expect(page.getByRole('dialog')).toHaveCount(0);
 expect(await page.evaluate(()=>Object.keys(localStorage).filter(key=>key.startsWith('refos:judge-note-draft:')))).toHaveLength(0);
 await page.getByRole('button',{name:/Field note to judges/}).click();await expect(page.getByLabel('Notes',{exact:true})).toHaveValue('');
});

test('volunteer opens their submitted note, edits it and sees the revision history control',async({page})=>{
 await page.route('https://example.supabase.co/**',route=>route.fulfill({json:[]}));
 await page.route('**/own-notes-test',route=>route.fulfill({contentType:'text/html',body:`<meta name="viewport" content="width=device-width,initial-scale=1"><div id="root"></div><script type="module">
 import '/@vite/client';import '/src/index.css';import R from '/@react-refresh';R.injectIntoGlobalHook(window);window.$RefreshReg$=()=>{};window.$RefreshSig$=()=>(t)=>t;window.__vite_plugin_react_preamble_installed__=true;
 const React=(await import('/node_modules/.vite/deps/react.js')).default,DOM=(await import('/node_modules/.vite/deps/react-dom_client.js')).default;
 const {MyJudgeFieldNotes}=await import('/src/components/JudgeFieldNotes.jsx');
 let row={id:'11111111-1111-4111-8111-111111111111',team:'123A',submitted_by:'Volunteer',context_type:'non_match',sentiment:'positive',note:'Original submitted note',division_id:1,revision:1,created_at:new Date().toISOString(),form_details:{teamName:'Demo',organizationName:'School',volunteerPosition:'Referee'}};
 window.edits=[];DOM.createRoot(document.getElementById('root')).render(React.createElement(MyJudgeFieldNotes,{eventId:'event',userId:'owner',teams:[{number:'123A',name:'Demo'}],list:async()=>[row],edit:async data=>{window.edits.push(data);row={...row,note:data.note,revision:2,updated_at:new Date().toISOString()};}}));
 </script>`}));
 await page.goto('/own-notes-test');await page.getByText('My submitted field notes',{exact:true}).click();await expect(page.getByText('Original submitted note',{exact:true})).toBeVisible();await page.getByRole('button',{name:'Edit my note',exact:true}).click();
 await page.getByLabel('Notes',{exact:true}).fill('Corrected submitted note');await page.getByRole('button',{name:'Save changes',exact:true}).click();await expect(page.getByRole('dialog')).toHaveCount(0);await expect(page.getByText('Corrected submitted note',{exact:true})).toBeVisible();await expect(page.getByText('Edit history (1)',{exact:true})).toBeVisible();
 expect(await page.evaluate(()=>window.edits[0])).toMatchObject({id:'11111111-1111-4111-8111-111111111111',expectedRevision:1,note:'Corrected submitted note'});
});

 test('team page field note prefills team details and keeps drafts separate by team',async({page})=>{
 await mount(page,false,'123A');await page.getByRole('button',{name:/Field note to judges/}).click();await expect(page.getByLabel('Team number',{exact:true})).toHaveValue('123A');await expect(page.getByLabel('Team name',{exact:true})).toHaveValue('Test team');await expect(page.getByLabel('Organization name',{exact:true})).toHaveValue('Demo Robotics School');await expect(page.getByLabel('Activity')).toHaveValue('non_match');await page.getByLabel('Notes',{exact:true}).fill('Draft for 123A');await page.getByRole('button',{name:'Save draft & close',exact:true}).click();await mount(page,false,'456B');await page.getByRole('button',{name:/Field note to judges/}).click();await expect(page.getByLabel('Team number',{exact:true})).toHaveValue('456B');await expect(page.getByLabel('Notes',{exact:true})).toHaveValue('');
 });
