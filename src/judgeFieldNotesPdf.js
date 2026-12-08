import {PDFDocument,StandardFonts,rgb} from 'pdf-lib';

export function judgeFieldNoteSubmitter(row,contacts=[]){
 const key=value=>String(value||'').trim().toLowerCase();
 const byUser=row.created_by?contacts.filter(contact=>contact._volunteerUserId===row.created_by):[];
 const byName=contacts.filter(contact=>[contact.nickname,contact.name,contact.person].some(name=>key(name)&&key(name)===key(row.submitted_by)));
 // A stored author ID resolves shared nicknames. Ambiguous names stay as recorded.
 const matches=byUser.length?byUser:byName;
 if(matches.length!==1)return row.submitted_by||'Unknown submitter';
 const contact=matches[0],nickname=String(contact.nickname||(contact.person?contact.name:'')||'').trim();
 const realName=String(contact.person||contact.fullName||contact.name||'').trim();
 return nickname&&realName&&key(nickname)!==key(realName)?`${nickname} (${realName})`:realName||nickname||row.submitted_by;
}

// Export the authorized event/session snapshot with all divisions and full notes.
export async function buildJudgeFieldNotesPdf({eventName='Event',sessionName='',divisions=[],contacts=[],rows=[],generatedAt=new Date()}) {
 const pdf=await PDFDocument.create();
 const regular=await pdf.embedFont(StandardFonts.Helvetica);
 const bold=await pdf.embedFont(StandardFonts.HelveticaBold);
 const supported=new Set(regular.getCharacterSet());
 const clean=value=>Array.from(String(value??'').replace(/\r\n?/g,'\n').replace(/\t/g,'    ')).map(c=>c==='\n'||supported.has(c.codePointAt(0))?c:`[U+${c.codePointAt(0).toString(16).toUpperCase()}]`).join('');
 const width=516,margin=48,bottom=56;
 let page,y;
 const wrap=(value,font,size)=>{
  const lines=[];
  for(const paragraph of clean(value).split('\n')){
   let line='';
   for(const word of paragraph.split(/(\s+)/)){
    if(font.widthOfTextAtSize(line+word,size)<=width){line+=word;continue;}
    if(line.trim())lines.push(line.trimEnd());line='';
    // Split long tokens too, so long URLs or pasted text cannot overflow.
    for(const c of word.trimStart()){if(font.widthOfTextAtSize(line+c,size)>width){lines.push(line);line='';}line+=c;}
   }
   lines.push(line.trimEnd());
  }
  return lines;
 };
 const nextPage=()=>{
  page=pdf.addPage([612,792]);y=742;
  page.drawText('Field notes to judges',{x:margin,y,size:18,font:bold,color:rgb(.04,.09,.18)});y-=26;
 };
 const write=(value,{size=10.5,font=regular,color=rgb(.12,.16,.23)}={})=>{
  for(const line of wrap(value,font,size)){
   if(y-size*1.4<bottom)nextPage();
   if(line)page.drawText(line,{x:margin,y,size,font,color});
   y-=size*1.4;
  }
 };
 nextPage();
 write(eventName,{size:13,font:bold});
 if(sessionName)write(`Session: ${sessionName}`);
 write(`All divisions | ${rows.length} note${rows.length===1?'':'s'} | Exported ${generatedAt.toISOString()}`,{size:9});
 write('Private staff report: Admins, Developers and Judge Advisors',{size:9});y-=12;
 for(const row of rows){
  if(y<160)nextPage();
  const activity=row.context_type==='non_match'?'Non-match':row.context_type==='skills'?`Skills${row.match_ref?' - '+row.match_ref:''}`:`Match${row.match_ref?' '+row.match_ref:''}`;
  write(`${row.team} - ${row.sentiment==='positive'?'Positive':'Negative'} - ${activity}`,{size:12,font:bold});
  const division=divisions.find(item=>Number(item.id)===Number(row.division_id))?.name||(Number(row.division_id)>0?`Division ${row.division_id}`:'Default division');
  write(division,{size:10,font:bold});
  write(`Submitted by ${judgeFieldNoteSubmitter(row,contacts)} | ${row.created_at}`,{size:9});y-=4;
  write(row.note);y-=16;
 }
 if(!rows.length)write('No field notes submitted.');
 const pages=pdf.getPages();
 pages.forEach((sheet,index)=>sheet.drawText(`REF-OS | Private field notes | Page ${index+1} of ${pages.length}`,{x:margin,y:30,size:8,font:regular,color:rgb(.35,.39,.45)}));
 pdf.setTitle(`Field notes to judges - ${clean(eventName).replace(/\n/g,' ')}`);
 pdf.setSubject('Private field notes for authorized event staff');
 return pdf.save();
}

export async function downloadJudgeFieldNotesPdf(options){
 const bytes=await buildJudgeFieldNotesPdf(options);
 const url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));
 const link=document.createElement('a');link.href=url;
 link.download=`${String(options.eventName||'Event').replace(/[^a-z0-9]+/gi,'-').replace(/^-|-$/g,'').slice(0,80)||'Event'}-Field-Notes-to-Judges.pdf`;
 document.body.appendChild(link);link.click();link.remove();
 setTimeout(()=>URL.revokeObjectURL(url),60000);
}
