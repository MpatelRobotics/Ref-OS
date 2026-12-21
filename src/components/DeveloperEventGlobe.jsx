import React,{useEffect,useRef,useState} from 'react';
import {projectGlobe,eventMapColors,mapEventStatus} from '../developerEventMap.js';
function landDots(data){
 const polygons=data.features.flatMap(f=>f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.type==='MultiPolygon'?f.geometry.coordinates:[]).map(rings=>({rings,box:[Math.min(...rings[0].map(p=>p[0])),Math.min(...rings[0].map(p=>p[1])),Math.max(...rings[0].map(p=>p[0])),Math.max(...rings[0].map(p=>p[1]))]}));
 const inside=(x,y,ring)=>{let result=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const a=ring[i],b=ring[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])result=!result;}return result;};
 const dots=[];for(let lat=-78;lat<=81;lat+=2.5)for(let lon=-180;lon<180;lon+=2.5){if(polygons.some(({rings,box:b})=>lon>=b[0]&&lon<=b[2]&&lat>=b[1]&&lat<=b[3]&&inside(lon,lat,rings[0])&&!rings.slice(1).some(r=>inside(lon,lat,r))))dots.push([lat,lon]);}return dots;
}
let dotsPromise;
const loadDots=()=>dotsPromise||(dotsPromise=fetch('/maps/natural-earth-land.geojson').then(r=>{if(!r.ok)throw Error('Could not load globe geography.');return r.json();}).then(landDots).catch(error=>{dotsPromise=null;throw error;}));
export default function DeveloperEventGlobe({groups,selected,onSelect}){
 const canvas=useRef(null),hits=useRef([]),pointers=useRef(new Map()),gesture=useRef(null);
 const [size,setSize]=useState(500),[dots,setDots]=useState([]),[error,setError]=useState('');
 const [camera,setCamera]=useState({lat:25,lon:-90,zoom:1});
 useEffect(()=>{let active=true;loadDots().then(d=>{if(active)setDots(d);}).catch(e=>{if(active)setError(e.message);});return()=>{active=false;};},[]);
 useEffect(()=>{const observer=new ResizeObserver(entries=>setSize(entries[0].contentRect.width));observer.observe(canvas.current.parentElement);return()=>observer.disconnect();},[]);
 useEffect(()=>{if(selected)setCamera(c=>({...c,lat:selected.latitude,lon:selected.longitude}));},[selected]);
 useEffect(()=>{
  const el=canvas.current,w=size,h=440,ratio=Math.min(window.devicePixelRatio||1,2);el.width=w*ratio;el.height=h*ratio;const ctx=el.getContext('2d');ctx.scale(ratio,ratio);ctx.clearRect(0,0,w,h);
  const cx=w/2,cy=h/2,r=Math.min(w,h)*0.41*camera.zoom;
  const glow=ctx.createRadialGradient(cx,cy,r*.85,cx,cy,r*1.14);glow.addColorStop(0,'#172d52');glow.addColorStop(.7,'#152b4a');glow.addColorStop(1,'#030817');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
  ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);const ocean=ctx.createRadialGradient(cx-r*.3,cy-r*.3,0,cx,cy,r);ocean.addColorStop(0,'#111e36');ocean.addColorStop(1,'#040915');ctx.fillStyle=ocean;ctx.fill();ctx.strokeStyle='#345074';ctx.stroke();
  for(const [lat,lon] of dots){const p=projectGlobe(lat,lon,camera.lat,camera.lon);if(p.z<=0)continue;ctx.globalAlpha=.25+.65*p.z;ctx.fillStyle='#7594c7';ctx.beginPath();ctx.arc(cx+p.x*r,cy-p.y*r,Math.max(.7,1.1*camera.zoom),0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;
  hits.current=[];for(const group of groups){const p=projectGlobe(group.latitude,group.longitude,camera.lat,camera.lon);if(p.z<=0)continue;const x=cx+p.x*r,y=cy-p.y*r,color=eventMapColors[mapEventStatus(group.events[0])];ctx.beginPath();ctx.arc(x,y,10,0,Math.PI*2);ctx.strokeStyle=color;ctx.lineWidth=2;ctx.stroke();ctx.beginPath();ctx.arc(x,y,4,0,Math.PI*2);ctx.fillStyle='#e2e8f0';ctx.fill();if(group.events.length>1){ctx.fillStyle='white';ctx.font='bold 12px sans-serif';ctx.fillText(String(group.events.length),x+12,y-8);}hits.current.push({...group,x,y});}
 },[camera,size,dots,groups]);
 const zoom=amount=>setCamera(c=>({...c,zoom:Math.max(.7,Math.min(3,c.zoom+amount))}));
 const begin=e=>{e.currentTarget.setPointerCapture(e.pointerId);pointers.current.set(e.pointerId,{x:e.clientX,y:e.clientY});gesture.current={x:e.clientX,y:e.clientY,moved:false};};
 const move=e=>{if(!pointers.current.has(e.pointerId))return;const old=pointers.current.get(e.pointerId),other=[...pointers.current.entries()].find(([id])=>id!==e.pointerId)?.[1];pointers.current.set(e.pointerId,{x:e.clientX,y:e.clientY});if(other){const before=Math.hypot(old.x-other.x,old.y-other.y),after=Math.hypot(e.clientX-other.x,e.clientY-other.y);zoom((after-before)/150);}else{setCamera(c=>({...c,lon:c.lon-(e.clientX-old.x)*.35,lat:Math.max(-85,Math.min(85,c.lat+(e.clientY-old.y)*.35))}));}if(gesture.current&&Math.hypot(e.clientX-gesture.current.x,e.clientY-gesture.current.y)>5)gesture.current.moved=true;};
 const end=e=>{if(gesture.current&&!gesture.current.moved&&pointers.current.size===1){const rect=e.currentTarget.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;const hit=hits.current.filter(p=>Math.hypot(x-p.x,y-p.y)<22).sort((a,b)=>Math.hypot(x-a.x,y-a.y)-Math.hypot(x-b.x,y-b.y))[0];if(hit)onSelect(hit.events[0].id);}pointers.current.delete(e.pointerId);};
 const button='min-h-11 min-w-11 rounded-lg border border-slate-600 bg-slate-900 px-3 text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-300';
 return <div className="relative overflow-hidden rounded-xl bg-[#030817] text-white">
  <canvas ref={canvas} role="img" aria-label="Interactive globe of REF-OS events. Drag to rotate, pinch to zoom, or use the buttons and event list." style={{width:'100%',height:440,touchAction:'none'}} onPointerDown={begin} onPointerMove={move} onPointerUp={end} onPointerCancel={e=>pointers.current.delete(e.pointerId)}/>
  <div className="absolute right-3 top-3 flex gap-2"><button className={button} onClick={()=>zoom(.2)} aria-label="Globe zoom in">+</button><button className={button} onClick={()=>zoom(-.2)} aria-label="Globe zoom out">-</button></div>
  <div className="absolute bottom-8 left-3 right-3 flex flex-wrap justify-center gap-2"><button className={button} onClick={()=>setCamera(c=>({...c,lon:c.lon-25}))}>West</button><button className={button} onClick={()=>setCamera(c=>({...c,lon:c.lon+25}))}>East</button><button className={button} onClick={()=>setCamera(c=>({...c,lat:Math.min(85,c.lat+20)}))}>North</button><button className={button} onClick={()=>setCamera(c=>({...c,lat:Math.max(-85,c.lat-20)}))}>South</button><button className={button} onClick={()=>setCamera({lat:25,lon:-90,zoom:1})}>Reset globe</button></div>
  <a href="https://www.naturalearthdata.com/" target="_blank" rel="noreferrer" className="absolute bottom-1 right-3 text-xs underline text-slate-300">Made with Natural Earth</a>
  {error&&<p role="alert" className="absolute top-16 left-3 right-3 bg-slate-900 p-2 text-sm">{error} Event markers and the event list still work.</p>}
 </div>;
}
