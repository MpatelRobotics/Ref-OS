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

// Each note uses the REF-OS form. Continuations repeat the form so no notes are truncated.
export async function buildJudgeFieldNotesPdf({eventName='Event',sessionName='',divisions=[],contacts=[],rows=[],generatedAt=new Date(),templateBytes}) {
 if(!templateBytes){const response=await fetch('/templates/ref-os-field-note-to-judge-advisor.pdf');if(!response.ok)throw Error('Could not load the field note template. Reconnect and try again.');templateBytes=await response.arrayBuffer();}
 const pdf=await PDFDocument.create(),source=await PDFDocument.load(templateBytes),template=await pdf.embedPage(source.getPage(0));
 const regular=await pdf.embedFont(StandardFonts.Helvetica),bold=await pdf.embedFont(StandardFonts.HelveticaBold),supported=new Set(regular.getCharacterSet());
 const clean=value=>Array.from(String(value??'').replace(/\r\n?/g,'\n').replace(/\t/g,'    ')).map(c=>c==='\n'||supported.has(c.codePointAt(0))?c:`[U+${c.codePointAt(0).toString(16).toUpperCase()}]`).join('');
 const wrap=(value,width,size=10)=>{const lines=[];for(const paragraph of clean(value).split('\n')){let line='';for(const token of paragraph.split(/(\s+)/)){if(regular.widthOfTextAtSize(line+token,size)<=width){line+=token;continue;}if(line.trim())lines.push(line.trimEnd());line='';for(const c of token.trimStart()){if(regular.widthOfTextAtSize(line+c,size)>width){lines.push(line);line='';}line+=c;}}lines.push(line.trimEnd());}return lines;};
 const draw=(page,value,x,top,size=10,font=regular)=>page.drawText(clean(value),{x,y:792-top-size,size,font,color:rgb(.08,.1,.15)});
 const field=(page,value,x,top,width,height=26)=>{let size=10,lines=wrap(value,width,size);while(size>5&&lines.length*size*1.15>height){size-=.5;lines=wrap(value,width,size);}for(const [i,line] of lines.entries())draw(page,line,x,top+i*size*1.15,size);};
 for(const row of rows.length?rows:[{note:'No field notes submitted.'}]){
  const form=row.form_details||{},activity=row.context_type==='non_match'?'Non-match':row.context_type==='skills'?`Skills${row.match_ref?' - '+row.match_ref:''}`:row.match_ref||'';
  const division=divisions.find(item=>Number(item.id)===Number(row.division_id))?.name||(Number(row.division_id)>0?`Division ${row.division_id}`:'');
  const context=[eventName,sessionName,division].filter(Boolean).join(' | ');
  const lines=wrap(row.note||'',520,10),headerLines=wrap(context,520,8),capacity=Math.max(5,Math.floor((170-headerLines.length*10-15)/13));
  const count=Math.max(1,Math.ceil(lines.length/capacity));
  for(let part=0;part<count;part++){
   const page=pdf.addPage([612,792]);page.drawPage(template,{x:0,y:0,width:612,height:792});
   field(page,activity,168,181,393);field(page,row.team||'',168,213,393);field(page,form.teamName||'',168,245,393);field(page,form.organizationName||'',168,276,393);
   field(page,judgeFieldNoteSubmitter(row,contacts),216,339,342,20);field(page,form.volunteerPosition||'',276,367,282,20);
   if(row.sentiment)draw(page,'X',54,row.sentiment==='positive'?422:444,9,bold);
   let top=468;for(const line of headerLines){draw(page,line,44,top,8,bold);top+=10;}
   draw(page,`Note ${Math.max(1,rows.indexOf(row)+1)} | ${part?'Continued - ':''}Page ${part+1} of ${count}`,44,top,8);top+=15;
   for(const line of lines.slice(part*capacity,(part+1)*capacity)){draw(page,line,44,top,10);top+=13;}
   field(page,form.signerName||'',171,701,165,24);field(page,form.signedDate||'',410,684,145,14);field(page,form.signedTime||'',410,706,145,14);
   // The template's signature position is fixed; retain the selected leadership role nearby.
   if(form.signerRole)draw(page,`Sign-off: ${form.signerRole}`,44,655,8);
  }
 }
 pdf.setTitle(`Field notes to judges - ${clean(eventName).replace(/\n/g,' ')}`);pdf.setSubject('Private field notes for authorized event staff');pdf.setCreationDate(generatedAt);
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
