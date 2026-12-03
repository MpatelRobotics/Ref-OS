window.refosSplit.onStatus(rows=>rows.forEach((row,index)=>{
 const target=document.getElementById(index?'right':'left');
 target.textContent=`${row.label} · ${row.error?'connection failed':row.syncing?'syncing':'not syncing'}`;
}));
document.getElementById('venue').addEventListener('click',async()=>{
 try{await window.refosSplit.openVenueServer();document.getElementById('error').textContent='';}
 catch(error){document.getElementById('error').textContent=error.message;}
});
['left','right'].forEach((side,index)=>document.getElementById('reload-'+side).addEventListener('click',async()=>{
 try{await window.refosSplit.reloadPane(index);document.getElementById('error').textContent='';}
 catch(error){document.getElementById('error').textContent=error.message;}
}));
