export function eventOnboardingUrl(eventId) {
  if (!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(eventId || '')) throw Error('Choose a saved event first.');
  return `https://www.ref-os.fyi/?event=${eventId.toLowerCase()}`;
}

export async function buildEventOnboardingPdf({eventId, eventName}) {
  const [{default:QRCode}, {PDFDocument, StandardFonts, rgb}] = await Promise.all([import('qrcode'), import('pdf-lib')]);
  const url = eventOnboardingUrl(eventId);
  const pdf = await PDFDocument.create(), page = pdf.addPage([612,792]);
  const regular = await pdf.embedFont(StandardFonts.Helvetica), bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const text = (value,y,size=14,strong=false) => {
    const safe = String(value).normalize('NFKD').replace(/[^\x20-\x7e]/g,''), font = strong ? bold : regular;
    page.drawText(safe,{x:(612-font.widthOfTextAtSize(safe,size))/2,y,size,font,color:rgb(.05,.06,.18)});
  };
  text('REF-OS',740,32,true); text('Scan to open this event',700,22,true);
  let lines=[''];
  for (const word of String(eventName || 'Event').split(/\s+/)) {
    let remaining=word;
    while(remaining.length>50){lines.push(remaining.slice(0,50));remaining=remaining.slice(50);}
    const i=lines.length-1;
    if ((lines[i]+' '+remaining).length>60) lines.push(remaining); else lines[i]+=(lines[i]?' ':'')+remaining;
  }
  lines.filter(Boolean).slice(0,3).forEach((line,i)=>text(line,666-i*18,14,true));
  const image=await pdf.embedPng(await QRCode.toDataURL(url,{width:1000,margin:4,errorCorrectionLevel:'M'}));
  page.drawImage(image,{x:136,y:260,width:340,height:340});
  ['1. Scan with your phone camera.','2. Choose Staff login and enter your event role code.','3. Create your volunteer profile if prompted.','Select your division after signing in.','This QR opens the event. It does not grant access.','www.ref-os.fyi'].forEach((line,i)=>text(line,238-i*27,13));
  pdf.setTitle(`REF-OS event sign-in QR`);
  return pdf.save();
}
