import {supabase} from './supabaseClient.js';
let authPending;
export async function staffRpc(name,args){const {data,error}=await supabase.rpc(name,args);if(error)throw Error(error.message);return data;}
export async function openStaffSession(token,id){
 if(!authPending)authPending=(async()=>{const {data}=await supabase.auth.getSession();if(!data.session){const result=await supabase.auth.signInAnonymously();if(result.error)throw result.error;}})().finally(()=>{authPending=null;});
 await authPending;return staffRpc('open_staff_submission_session',{p_token:token,p_id:id});
}
export function staffFormUrl(token,origin='https://www.ref-os.fyi'){return `${origin}/?staff=1#${encodeURIComponent(token)}`;}
export async function buildStaffQrPdf({url,eventName}){
 const [{default:QRCode},{PDFDocument,StandardFonts,rgb}]=await Promise.all([import('qrcode'),import('pdf-lib')]);
 const qr=await QRCode.toDataURL(url,{width:1000,margin:4,errorCorrectionLevel:'M'}),pdf=await PDFDocument.create(),page=pdf.addPage([612,792]);
 const font=await pdf.embedFont(StandardFonts.Helvetica),bold=await pdf.embedFont(StandardFonts.HelveticaBold),image=await pdf.embedPng(qr);
 const text=(value,y,size=14,strong=false)=>{const safe=String(value).normalize('NFKD').replace(/[^\x20-\x7E]/g,'');const face=strong?bold:font;page.drawText(safe,{x:Math.max(30,(612-face.widthOfTextAtSize(safe,size))/2),y,size,font:face,color:rgb(.05,.06,.18)});};
 text('REF-OS',740,30,true);text('Event staff submissions',704,22,true);
 const words=String(eventName).split(/\s+/);let lines=[''];for(const word of words){const i=lines.length-1;if((lines[i]+' '+word).length>65)lines.push(word);else lines[i]+=(lines[i]?' ':'')+word;}lines.slice(0,3).forEach((line,i)=>text(line,670-i*18,14));
 page.drawImage(image,{x:136,y:285,width:340,height:340});
 ['Scan with your phone camera. No REF-OS profile required.','Sportsmanship Award | Energy Award | Field note to judges','Enter your name and volunteer position on the form.','Your submission session signs out automatically after 20 minutes.','Valid for all divisions. Share with event volunteers.','QR stays valid until event leadership replaces or disables it.'].forEach((line,i)=>text(line,252-i*26,12));
 pdf.setTitle('REF-OS staff submission QR');return pdf.save();
}

export async function saveStaffQrPdf(options){
 const blob=new Blob([await buildStaffQrPdf(options)],{type:'application/pdf'}),href=URL.createObjectURL(blob),a=document.createElement('a');a.href=href;a.download='REF-OS-Staff-Forms-QR.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(href),1000);
}
export function staffTokenFromLink(value){
 const text=String(value||'').trim();if(/^[a-f0-9-]{72}$/i.test(text))return text;
 try{const url=new URL(text);if(url.origin!=='https://www.ref-os.fyi'&&url.origin!=='https://ref-os.fyi')return '';const token=decodeURIComponent(url.hash.slice(1));return url.searchParams.get('staff')==='1'&&/^[a-f0-9-]{72}$/i.test(token)?token:'';}catch{return '';}
}
