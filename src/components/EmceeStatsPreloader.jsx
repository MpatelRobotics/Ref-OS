import React,{useEffect,useRef,useState} from 'react';
import {eliminationStatsTeams} from '../emceeStatsCache.js';
import {preloadEmceeTeamStats} from '../emceeStats.js';
export default function EmceeStatsPreloader({eventId,code='',teams=[],matches={},refreshSignal=0,onRefresh}) {
 const [state,setState]=useState({loading:true,ready:0,total:0,failed:0});
 const previousRefresh=useRef(refreshSignal);
 const ordered=eliminationStatsTeams(teams,matches),rosterKey=[...ordered].sort().join(','),orderKey=ordered.join(',');
 useEffect(()=>{const explicitRefresh=previousRefresh.current!==refreshSignal;previousRefresh.current=refreshSignal;const controller=new AbortController();if(!ordered.length||!code){setState({loading:false,ready:0,total:0,failed:0});return;}void preloadEmceeTeamStats(eventId,ordered,{code,refresh:explicitRefresh,signal:controller.signal,onProgress:next=>{if(!controller.signal.aborted)setState(next);}});return()=>controller.abort();},[eventId,code,rosterKey,orderKey,refreshSignal]);
 return <div className="mt-2 flex flex-wrap items-center gap-2 text-xs"><span role="status">{!code?'Link a VEX event to preload Emcee stats.':`${state.loading?'Preloading Emcee stats':'Saved Emcee stats'}: ${state.ready}/${state.total}`}{state.failed?` · ${state.failed} unavailable`:''}</span><button type="button" disabled={state.loading||!code||!ordered.length} onClick={onRefresh} className="min-h-11 rounded-lg border px-3 font-semibold disabled:opacity-50">Refresh Emcee stats</button></div>;
}
