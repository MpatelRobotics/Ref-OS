import React, { useEffect, useState } from "react";
import { X, Server, Cloud, RefreshCw, Download, Upload, Wifi, AlertTriangle } from "lucide-react";
import { getSyncConfig, setSyncConfig, normalizeServerUrl, mixedContentProblem, DEFAULT_VENUE_URL } from "../../sync/syncConfig";
import VenueServerAccess from "../VenueServerAccess.jsx";
import * as venueSync from "../../sync/venueSync";

// Admin/Developer panel: choose Cloud or Local Venue Server for THIS device, test the venue
// server, see sync status, sync now, and export venue data. Referees only see a small badge.
const STATE_LABEL = { idle: "Idle", syncing: "Syncing", offline: "Offline", error: "Error" };
const ago = (ts) => {
  if (!ts) return "Never";
  const s = Math.round((Date.now() - ts) / 1000);
  if (s < 5) return "Just now";
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.round(s / 60)}m ago`;
  return new Date(ts).toLocaleString();
};

export default function SyncStatusModal({ eventId, eventName = "", onClose }) {
  const [cfg, setCfg] = useState(getSyncConfig);
  const [urlInput, setUrlInput] = useState(() => getSyncConfig().serverUrl || DEFAULT_VENUE_URL);
  const [urlError, setUrlError] = useState("");
  const [status, setStatus] = useState(venueSync.getStatus);
  const [test, setTest] = useState(null);
  const [busy, setBusy] = useState("");
  const [notice, setNotice] = useState("");
  const [uploadReport,setUploadReport]=useState(null);
  const venue = cfg.mode === "venue";

  useEffect(() => venueSync.onStatus(setStatus), []);
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const applyUrl = () => {
    const checked = normalizeServerUrl(urlInput);
    if (checked.error) { setUrlError(checked.error); return null; }
    setUrlError("");
    setUrlInput(checked.url);
    return checked.url;
  };

  const chooseMode = async (mode) => {
    if (mode === cfg.mode) return;
    if (mode === "venue") {
      const url = applyUrl();
      if (!url) return;
      if(mixedContentProblem(url)){setUrlError("Open the venue address in a new tab first, then sign in there. This secure website cannot connect directly to an unsecured local server.");return;}
      setBusy("test");
      const result=await venueSync.testConnection(url);setTest(result);setBusy("");
      if(!result.ok){setUrlError(result.error);return;}
      try { sessionStorage.setItem("refosOpenSyncStatus", "1"); } catch {}
      setCfg(setSyncConfig({ mode: "venue", serverUrl: url, source: "user" }));
      return;
    }
    const summary = await venueSync.localVenueSummary(eventId);
    if ((summary.pending || summary.records) && !confirm(
      `Switch this device to Cloud?\n\nUse Upload Venue Data to Cloud first and check its results. Switching modes alone does not upload records.` +
      `${summary.pending ? `\n• ${summary.pending} change(s) from this device have not reached the venue server yet.` : ""}` +
      `${summary.records ? `\n• This device has ${summary.records} venue record(s). Any records not uploaded remain local.` : ""}` +
      `\n\nNothing is deleted: it stays on this device and on the venue server, and reappears if you switch back. Use Export Venue Data first if you need a copy.`
    )) return;
    try { sessionStorage.setItem("refosOpenSyncStatus", "1"); } catch {}
    setCfg(setSyncConfig({ mode: "cloud", source: "user" }));
  };

  const saveUrl = () => {
    const url = applyUrl();
    if (!url || url === cfg.serverUrl) return;
    if(status.pending){setUrlError("There are changes waiting for the current server. Sync or export them before changing the server address.");return;}
    setTest(null);
    setCfg(setSyncConfig({ serverUrl: url, source: "user" }));
    setNotice("Server address saved.");
  };

  const runTest = async () => {
    const url = applyUrl();
    if (!url) return;
    setBusy("test");
    setTest(await venueSync.testConnection(url));
    setBusy("");
  };

  const runSync = async () => {
    setBusy("sync");
    const ok = await venueSync.syncNow(eventId);
    setNotice(ok ? "Sync complete." : "Sync did not complete. See the status below.");
    setBusy("");
  };

  const runExport = async () => {
    setBusy("export");
    try {
      const result = await venueSync.exportVenueData(eventId);
      const blob = new Blob([JSON.stringify(result.data, null, 2)], { type: "application/json" });
      const link = document.createElement("a");
      const stamp = new Date().toISOString().replace(/[:.]/g, "-");
      link.href = URL.createObjectURL(blob);
      link.download = `refos-venue-${eventId}-${result.source}-${stamp}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(link.href), 5000);
      setNotice(result.source === "venue-server" ? "Exported the venue server's data for this event." : "The venue server was unreachable, so this device's copy was exported.");
    } catch (error) {
      setNotice(error?.message || "Export failed.");
    } finally {
      setBusy("");
    }
  };

  const runUpload=async()=>{
    if(!confirm(`Upload venue records for ${eventName||'this event'} to Cloud?\n\nHave volunteers finish saving and sync their devices first. Keep this page open. Cloud conflicts will be reported, not overwritten. This does not change anyone’s sync mode.`))return;
    setBusy('upload');setUploadReport(null);setNotice('Connecting to the venue server and Cloud…');
    try{
      const report=await venueSync.uploadToCloud(eventId,(done,total)=>setNotice(`Checking record ${done} of ${total}…`));
      setUploadReport(report);
      setNotice(report.issues.length?'Some records need attention. Stay in Venue mode and review the results.':'Upload complete for this snapshot. Repeating the upload is safe. Switch staff to Cloud together after all devices have finished saving.');
    }catch(error){setNotice(error?.message||'Upload failed. Venue data was kept; reconnect and retry.');}
    finally{setBusy('');}
  };

  const connected = test ? test.ok : status.connected;
  const latency = test?.ok ? test.latencyMs : status.latencyMs;
  const mixed = mixedContentProblem(urlInput);
  const row = (label, value, tone = "") => (
    <div className="flex items-center justify-between gap-3 py-1.5 border-b border-slate-100 dark:border-slate-700 last:border-0">
      <span className="text-slate-500 dark:text-slate-400">{label}</span>
      <b className={`text-right ${tone}`}>{value}</b>
    </div>
  );

  return (
    <div className="fixed inset-0 z-[70] bg-black/40 flex items-end sm:items-center justify-center" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-labelledby="sync-status-title"
        className="bg-white dark:bg-slate-800 w-full sm:max-w-lg rounded-t-2xl sm:rounded-2xl max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 bg-white dark:bg-slate-800 px-4 py-3 flex items-center justify-between border-b border-slate-200 dark:border-slate-700">
          <div>
            <h2 id="sync-status-title" className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2"><Server size={18} /> Sync &amp; Venue Server</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">This device only{eventName ? ` · ${eventName}` : ""}</p>
          </div>
          <button onClick={onClose} aria-label="Close" className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-100"><X size={22} /></button>
        </div>

        <div className="p-4 space-y-4 text-sm" style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}>
          <fieldset>
            <legend className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-2">Sync mode</legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[
                { mode: "cloud", title: "Cloud", detail: "Supabase (default)", Icon: Cloud },
                { mode: "venue", title: "Local Venue Server", detail: "Venue network", Icon: Server },
              ].map(({ mode, title, detail, Icon }) => (
                <button key={mode} type="button" role="radio" aria-checked={cfg.mode === mode} disabled={!!busy} onClick={() => chooseMode(mode)}
                  className={`rounded-xl border p-3 text-left flex items-center gap-3 ${cfg.mode === mode ? "border-blue-500 bg-blue-50 dark:border-blue-400 dark:bg-blue-950/30" : "border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-700"}`}>
                  <span className={`h-5 w-5 rounded-full border-2 grid place-items-center shrink-0 ${cfg.mode === mode ? "border-blue-600" : "border-slate-300 dark:border-slate-500"}`}>{cfg.mode === mode && <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />}</span>
                  <Icon size={18} className="shrink-0 text-slate-500" />
                  <span className="min-w-0"><span className="block font-bold text-slate-900 dark:text-slate-100">{title}</span><span className="block text-xs text-slate-500 dark:text-slate-400">{detail}</span></span>
                </button>
              ))}
            </div>
          </fieldset>

          {window.refosTmDesktop?.openVenueServer && <VenueServerAccess/>}
          <div className="rounded-xl border border-blue-200 bg-blue-50 p-3 text-sm dark:border-blue-800 dark:bg-blue-950/30"><h3 className="font-bold">Set up local sharing</h3>
            <a href="https://apps.microsoft.com/detail/9PBVDZJLG8SP" target="_blank" rel="noopener noreferrer" className="mt-3 flex min-h-[48px] items-center justify-center rounded-xl bg-indigo-700 px-4 py-3 text-center font-semibold text-white hover:bg-indigo-800">Get Ref-OS Connect from Microsoft Store — Recommended for Windows</a>
            <p className="mt-2 text-sm">Includes TM Connect and Venue Server in one app. Open Manage Venue Server, then click Start Server.</p>
            <a href="https://github.com/MpatelRobotics/Ref-OS/releases/download/tm-connect-android/Ref-OS-TM-Connect.apk" download className="mt-2 flex min-h-[48px] items-center justify-center rounded-xl bg-indigo-700 px-4 py-3 font-semibold text-white hover:bg-indigo-800">Download Ref-OS Connect for Android</a>
            <ol className="mt-3 list-decimal space-y-3 pl-5">
              <li><b>Choose one host.</b> Download the Windows or Android app on the device that will host your event. On Android, open the downloaded APK and follow the installation prompts.</li>
              <li><b>Start sharing.</b> Open <b>Ref OS Venue Server</b> and tap <b>Start Server</b>. Keep the host powered on and connected to Wi-Fi. No command window or Node.js installation is needed.</li>
              <li><b>Connect each device.</b> Join the host’s Wi-Fi and scan the QR code in the Venue Server app. Or enter its address in <b>Server URL</b> below and tap <b>Open Ref OS at the venue address</b>. Sign in on each device.</li>
              <li><b>Check sharing.</b> Add a sample violation and confirm it appears on a second device, then tap <b>Check Readiness</b> in the host app.</li>
            </ol>
            <details className="mt-3"><summary className="min-h-[44px] cursor-pointer py-2 font-semibold">First-time setup &amp; offline details</summary><div className="space-y-2 pt-1">
              <p>The Windows and Android apps include everything needed to run the server. <a className="underline" href="/Ref-OS-Venue-Server.zip" download>Advanced: download the command-line ZIP instead</a> (requires Node.js 22.13 or newer).</p>
              <p>Sign in on each device while internet is available. Keep the host device awake.</p>
              <p>On Android, allow the server notification so you can see when sharing is running. Keep the host plugged in. Force-stopping the app or restarting Android stops sharing; reopen the app and tap Start Server. Export your data before uninstalling the host app.</p>
              <p>Local sharing covers violations, field logs, roster and presence. Other features still use the cloud.</p>
              <p>The host app lists connected devices and saves backups every 5 minutes while running. It keeps the latest 24 copies. Stop the server to restore a backup; the current data is backed up first. Copy or export backups off the host for extra protection.</p>
              <p>When internet returns, have staff finish saving, then use Upload Venue Data to Cloud below. Check its results before switching everyone back to Cloud. Keep an export as a backup.</p>
            </div></details>
          </div>
          <div>
            <label htmlFor="venue-url" className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">Server URL</label>
            <div className="mt-1 flex gap-2">
              <input id="venue-url" value={urlInput} onChange={(e) => { setUrlInput(e.target.value); setUrlError(""); setTest(null); }} onBlur={() => urlInput && applyUrl()}
                inputMode="url" autoCapitalize="off" autoCorrect="off" spellCheck={false} placeholder={DEFAULT_VENUE_URL}
                className="min-w-0 flex-1 px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              {venue && <button type="button" onClick={saveUrl} className="px-3 rounded-lg border border-slate-300 dark:border-slate-600 font-semibold">Save</button>}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">On every device, enter the same address shown on the host device’s Venue Server app, including http:// and the port (for example, http://192.168.1.50:8080). Use the host device’s IP address, not this device’s IP. Then tap Open Ref OS at the venue address below. If already using Local Venue Server, tap Save after changing this address.</p>
            {urlError && <p className="text-xs text-red-600 mt-1">{urlError}</p>}
            {!normalizeServerUrl(urlInput).error && <a className="mt-2 inline-flex min-h-[44px] items-center rounded-lg border border-blue-400 px-3 font-semibold" href={normalizeServerUrl(urlInput).url+"/?event="+encodeURIComponent(eventId)} target="_blank" rel="noopener noreferrer">Open Ref OS at the venue address</a>}
            <p className="mt-2 text-xs text-slate-500">If connection fails: keep the host awake, check the IP address and port, allow Node.js through the host firewall on your private event network, and ask venue IT whether Wi-Fi device isolation blocks devices from reaching each other. A guest network may separate devices.</p>
            {mixed && (
              <p className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-200 flex gap-2">
                <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                <span>This page is loaded over https, so the browser will block an http:// venue server. Open Ref OS from the venue server's own address instead (for example {urlInput}).</span>
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={runTest} disabled={!!busy} className="flex-1 min-w-[9rem] py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 font-semibold flex items-center justify-center gap-2 disabled:opacity-60">
              <Wifi size={16} /> {busy === "test" ? "Testing…" : "Test Connection"}
            </button>
            {venue && <button type="button" onClick={runSync} disabled={!!busy} className="flex-1 min-w-[9rem] py-2.5 rounded-lg bg-blue-600 text-white font-semibold flex items-center justify-center gap-2 disabled:opacity-60">
              <RefreshCw size={16} className={busy === "sync" ? "animate-spin" : ""} /> Sync Now
            </button>}
            {venue && <button type="button" onClick={runExport} disabled={!!busy} className="flex-1 min-w-[9rem] py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 font-semibold flex items-center justify-center gap-2 disabled:opacity-60">
              <Download size={16} /> {busy === "export" ? "Exporting…" : "Export Venue Data"}
            </button>}
          </div>
          {venue&&<button type="button" onClick={runUpload} disabled={!!busy} className="min-h-[44px] w-full py-2.5 rounded-lg bg-emerald-700 text-white font-semibold flex items-center justify-center gap-2 disabled:opacity-60"><Upload size={16}/>{busy==='upload'?'Uploading to Cloud…':'Upload Venue Data to Cloud'}</button>}
          {notice && <p role="status" className="text-sm text-slate-600 dark:text-slate-300">{notice}</p>}
          {uploadReport&&<section aria-label="Cloud upload results" className="rounded-xl border p-3 text-sm space-y-2">
            <p className="font-bold">{uploadReport.uploaded} uploaded · {uploadReport.unchanged} already uploaded · {uploadReport.skipped} existing roster entries kept</p>
            {!!uploadReport.issues.length&&<><p className="font-semibold text-red-700 dark:text-red-300">{uploadReport.issues.length} records need attention. Local records have been kept.</p><ul className="max-h-48 overflow-y-auto space-y-2">{uploadReport.issues.map((issue,index)=><li key={index} className="break-words">{issue.kind} · {issue.id}: {issue.message}</li>)}</ul></>}
          </section>}
          {test && !test.ok && <p className="text-xs text-red-600">{test.error}</p>}

          <div className={`rounded-xl border p-3 ${venue && connected === false ? "border-red-300 bg-red-50 dark:border-red-800 dark:bg-red-950/30" : "border-slate-200 dark:border-slate-700"}`}>
            {venue && connected === false && <p className="mb-2 font-bold text-red-700 dark:text-red-300">Venue server disconnected. Changes are kept on this device and sync when it returns.</p>}
            {row("Mode", venue ? "Local Venue Server" : "Cloud")}
            {row("Server", venue || test ? (urlInput || cfg.serverUrl) : "Supabase")}
            {row("Connection", connected === true ? "Connected" : connected === false ? "Disconnected" : "Not checked", connected === true ? "text-emerald-600" : connected === false ? "text-red-600" : "text-slate-500")}
            {row("Latency", latency != null ? `${latency} ms` : "—")}
            {venue && row("Sync status", STATE_LABEL[status.state] || status.state, status.state === "error" || status.state === "offline" ? "text-red-600" : "")}
            {venue && row("Pending changes", String(status.pending), status.pending ? "text-amber-600" : "")}
            {venue && row("Last successful sync", ago(status.lastSuccessAt))}
            {venue && status.rejected > 0 && row("Rejected changes", `${status.rejected} (kept in export)`, "text-red-600")}
            {test?.ok && row("Server version", `${test.version} · API v${test.apiVersion}`)}
            {venue && status.lastError && <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">Last error: {status.lastError}</p>}
          </div>

          <div className="text-[11px] text-slate-500 dark:text-slate-400 space-y-1">
            <p><b>Shared through the venue server:</b> violations (with photos kept on the venue server), field log entries (timeouts, field faults, replays, AWP checks, help requests, announcements), the volunteer roster, and who is online.</p>
            <p><b>Still needs Supabase / internet:</b> signing in, event setup and settings, access codes, Tournament Manager imports, teams and matches, judging, robot inspection photos, archive and deletion.</p>
            <p><b>Cloud copy:</b> an Admin can upload this event’s venue records and violation photos using Upload Venue Data to Cloud. Retries do not duplicate records; Cloud conflicts are kept for review. Run it separately for each event. Changes pending on another device are included only after that device syncs.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
