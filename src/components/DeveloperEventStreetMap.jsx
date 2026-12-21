import React,{useEffect,useRef,useState} from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {eventMapColors,mapEventStatus} from '../developerEventMap.js';
export default function DeveloperEventStreetMap({groups,selected,onSelect}){
 const host=useRef(null),map=useRef(null),layer=useRef(null),choose=useRef(onSelect),[tileError,setTileError]=useState(false);choose.current=onSelect;
 useEffect(()=>{
  const instance=L.map(host.current,{scrollWheelZoom:false,minZoom:2,maxZoom:18,worldCopyJump:true}).setView([25,-40],2);map.current=instance;layer.current=L.layerGroup().addTo(instance);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).on('tileerror',()=>setTileError(true)).addTo(instance);
  const observer=new ResizeObserver(()=>instance.invalidateSize());observer.observe(host.current);
  return()=>{observer.disconnect();instance.remove();map.current=null;};
 },[]);
 useEffect(()=>{
  layer.current.clearLayers();for(const group of groups){const color=eventMapColors[mapEventStatus(group.events[0])];const marker=L.marker([group.latitude,group.longitude],{title:group.events.map(e=>e.name).join('; '),keyboard:true,icon:L.divIcon({className:'refos-event-marker',iconSize:[44,44],iconAnchor:[22,22],html:`<span style="display:flex;width:36px;height:36px;align-items:center;justify-content:center;border-radius:50%;background:${color};color:white;border:3px solid white;box-shadow:0 2px 8px #0007;font-weight:bold">${group.events.length>1?group.events.length:'&bull;'}</span>`})});const tip=document.createElement('span');tip.textContent=group.events.map(e=>e.name).join(' / ');marker.bindTooltip(tip).on('click',()=>choose.current(group.events[0].id)).addTo(layer.current);}
  if(groups.length)map.current.fitBounds(groups.map(g=>[g.latitude,g.longitude]),{padding:[35,35],maxZoom:9,animate:false});
 },[groups]);
 useEffect(()=>{if(selected)map.current.setView([selected.latitude,selected.longitude],Math.max(map.current.getZoom(),11),{animate:false});},[selected]);
 return <div>{tileError&&<p role="status" className="mb-2 text-sm">Street tiles are unavailable. Event markers and the event list still work.</p>}<div ref={host} aria-label="Street map of REF-OS events" className="relative z-0 h-[440px] rounded-xl"/><button type="button" className="min-h-11 px-3 underline text-sm" onClick={()=>groups.length&&map.current.fitBounds(groups.map(g=>[g.latitude,g.longitude]),{padding:[35,35],maxZoom:9,animate:false})}>Show all mapped events</button></div>;
}
