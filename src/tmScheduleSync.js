// Compare the exact state read by the sync before applying a replacement.
export function tmScheduleState(matches) {
 return matches.map(m=>({phase:m.phase,num:Number(m.num),red:m.red||[],blue:m.blue||[],field:m.field||null,label:m.label||null,winner:m.winner||null,redScore:m.redScore??null,blueScore:m.blueScore??null})).sort((a,b)=>a.phase<b.phase?-1:a.phase>b.phase?1:a.num-b.num);
}
