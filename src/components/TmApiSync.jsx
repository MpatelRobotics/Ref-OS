import {ANDROID_CONNECT_DOWNLOAD} from '../publicDownloads.js';
import {readTmConnection,saveTmConnection,forgetTmConnection} from '../tmSavedConnection.js';
import { isTmExtension, extensionTmRequest } from '../tmExtension.js';
import TmMultiServerSync from './TmMultiServerSync.jsx';
import React, { useEffect, useRef, useState } from 'react';
import { normalizeTmSnapshot } from '../tmSnapshot.js';
import { matchTmDivision } from '../tmDivisionMapping.js';
import { scopeTmFieldActivity } from '../tmFieldActivity.js';

export default function TmApiSync({ open, onClose, target, eventId = '', onFetch, onApply, onActivity, onPublishActivity, onDisconnect, robotsActive=false, program = 'v5', expectedCode = '', refosDivisions=[], refosDivisionId=0, savedDivisionMappings={}, onSaveDivisionMapping, onDiscoverDivisions }) {
  const [extension,setExtension]=useState(isTmExtension);
  useEffect(()=>{const update=()=>setExtension(isTmExtension());window.addEventListener('refos-tm-extension-ready',update);update();return()=>window.removeEventListener('refos-tm-extension-ready',update);},[]);
  const androidBrowser = /Android/i.test(navigator.userAgent);
  const androidDownload = ANDROID_CONNECT_DOWNLOAD;
  const desktop = Boolean(window.refosTmDesktop), mobile = Boolean(window.Capacitor?.isNativePlatform?.());
  const connectionScope=eventId || expectedCode;
  const [saved,setSaved]=useState(()=>Boolean(readTmConnection(connectionScope)));
  const [address, setAddress] = useState(()=>readTmConnection(connectionScope)?.address || (mobile ? '' : 'http://localhost:8080'));
  const [pairing, setPairing] = useState(''), [apiKey, setApiKey] = useState(()=>readTmConnection(connectionScope)?.apiKey || '');
  const [divisions, setDivisions] = useState([]), [division, setDivision] = useState('');
  const [remoteEvent, setRemoteEvent] = useState(null), [raw, setRaw] = useState(null), [session, setSession] = useState('');
  const [running, setRunning] = useState(false);
  const [multiple,setMultiple]=useState(false);
  useEffect(()=>{
    if(!open||!extension||running||readTmConnection(connectionScope))return;
    let active=true;
    extensionTmRequest('credentials').then(saved=>{
      if(active){if(saved.address)setAddress(saved.address);if(saved.apiKey)setApiKey(saved.apiKey);}
    }).catch(()=>{});
    return()=>{active=false;};
  },[open,extension,running,connectionScope]);

  useEffect(() => { window.refosTmDesktop?.setSyncActive(running).catch(() => {}); return () => { window.refosTmDesktop?.setSyncActive(false).catch(() => {}); }; }, [running]);
  const [connectionId, setConnectionId] = useState(''), [liveError, setLiveError] = useState('');
  const [busy, setBusy] = useState(false), [error, setError] = useState(''), [status, setStatus] = useState('');
  const alive = useRef(true), version = useRef(0), inFlight = useRef(false), hashes = useRef({});
  const lastActivity = useRef(null);
  const activeConnection = useRef('');
  const delayedSync = useRef(null);
  const reviewedEvent = useRef(null);
  const sourceDivision=useRef(refosDivisionId);
  const latest = useRef({ onFetch, onApply, onActivity, onPublishActivity, onDisconnect }); latest.current = { onFetch, onApply, onActivity, onPublishActivity, onDisconnect };
  useEffect(() => { alive.current = true; return () => {
    alive.current = false; version.current++;
    latest.current.onDisconnect?.(activeConnection.current, '').catch(() => {});
  }; }, []);
  let preview = null, previewError = '';
  try { if (raw) preview = normalizeTmSnapshot(raw, session === '' ? undefined : Number(session), program); }
  catch (e) { previewError = e.message; }
  const hasEliminations = Boolean(preview?.matches.some(match => ['r16', 'qf', 'sf', 'final'].includes(match.phase)));
  const syncInterval = hasEliminations ? 15000 : 30000;
  const mismatched = expectedCode && remoteEvent?.code && expectedCode.trim().toUpperCase() !== remoteEvent.code.trim().toUpperCase();
  const validPreview = preview && !mismatched && (!preview.sessions.length || preview.selectedSession != null);
  const stop = () => {
    const ticket = ++version.current; setRunning(false); setStatus('TM sync stopped.');
    if (lastActivity.current) {
      const value = { ...lastActivity.current, updatedAt: Date.now(), fieldSets: lastActivity.current.fieldSets.map(set => ({ ...set, connected: false })) };
      latest.current.onPublishActivity?.(value, () => alive.current && ticket === version.current,sourceDivision.current).catch(() => {});
    }
  };
  const reset = setter => value => { setter(value); setRaw(null); setRemoteEvent(null); setDivisions([]); setDivision(''); setSession(''); setError(''); hashes.current = {}; reviewedEvent.current = null; };
  const settings = () => ({ address: address.trim(), apiKey: apiKey.trim(), pairingCode: pairing.trim(), division: division === '' ? null : Number(division), liveFields: true });
  const load = async () => {
    const ticket = ++version.current;
    setBusy(true); setError(''); setRaw(null);
    try {
      const data = await latest.current.onFetch({ ...settings(), division: null, liveFields: false });
      if (!alive.current || ticket !== version.current) return;
      if (!data.event || typeof data.event.name !== 'string' || data.event.code != null && typeof data.event.code !== 'string' || !Array.isArray(data.divisions) || !data.divisions.length || data.divisions.some(d => !Number.isSafeInteger(d.id) || d.id < 1 || typeof d.name !== 'string')) throw Error('TM returned no valid event or divisions.');
      const mapped=matchTmDivision(data.divisions,refosDivisions,refosDivisionId,savedDivisionMappings);
      if (data.detectedAddress) setAddress(data.detectedAddress);
      if(!expectedCode || (data.event.code && expectedCode.trim().toUpperCase()===data.event.code.trim().toUpperCase()))setSaved(saveTmConnection(connectionScope,{address:data.detectedAddress || address,apiKey}));
      setRemoteEvent(data.event); setDivisions(data.divisions); setDivision(mapped?String(mapped.id):'');
      setStatus(mapped?`${mapped.reason}: ${data.divisions.find(d=>d.id===mapped.id).name}`:'Choose the TM division for the selected Ref OS division.');
    } catch (e) { if (alive.current && ticket === version.current) setError(e.message || 'Could not connect to TM.'); }
    finally { if (alive.current) setBusy(false); }
  };
  const review = async () => {
    if(refosDivisions.length>1 && !refosDivisionId){setError('Select a Ref OS division first, then connect its TM division.');return;}
    const ticket = ++version.current;
    setBusy(true); setError(''); setRaw(null);
    try {
      const data = await latest.current.onFetch({ ...settings(), liveFields: false });
      if (!alive.current || ticket !== version.current) return;
      normalizeTmSnapshot(data, undefined, program);
      await onSaveDivisionMapping?.(Number(division),data.divisions?.find(d=>d.id===Number(division))?.name || divisions.find(d=>d.id===Number(division))?.name);
      if (!alive.current || ticket !== version.current) return;
      sourceDivision.current=refosDivisionId; reviewedEvent.current = data.event.code || data.event.name; setRemoteEvent(data.event); setRaw(data); setSession('');
    } catch (e) { if (alive.current && ticket === version.current) setError(e.message || 'Could not review TM data.'); }
    finally { if (alive.current) setBusy(false); }
  };
  const apply = async (data, ticket) => {
    const current = () => alive.current && ticket === version.current;
    if (expectedCode && data.event?.code && expectedCode.trim().toUpperCase() !== data.event.code.trim().toUpperCase()) throw Error('TM is serving a different event code. Sync stopped.');
    if (reviewedEvent.current && reviewedEvent.current !== (data.event?.code || data.event?.name)) throw Error('TM is serving a different event from the reviewed snapshot. Sync stopped.');
    const snapshot = normalizeTmSnapshot(data, session === '' ? undefined : Number(session), program);
    if (snapshot.sessions.length && snapshot.selectedSession == null) throw Error('Choose the TM session to sync.');
    const applied = await latest.current.onApply(snapshot, { includeSchedule: true, refosDivisionId:sourceDivision.current, hashes: hashes.current, current });
    if (current()) { setRemoteEvent(data.event); setRaw(data); setStatus(applied || 'TM data checked; no changes.'); activeConnection.current = data.connectionId || ''; setConnectionId(data.connectionId || ''); setLiveError(data.fieldError || ''); }
  };
  delayedSync.current = async ticket => {
    inFlight.current = true;
    try { const data = await latest.current.onFetch({ ...settings(), forceScores: true }); if (alive.current && ticket === version.current) await apply(data, ticket); }
    catch (e) { if (alive.current && ticket === version.current) { setError(e.message || 'TM score sync failed.'); stop(); } }
    finally { inFlight.current = false; }
  };
  const start = async () => {
    if (!validPreview || inFlight.current) return;
    const ticket = ++version.current; inFlight.current = true;
    setBusy(true); setError('');
    try { const data = await latest.current.onFetch(settings()); if (alive.current && ticket === version.current) await apply(data, ticket); if (alive.current && ticket === version.current) { setRunning(true); onClose(); } }
    catch (e) { if (alive.current && ticket === version.current) setError(e.message || 'TM sync failed.'); }
    finally { inFlight.current = false; if (alive.current) setBusy(false); }
  };
  useEffect(() => {
    if (!running) return;
    const ticket = version.current;
    const timer = setInterval(async () => {
      if ((!desktop && document.hidden) || !navigator.onLine || inFlight.current) return;
      inFlight.current = true;
      try { const data = await latest.current.onFetch({ ...settings(), forceScores: true }); if (alive.current && ticket === version.current) await apply(data, ticket); }
      catch (e) { if (alive.current && ticket === version.current) { setError(e.message || 'TM sync failed.'); stop(); } }
      finally { inFlight.current = false; }
    }, syncInterval);
    return () => clearInterval(timer);
  }, [running, address, apiKey, pairing, division, session, expectedCode, syncInterval]);
  useEffect(() => {
    if (!running || !robotsActive) return;
    const ticket = version.current;
    const refresh = async () => {
      if (document.hidden || !navigator.onLine || inFlight.current) return;
      inFlight.current = true;
      try {
        const data = await latest.current.onFetch({ ...settings(), checkInOnly: true });
        if (!alive.current || ticket !== version.current) return;
        if (reviewedEvent.current !== (data.event?.code || data.event?.name)) throw Error('TM event changed. Reconnect TM.');
        await latest.current.onApply(normalizeTmSnapshot(data, undefined, program), { checkInOnly: true, refosDivisionId: sourceDivision.current, hashes: hashes.current, current: () => alive.current && ticket === version.current });
      } catch (e) { if (alive.current && ticket === version.current) setError(e.message || 'TM check-in refresh failed; retrying.'); }
      finally { inFlight.current = false; }
    };
    refresh();
    const timer = setInterval(refresh, 5000);
    return () => clearInterval(timer);
  }, [running, robotsActive, address, apiKey, division]);
  useEffect(() => {
    if (!running || !connectionId || !latest.current.onActivity) return;
    let active = true, pending = false, previous = '', publishedAt = 0;
    const observed = new Map(), scoreTimers = new Set();
    const ticket = version.current;
    const current = () => active && alive.current && ticket === version.current;
    const poll = async () => {
      if (!current() || pending || (!desktop && document.hidden) || !navigator.onLine) return;
      pending = true;
      try {
        const data = await latest.current.onActivity(connectionId, pairing.trim());
        if (!current()) return;
        const fieldSets = scopeTmFieldActivity(data, Number(division), preview?.selectedSession);
        for (const set of fieldSets) for (const field of set.fields) {
          const key = `${set.id}:${field.id}`;
          const playing = set.connected && field.status === 'playing' && field.match ? JSON.stringify(field.match) : '';
          if (playing && observed.get(key) !== playing) {
            const refresh = () => {
              scoreTimers.delete(timer);
              if (!current()) return;
              if (inFlight.current || !navigator.onLine) { timer = setTimeout(refresh, 1000); scoreTimers.add(timer); return; }
              delayedSync.current(ticket);
            };
            let timer = setTimeout(refresh, 30000); scoreTimers.add(timer);
          }
          observed.set(key, playing);
        }
        const fingerprint = JSON.stringify(fieldSets);
        if (fingerprint !== previous || Date.now() - publishedAt >= 30000) {
          await latest.current.onPublishActivity?.({ fieldSets, updatedAt: Date.now(), source: 'TM WebSocket' }, current,sourceDivision.current);
          if (current()) { lastActivity.current = { fieldSets, updatedAt: Date.now(), source: 'TM WebSocket' }; previous = fingerprint; publishedAt = Date.now(); setLiveError(''); }
        }
      } catch {
        if (current()) {
          setLiveError('Live fields are disconnected; score and ranking sync continues.');
          if (lastActivity.current) {
            const fieldSets = lastActivity.current.fieldSets.map(set => ({ ...set, connected: false }));
            const fingerprint = JSON.stringify(fieldSets);
            if (fingerprint !== previous) {
              try { await latest.current.onPublishActivity?.({ fieldSets, updatedAt: Date.now(), source: 'TM WebSocket' }, current,sourceDivision.current); if (current()) previous = fingerprint; } catch { /* Shared snapshot expires if Cloud is unavailable. */ }
            }
          }
        }
      }
      finally { pending = false; }
    };
    poll(); const timer = setInterval(poll, 1000);
    return () => { active = false; clearInterval(timer); for (const scoreTimer of scoreTimers) clearTimeout(scoreTimer); latest.current.onDisconnect?.(connectionId, pairing.trim()).catch(() => {}); };
  }, [running, connectionId, pairing, division, preview?.selectedSession]);
  const inputClass = 'w-full min-h-[44px] rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2';
  const buttonClass = 'min-h-[44px] rounded-lg border border-slate-300 dark:border-slate-600 px-3 py-2 font-semibold disabled:opacity-50';
  if(multiple)return <TmMultiServerSync connectionScope={connectionScope} program={program} open={open} onClose={onClose} onExit={()=>setMultiple(false)} robotsActive={robotsActive} initialAddress={address} initialApiKey={apiKey} onDiscoverDivisions={onDiscoverDivisions} refosDivisions={refosDivisions} expectedCode={expectedCode} onFetch={onFetch} onApply={onApply} onActivity={onActivity} onPublishActivity={onPublishActivity} onDisconnect={onDisconnect}/>;
  return <>
    {(running || status || error) && <div role="status" className="mx-4 mb-[calc(100px+env(safe-area-inset-bottom))] sm:mb-4 rounded-lg border border-blue-200 p-3 text-sm flex flex-wrap items-center gap-2"><span className="flex-1">{running ? `TM sync active · every ${hasEliminations ? '15' : '30'} seconds` : 'TM sync inactive'}{error ? ` · ${error}` : status ? ` · ${status}` : ''}{liveError && ` · ${liveError}`}</span>{running && <button className={buttonClass} onClick={stop}>Stop TM sync</button>}</div>}
    {open && <div className="fixed inset-0 z-[60] bg-black/40 p-3 flex items-center justify-center"><section role="dialog" aria-modal="true" aria-label="Tournament Manager API sync" className="w-full max-w-xl max-h-[90dvh] overflow-y-auto rounded-xl bg-white dark:bg-slate-800 p-4 space-y-4">
      <div className="flex items-center justify-between gap-3"><h2 className="text-lg font-bold">Tournament Manager API <span className="text-sm text-amber-700 dark:text-amber-300">Experimental</span></h2><button className={buttonClass} onClick={onClose}>Close</button></div>
      <p className="text-sm">Target: {target}. {desktop ? 'Connect this computer to the TM network, then enter the TM address and event key below.' : extension ? 'Connect this computer to the TM network. Allow the TM address in the Ref OS extension, then enter it below.' : mobile ? 'Connect this device to the event Wi-Fi, then enter the TM address and event key.' : 'Use your installed Ref-OS Connect app on the TM network, or the Chrome extension below.'} Other users receive the synced data through Ref OS Cloud.</p>
      <div className="rounded-lg border p-3 text-sm space-y-2">{extension && <p className="font-semibold">Chrome TM extension connected · live field updates supported.</p>}{(desktop||mobile||extension)&&<p>In TM, open Tools, Options, then Web Publishing. Enable Local TM API and copy the event API key.</p>}{!desktop && !mobile && (androidBrowser ? <>{androidDownload ? <a href={androidDownload} className="inline-flex w-full min-h-[48px] items-center justify-center rounded-lg bg-red-700 px-4 py-3 text-center font-semibold text-white no-underline shadow-sm hover:bg-red-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600">Download Ref-OS Connect for Android</a> : <p>Android connector download is being prepared.</p>}<p>Install the APK on one Android device on the TM network. Open Ref-OS / TM Connect to sign in and sync TM, or choose Manage Venue Server to host local sharing. Keep the app open while syncing.</p></> : <><p>Open Ref-OS Connect. Ref OS opens automatically; sign in and select this event to connect to TM. You can access Venue Server from the main menu or within the event for local sharing. No commands or Node.js installation needed.</p></>)}{!desktop && !mobile && !androidBrowser && <details className="rounded-lg border p-3"><summary className="min-h-[44px] cursor-pointer font-semibold flex items-center">Backup option: Chrome extension</summary><div className="mt-3 space-y-3"><p><a href="https://chromewebstore.google.com/detail/ref-os-tm-connect/ogalchmjeaogmnakmcfbfhbdpdpmdfdl" target="_blank" rel="noopener noreferrer" className="flex w-full min-h-[48px] items-center justify-center rounded-lg border border-slate-300 dark:border-slate-600 px-4 py-3 text-center font-semibold no-underline hover:bg-slate-100 dark:hover:bg-slate-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600">Install Chrome Extension</a></p><ol className="list-decimal pl-6 space-y-3"><li>In Google Chrome, click <b>Install Chrome Extension</b> above. On the Chrome Web Store page, click <b>Add to Chrome</b>, then <b>Add extension</b>.</li><li>Click the puzzle-piece icon near the top-right of Chrome, then click <b>Ref OS TM Connect</b>. Enter your TM server address and event API key, then click <b>Save TM connection</b>. Click <b>Allow</b> if Chrome asks for permission.</li><li>Return to this Ref OS page and click Chrome’s reload button. Your saved TM server address and event API key will appear below automatically.</li></ol><p>Chrome will automatically install future approved updates. If you previously installed the ZIP version, remove that copy from Chrome’s extension settings and install the store version once.</p><p className="text-sm">Using a school-managed computer? You may need your school’s IT staff to approve the extension.</p></div></details>}<p>The connecting device needs access to TM and the internet. Other users receive updates through Ref OS Cloud.</p></div>
      {(desktop||mobile||extension)&&<>
      {<button className={buttonClass} disabled={busy||running||(!desktop&&!mobile&&!extension)} onClick={()=>setMultiple(true)}>Sync both TM divisions</button>}
      <fieldset disabled={busy || running} className="space-y-3 disabled:opacity-70">
        <label className="block">TM server address<input placeholder="192.168.1.238 or 192.168.1.238:8080" aria-describedby="tm-address-help" className={inputClass} value={address} onChange={e => reset(setAddress)(e.target.value)} autoComplete="off" autoCapitalize="none" spellCheck={false} /></label><p id="tm-address-help" className="text-sm">In the Windows or mobile Connect app, enter just the IP to check common TM ports automatically. A full address or IP:port uses exactly what you enter. The Chrome extension needs the exact address saved in its settings.</p>

        <label className="block">Event TM API key<input className={inputClass} type="password" value={apiKey} onChange={e => reset(setApiKey)(e.target.value)} autoComplete="off" autoCapitalize="none" spellCheck={false} /></label>
        <p className="text-sm text-slate-500">After a successful connection, the TM address and API key are saved on this device for this event.</p>
        {saved && <button disabled={busy||running} type="button" className="min-h-11 rounded-lg border px-3" onClick={()=>{forgetTmConnection(connectionScope);setSaved(false);reset(setApiKey)('');setAddress(mobile?'':'http://localhost:8080');}}>Forget saved TM connection</button>}
        <button className={buttonClass} disabled={(!desktop && !mobile && !extension) || !apiKey.trim() || !address.trim()} onClick={load}>Connect to TM</button>
        {remoteEvent && <p className="text-sm">Connected event: <b>{remoteEvent.name}</b>{remoteEvent.code && ` · ${remoteEvent.code}`}</p>}
        {!!divisions.length && <><p className="text-sm">Ref OS division: <b>{refosDivisions.find(d=>Number(d.id)===Number(refosDivisionId))?.name || 'Current event'}</b>. Review confirms this mapping.</p><label className="block">TM division<select className={inputClass} value={division} onChange={e => { setDivision(e.target.value); setRaw(null); setSession(''); hashes.current = {}; }}><option value="">Choose a division</option>{divisions.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}</select></label><button className={buttonClass} disabled={!division} onClick={review}>Review TM data</button></>}
        {preview && <><p className="text-sm">Missing matches are added automatically. Live fields show TM's assigned match and start/stop events in Matches for all event users. Sync teams, qualification rankings, skills, and scores. Scores only update matches with matching round, number, and teams. Existing fields and team assignments are kept. Empty lists do not clear data.</p>
          {preview.sessions.length > 1 && <label className="block">TM session<select className={inputClass} value={session} onChange={e => { setSession(e.target.value); hashes.current = {}; }}><option value="">Choose a TM session</option>{preview.sessions.map(id => <option key={id} value={id}>TM session {id}</option>)}</select></label>}
          <p className="text-sm">{preview.teams.length} teams · {preview.matches.length} matches · {preview.scores.length} scored matches · {preview.rankings.length} rankings · {preview.skills.length} skills results</p>
          <p className="text-sm font-semibold">Qualification rankings: {preview.rankingDiagnostics?.accepted??preview.rankings.length} accepted of {preview.rankingDiagnostics?.received??preview.rankings.length} received from TM{preview.rankingSource==='TM local standings'?' local standings':''}.</p>
          {preview.warnings.map(w => <p key={w} className="text-sm text-amber-700 dark:text-amber-300">{w}</p>)}
        </>}
      </fieldset>
      {(error || previewError || mismatched) && <p role="alert" className="text-sm text-red-700 dark:text-red-300">{error || previewError || 'TM event code differs from this Ref OS event. Check that the correct TM event is open.'}</p>}
      {busy && <p role="status">Working…</p>}
      {!running && <button className="w-full min-h-[44px] rounded-lg bg-red-700 text-white px-3 py-2 font-semibold disabled:opacity-50" disabled={!validPreview || busy} onClick={start}>Start TM syncing</button>}
      {running && <button className={buttonClass} onClick={stop}>Stop TM sync</button>}
      <p className="text-sm text-slate-500">{desktop ? 'Checks run every 15 seconds when elimination matches exist, otherwise every 30 seconds, including when minimized. Closing its window while syncing keeps it in the system tray. Choose Quit and stop syncing from the tray to exit.' : mobile ? 'Keep Ref OS open on the event Wi-Fi while syncing. Switching apps or locking your device can pause sync. On iPhone/iPad, allow Local Network access when prompted.' : extension ? 'Keep this Ref OS tab open on the TM network. Browser tabs that are hidden or suspended can pause data sync; closing the tab disconnects live fields.' : 'For Windows, use Ref-OS Connect from Microsoft Store (recommended), or use the Chrome extension as a backup. Android users can use the mobile app.'} Closing this dialog keeps sync running. Errors stop TM sync; leaving the event, signing out, or reloading clears the connection.</p>
      </>}
    </section></div>}
  </>;
}
