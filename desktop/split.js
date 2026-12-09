const count=document.getElementById('count'),selected=document.getElementById('selected'),focus=document.getElementById('focus'),error=document.getElementById('error');
let focused=false,actualCount=4;
window.refosSplit.onStatus(rows=>{
 const previous=selected.value;
 selected.replaceChildren(...rows.map(row=>{const option=document.createElement('option');option.value=String(row.index);option.textContent=`${row.label}${row.syncing?' - syncing':''}`;return option;}));
 if([...selected.options].some(option=>option.value===previous))selected.value=previous;
 actualCount=rows.length;count.value=String(rows.length);focused=rows.some(row=>row.focused);focus.textContent=focused?'Show all panels':'Focus panel';
 document.getElementById('labels').replaceChildren(...rows.filter(row=>row.visible).map(row=>{
  const label=document.createElement('div');label.className='pane-label';label.setAttribute('role','status');
  label.textContent=`${row.label} - ${row.error?'connection failed':row.syncing?'syncing':'not syncing'}`;
  label.style.left=row.bounds.x+'px';label.style.top=(row.bounds.y-26)+'px';label.style.width=row.bounds.width+'px';return label;
 }));
});
async function action(callback){try{await callback();error.textContent='';}catch(failure){error.textContent=failure.message;}}
count.addEventListener('change',()=>{count.disabled=true;action(()=>window.refosSplit.setPaneCount(Number(count.value))).finally(()=>{count.disabled=false;count.value=String(actualCount);});});
focus.addEventListener('click',()=>action(()=>window.refosSplit.focusPane(focused?null:Number(selected.value))));
document.getElementById('reload').addEventListener('click',()=>action(()=>window.refosSplit.reloadPane(Number(selected.value))));
document.getElementById('venue').addEventListener('click',()=>action(()=>window.refosSplit.openVenueServer()));
