import React,{useEffect,useMemo,useRef,useState} from 'react';
const radians=degrees=>degrees*Math.PI/180;
function faces(part,explode){
 const {w,h,d}=part;
 let vertices,polygons;
 if(part.shape==='cylinder'){
  const n=16;vertices=[-1,1].flatMap(side=>Array.from({length:n},(_,i)=>[side*w/2,Math.sin(i*2*Math.PI/n)*h/2,Math.cos(i*2*Math.PI/n)*d/2]));
  polygons=[Array.from({length:n},(_,i)=>i),Array.from({length:n},(_,i)=>n+i),...Array.from({length:n},(_,i)=>[i,(i+1)%n,(i+1)%n+n,i+n])];
 }else{
  vertices=[[-w/2,-h/2,-d/2],[w/2,-h/2,-d/2],[w/2,h/2,-d/2],[-w/2,h/2,-d/2],[-w/2,-h/2,d/2],[w/2,-h/2,d/2],[w/2,h/2,d/2],[-w/2,h/2,d/2]];
  polygons=[[0,1,2,3],[4,7,6,5],[0,4,5,1],[3,2,6,7],[0,3,7,4],[1,5,6,2]];
 }
 const a=radians(part.angle),factor=1+explode/80;
 return polygons.map((indices,i)=>({id:`${part.id}-${i}`,partId:part.id,color:part.color,shade:0.64+(i%4)*0.1,points:indices.map(index=>{const [x,y,z]=vertices[index];return [x*Math.cos(a)+z*Math.sin(a)+part.x*factor,y+part.y*factor,-x*Math.sin(a)+z*Math.cos(a)+part.z*factor];})}));
}
export default function RobotRoughModelScene({parts,selected,onSelect}){
 const [camera,setCamera]=useState({yaw:-35,pitch:25,zoom:1}),[explode,setExplode]=useState(0);
 const svg=useRef(null),pointers=useRef(new Map()),distance=useRef(null);
 const zoom=ratio=>setCamera(c=>({...c,zoom:Math.min(3,Math.max(0.25,c.zoom*ratio))}));
 useEffect(()=>{const el=svg.current;const wheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*0.001));};el.addEventListener('wheel',wheel,{passive:false});return()=>el.removeEventListener('wheel',wheel);},[]);
 const projected=useMemo(()=>{
  const yaw=radians(camera.yaw),pitch=radians(camera.pitch),scale=6*camera.zoom;
  return parts.filter(p=>p.visible).flatMap(p=>faces(p,explode)).map(face=>{const points=face.points.map(([x,y,z])=>{const rx=x*Math.cos(yaw)+z*Math.sin(yaw),rz=-x*Math.sin(yaw)+z*Math.cos(yaw),ry=(y-12)*Math.cos(pitch)-rz*Math.sin(pitch),depth=(y-12)*Math.sin(pitch)+rz*Math.cos(pitch);return [300+rx*scale,210-ry*scale,depth];});return {...face,points,depth:points.reduce((sum,p)=>sum+p[2],0)/points.length};}).sort((a,b)=>b.depth-a.depth);
 },[parts,camera,explode]);
 const move=e=>{const previous=pointers.current.get(e.pointerId);if(!previous)return;pointers.current.set(e.pointerId,[e.clientX,e.clientY]);if(pointers.current.size===2){const [a,b]=[...pointers.current.values()],next=Math.hypot(a[0]-b[0],a[1]-b[1]);if(distance.current&&next)zoom(next/distance.current);distance.current=next;}else{setCamera(c=>({...c,yaw:c.yaw+(e.clientX-previous[0])*0.5,pitch:Math.max(-85,Math.min(89,c.pitch+(e.clientY-previous[1])*0.5))}));}};
 const end=e=>{pointers.current.delete(e.pointerId);distance.current=null;};
 const preset=(yaw,pitch)=>setCamera({yaw,pitch,zoom:1});
 return <div className="space-y-2"><div className="flex flex-wrap gap-2">{[['Three-quarter',-35,25],['Front',0,0],['Back',180,0],['Left',90,0],['Right',-90,0],['Top',0,89]].map(([name,yaw,pitch])=><button type="button" key={name} onClick={()=>preset(yaw,pitch)} className="min-h-11 rounded-lg border px-3 text-xs">{name}</button>)}</div><svg ref={svg} viewBox="0 0 600 420" role="img" aria-label="Adjustable rough robot model. Drag to rotate and pinch to zoom." tabIndex={0} className="w-full rounded-lg border bg-slate-100" style={{touchAction:'none',maxHeight:460}} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);pointers.current.set(e.pointerId,[e.clientX,e.clientY]);}} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end} onKeyDown={e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-'].includes(e.key)){e.preventDefault();if(e.key==='+')zoom(1.15);else if(e.key==='-')zoom(1/1.15);else setCamera(c=>({...c,yaw:c.yaw+(e.key==='ArrowLeft'?-10:e.key==='ArrowRight'?10:0),pitch:Math.max(-85,Math.min(89,c.pitch+(e.key==='ArrowUp'?10:e.key==='ArrowDown'?-10:0)))}));}}}>
 <path d="M30 375H570M300 340V405" stroke="#cbd5e1"/><text x="12" y="405" fontSize="12" fill="#475569">Drag to rotate · Pinch or scroll to zoom</text>{projected.map(face=><polygon key={face.id} points={face.points.map(p=>`${p[0]},${p[1]}`).join(' ')} fill={face.color} stroke={face.partId===selected?'#4f46e5':'#1e293b'} strokeWidth={face.partId===selected?1.8:0.5} style={{filter:`brightness(${face.shade})`}} onClick={()=>onSelect(face.partId)}/>)}
 </svg><div className="flex flex-wrap items-center gap-2"><button type="button" onClick={()=>zoom(1.2)} className="min-h-11 rounded-lg border px-3">Zoom in</button><button type="button" onClick={()=>zoom(1/1.2)} className="min-h-11 rounded-lg border px-3">Zoom out</button><button type="button" onClick={()=>{preset(-35,25);setExplode(0);}} className="min-h-11 rounded-lg border px-3">Reset view</button><label className="flex min-h-11 items-center gap-2">Pull apart <input type="range" min="0" max="100" value={explode} onChange={e=>setExplode(Number(e.target.value))}/></label></div></div>;
}
