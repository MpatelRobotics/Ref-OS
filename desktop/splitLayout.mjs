export const MAX_SPLIT_PANES = 16;
export function splitPaneBounds(width,height,count,focused=null){
 const gap=6,top=60,label=26;
 const columns=count===2?2:Math.ceil(Math.sqrt(count));
 const rows=Math.ceil(count/columns);
 return Array.from({length:count},(_,index)=>{
  if(focused!==null)return {visible:index===focused,x:0,y:top+label,width,height:Math.max(0,height-top-label)};
  const col=index%columns,row=Math.floor(index/columns);
  const x=Math.floor(col*width/columns),right=Math.floor((col+1)*width/columns)-gap;
  const y=top+Math.floor(row*(height-top)/rows),bottom=top+Math.floor((row+1)*(height-top)/rows)-gap;
  return {visible:true,x,y:y+label,width:Math.max(0,right-x),height:Math.max(0,bottom-y-label)};
 });
}
