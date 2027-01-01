import {PairedEventSettings} from "../PairedEvents.jsx";
import DivisionSetup from "../DivisionSetup.jsx";
import {validateDivisions} from "../../divisionConfiguration.js";
import EventLocationFields from '../EventLocationFields.jsx';
import { eventDirectoryLocation, eventLocationError } from '../../eventStateGroups.js';
import CountryTimezoneSelect from "../CountryTimezoneSelect.jsx";
import EventProgramChoice from "../EventProgramChoice.jsx";
import React, { useEffect, useMemo, useState, useRef } from "react";
import { ROBOT_PHOTO_SLOTS, normalizeRequiredRobotPhotos, normalizeRobotPhotoDisplay } from "../../robotPhotoRequirements";
import { CalendarDays, ImageOff, MapPin, Palette, RotateCcw, Save, Settings, X } from "lucide-react";
import { HEX_COLOR_RE, isHttpUrl, normalizeHexColor } from "../../eventProfiles.js";

// Field keys are the stored/internal identifiers. Only the display names change.
const FIELD_KEYS = ["Field 1", "Field 2", "Field 3"];

const inputClass = "mt-1 w-full rounded-xl border bg-white dark:bg-slate-900 px-3 py-3 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-300 dark:focus:ring-slate-600";
const inputBorder = (bad) => (bad ? "border-red-400 dark:border-red-500" : "border-slate-300 dark:border-slate-600");

function SectionTitle({ icon: Icon, children }) {
  return (
    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
      <Icon size={14} /> {children}
    </div>
  );
}

function FieldError({ children }) {
  if (!children) return null;
  return <p className="mt-1 text-xs font-semibold text-red-700 dark:text-red-300">{children}</p>;
}

export default function EventSettingsModal({ isDeveloper = false, signatureEvent = false, scheduleAccess = true, divisions = [], divisionId = 0, event, brand, eventTimezone = "", savedLocation, importedLocation, fieldNames = {}, requiredRobotPhotos, robotPhotoDisplay, onSave, onClose, eventFormat = "tournament", competitionProgram = "v5", fieldCount, scheduleFields = [], canConvertToLeague = false, onConvertToLeague }) {
  const [scheduleDraft,setScheduleDraft] = useState(scheduleAccess);
  const scheduleEdited = useRef(false);
  useEffect(()=>{if(!scheduleEdited.current)setScheduleDraft(scheduleAccess);},[scheduleAccess]);
  const [signatureDraft,setSignatureDraft] = useState(signatureEvent);
  const signatureEdited = useRef(false);
  useEffect(()=>{if(!signatureEdited.current)setSignatureDraft(signatureEvent);},[signatureEvent]);
  const locationBaseline = savedLocation || eventDirectoryLocation({id:event?.id,...importedLocation});
  const [locationDraft, setLocationDraft] = useState(null);
  const location = locationDraft || locationBaseline;
  const locationChanged = Boolean(locationDraft) && (
    location.country !== locationBaseline.country || location.state.trim() !== locationBaseline.state
  );
  const [timezone,setTimezone]=useState(eventTimezone);
  const timezoneEdited=useRef(false);
  const changeTimezone=zone=>{timezoneEdited.current=true;setTimezone(zone);};
  useEffect(()=>{if(!timezoneEdited.current)setTimezone(eventTimezone);},[eventTimezone]);
  const initialSetup = {quals:Number(event?.quals)||0,practice:Number(event?.practice)||0,bracket:Number(event?.bracket ?? 16),finalsBestOf:Number(event?.finalsBestOf ?? 3),competitionProgram};
  const [setup,setSetup]=useState(initialSetup);
  const setSetupField=(key,value)=>setSetup(current=>({...current,[key]:value}));


  const initialCount = fieldCount || (eventFormat === "league" ? 1 : 3);
  const [count,setCount] = useState(initialCount);
  const initialDivisions = useRef((divisions.length ? divisions : [{id:0,name:'Division 1'}]).map(row=>({...row,fieldCount:row.fieldCount || initialCount,fieldNames:row.fieldNames || Object.fromEntries(FIELD_KEYS.map(key=>[key,(!divisions.length || row.id===divisionId || divisions.length===1) ? fieldNames[key] || key : key]))}))).current;
  const [divisionDraft,setDivisionDraft] = useState(initialDivisions);

  const visibleFields = FIELD_KEYS.slice(0,count);
  const [photoDisplay,setPhotoDisplay]=useState(()=>normalizeRobotPhotoDisplay(robotPhotoDisplay));
  const initialPhotoDisplay=normalizeRobotPhotoDisplay(robotPhotoDisplay);
  const [photoRequirements, setPhotoRequirements] = useState(()=>normalizeRequiredRobotPhotos(requiredRobotPhotos));
  const initialPhotoRequirements = normalizeRequiredRobotPhotos(requiredRobotPhotos);
  const initial = useMemo(() => ({
    name: String(event?.name || brand?.name || "").trim(),
    shortName: String(brand?.shortName || event?.name || "").trim(),
    logoUrl: brand?.savedLogoUrl || "",
    accent: brand?.accent || "#2563EB",
    fields: Object.fromEntries(FIELD_KEYS.map((key) => [key, fieldNames[key] || key])),
  }), [event?.name, brand?.name, brand?.shortName, brand?.savedLogoUrl, brand?.accent, fieldNames["Field 1"], fieldNames["Field 2"], fieldNames["Field 3"]]);

  const [name, setName] = useState(initial.name);
  const [shortName, setShortName] = useState(initial.shortName);
  const [logoUrl, setLogoUrl] = useState(initial.logoUrl);
  const [uploadedLogo, setUploadedLogo] = useState(null);
  const [readingLogo, setReadingLogo] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [accentText, setAccentText] = useState(initial.accent);
  const [fields, setFields] = useState(initial.fields);
  const [removeLegacyLogo, setRemoveLegacyLogo] = useState(false);
  const [logoBroken, setLogoBroken] = useState(false);
  const [errors, setErrors] = useState({});
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => { setLogoBroken(false); }, [logoUrl, uploadedLogo, removeLegacyLogo]);

  const accent = normalizeHexColor(accentText);
  const legacyLogo = brand?.logoSource === "legacy" && !removeLegacyLogo;
  const cleanLogoUrl = logoUrl.trim();
  const previewLogo = uploadedLogo || (isHttpUrl(cleanLogoUrl)
    ? cleanLogoUrl
    : legacyLogo
      ? brand.logo
      : (brand?.logoSource === "saved" || brand?.logoSource === "legacy")
        ? (brand.highlander ? "/logo.svg" : "/refos-logo.svg")
        : brand?.logo || "/refos-logo.svg");
  const previewShort = shortName.trim() || name.trim() || "Event";

  const uploadLogo = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploadError("");
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setUploadError("Choose a PNG, JPG, or WebP image."); return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setUploadError("Choose an image smaller than 10 MB."); return;
    }
    setReadingLogo(true);
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      const scale = Math.min(1, 512 / Math.max(img.naturalWidth, img.naturalHeight));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      setUploadedLogo(canvas.toDataURL("image/png"));
      setLogoUrl("");
      setRemoveLegacyLogo(false);
    } catch {
      setUploadError("This image could not be opened. Try another image.");
    } finally {
      URL.revokeObjectURL(url);
      setReadingLogo(false);
    }
  };

  const validate = () => {
    const next = {};
    if(locationChanged) next.location=eventLocationError(location) || undefined;
    if(!next.location) delete next.location;
    if(timezone)try{new Intl.DateTimeFormat('en-US',{timeZone:timezone}).format();}catch{next.timezone="Choose a valid event timezone.";}
    const cleanName = name.trim();
    const cleanShort = shortName.trim();
    if (!cleanName) next.name = "Enter the event name.";
    else if (cleanName !== initial.name && cleanName.length > 100) next.name = "Keep the event name to 100 characters or fewer.";
    if (!cleanShort) next.shortName = "Enter a short name. It can match the event name.";
    else if (cleanShort !== initial.shortName && cleanShort.length > 40) next.shortName = "Keep the short name to 40 characters or fewer.";
    if (cleanLogoUrl && !isHttpUrl(cleanLogoUrl)) next.logoUrl = "Enter a full image address starting with http:// or https://, or leave it blank.";
    if (!HEX_COLOR_RE.test(accent)) next.accent = "Enter a 6 digit hex color, for example #D7212B.";
    const cleanedFields = Object.fromEntries(FIELD_KEYS.map((key) => [key, String(fields[key] || "").trim()]));
    FIELD_KEYS.forEach((key) => { if (!cleanedFields[key]) next[key] = `Enter a name for ${key}.`; });
    const lowered = FIELD_KEYS.map((key) => cleanedFields[key].toLowerCase()).filter(Boolean);
    if (!FIELD_KEYS.some((key) => next[key]) && new Set(lowered).size !== FIELD_KEYS.length) next.fields = "Each field needs a different name.";
    return { next, cleanName, cleanShort, cleanedFields };
  };

  const save = async () => {
    if (readingLogo || saving) return;
    const { next, cleanName, cleanShort, cleanedFields } = validate();
    let cleanedDivisions;
    const divisionsChanged = JSON.stringify(divisionDraft)!==JSON.stringify(initialDivisions);
    if (divisionsChanged) try { cleanedDivisions=validateDivisions(divisionDraft); } catch(error) {next.divisions=error.message;}

    setErrors(next);
    setSaveError("");
    if (Object.keys(next).length) return;
    const identityChanged = {
      shortName: cleanShort !== initial.shortName,
      logoUrl: cleanLogoUrl !== initial.logoUrl,
      accent: accent !== normalizeHexColor(initial.accent),
      removeLegacyLogo,
      uploadedLogo: uploadedLogo !== null,
    };
    const fieldsChanged = FIELD_KEYS.some((key) => cleanedFields[key] !== initial.fields[key]);
    const nameChanged = cleanName !== initial.name;
    const cleanSetup={...setup,quals:Number(setup.quals)||0,practice:Number(setup.practice)||0,bracket:['iq','air'].includes(setup.competitionProgram)?0:Number(setup.bracket),finalsBestOf:['iq','air'].includes(setup.competitionProgram)?1:Number(setup.finalsBestOf)};
    const setupChanged=Object.keys(initialSetup).some(key=>cleanSetup[key]!==initialSetup[key]);
    const photoDisplayChanged=Object.keys(photoDisplay).some(key=>photoDisplay[key]!==initialPhotoDisplay[key]);
    const photoRequirementsChanged = JSON.stringify(photoRequirements) !== JSON.stringify(initialPhotoRequirements);
    if (scheduleDraft===scheduleAccess && !(isDeveloper && signatureDraft!==signatureEvent) && !divisionsChanged && !locationChanged && !setupChanged && timezone===eventTimezone && count === initialCount && !nameChanged && !fieldsChanged && !photoRequirementsChanged && !photoDisplayChanged && !Object.values(identityChanged).some(Boolean)) { onClose(); return; }
    setSaving(true);
    try {
      await onSave({
        scheduleAccess:scheduleDraft!==scheduleAccess?scheduleDraft:null,
        divisions: divisionsChanged ? cleanedDivisions : null,
        signatureEvent:isDeveloper && signatureDraft!==signatureEvent ? signatureDraft : null,
        setup:setupChanged?cleanSetup:null,
        location:locationChanged?{country:location.country,state:location.state.trim()}:null,
        timezone: timezone!==eventTimezone?timezone:null,
        name: nameChanged ? cleanName : null,
        branding: Object.values(identityChanged).some(Boolean) ? {
          ...(identityChanged.shortName ? { shortName: cleanShort } : {}),
          ...(identityChanged.logoUrl ? { logoUrl: cleanLogoUrl } : {}),
          ...(identityChanged.accent ? { accent } : {}),
          ...(uploadedLogo ? { logoData: uploadedLogo, logoUrl: "" } : {}),
          removeLegacyLogo,
        } : null,
        fieldCount: count !== initialCount ? count : null,
        fieldNames: fieldsChanged ? cleanedFields : null,
        requiredRobotPhotos: photoRequirementsChanged ? photoRequirements : null,
        robotPhotoDisplay:photoDisplayChanged?photoDisplay:null,
      });
    } catch (error) {
      setSaveError(error?.message || "Could not save event settings.");
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[80] bg-black/45 flex items-end sm:items-center justify-center" onClick={saving ? undefined : onClose}>
      <div className="w-full sm:max-w-lg h-[100dvh] sm:h-auto max-h-[100dvh] sm:max-h-[90vh] rounded-none sm:rounded-2xl bg-white dark:bg-slate-800 flex flex-col overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-700 flex items-center gap-2 shrink-0" style={{ paddingTop: "max(0.75rem, env(safe-area-inset-top))" }}>
          <Settings size={19} className="text-slate-600 dark:text-slate-300" />
          <div className="min-w-0">
            <h2 className="font-bold text-slate-900 dark:text-slate-100">Event Setup &amp; Settings</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">Event setup, divisions and paired event access</p>
          </div>
          <button onClick={onClose} disabled={saving} className="ml-auto min-h-[44px] min-w-[44px] grid place-items-center text-slate-400 disabled:opacity-40" aria-label="Close"><X size={22} /></button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y p-4 space-y-6">
          {event?.id && <PairedEventSettings eventId={event.id}/>}
          {/* Live preview */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
            <div className="h-1.5" style={{ backgroundColor: accent || "#94A3B8" }} />
            <div className="p-3 flex items-center gap-3">
              {logoBroken
                ? <div className="w-12 h-12 rounded-lg bg-slate-100 dark:bg-slate-700 grid place-items-center text-slate-400 shrink-0"><ImageOff size={20} /></div>
                : <img src={previewLogo} alt="" onError={() => setLogoBroken(true)} className="w-12 h-12 object-contain rounded-lg shrink-0" />}
              <div className="min-w-0 flex-1">
                <div className="font-bold text-slate-900 dark:text-slate-100 truncate">{name.trim() || "Event name"}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400 truncate">{previewShort}</div>
              </div>
              <span className="shrink-0 rounded-lg px-3 py-1.5 text-xs font-bold text-white" style={{ backgroundColor: accent || "#94A3B8" }}>Preview</span>
            </div>
          </div>

          <section className="space-y-4">
            <SectionTitle icon={Settings}>Event identity</SectionTitle>
            <label className="block">
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">Event name</span>
              <input value={name} maxLength={100} onChange={(e) => setName(e.target.value)} placeholder="e.g. Highlander Summit Signature Event"
                className={`${inputClass} ${inputBorder(errors.name)}`} />
              <FieldError>{errors.name}</FieldError>
            </label>
            <label className="block">
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">Event short name</span>
              <input value={shortName} maxLength={40} onChange={(e) => setShortName(e.target.value)} placeholder="e.g. Highlander Summit"
                className={`${inputClass} ${inputBorder(errors.shortName)}`} />
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Used where the full name is too long, such as the phone header.</p>
              <FieldError>{errors.shortName}</FieldError>
            </label>
            <label className="flex min-h-[44px] items-start gap-3 rounded-xl border border-slate-300 dark:border-slate-600 p-3">
              <input type="checkbox" role="switch" aria-label="Show Access schedule button" className="mt-1 h-5 w-5" checked={scheduleDraft} disabled={saving} onChange={e=>{scheduleEdited.current=true;setScheduleDraft(e.target.checked);}}/>
              <span><span className="block font-semibold">Show Access schedule button</span><span className="block text-sm text-slate-600 dark:text-slate-300">Show the public schedule option on this event’s sign-in page.</span></span>
            </label>
            {isDeveloper && <label className="flex min-h-[44px] items-start gap-3 rounded-xl border border-slate-300 dark:border-slate-600 p-3">
              <input type="checkbox" className="mt-1 h-5 w-5" checked={signatureDraft} disabled={saving} onChange={e=>{signatureEdited.current=true;setSignatureDraft(e.target.checked);}}/>
              <span><span className="block font-semibold">Signature Event</span><span className="block text-sm text-slate-600 dark:text-slate-300">Developer only. Show this event in Signature Events as well as its state group.</span></span>
            </label>}
            <div><EventLocationFields value={location} onChange={setLocationDraft} disabled={saving} /><FieldError>{errors.location}</FieldError></div>
            <div><CountryTimezoneSelect value={timezone} onChange={changeTimezone}/><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Used for event clocks, scheduled match times and judging interviews. Applies across all divisions. Existing saved times keep the same instant.</p><button type="button" className="mt-2 min-h-[44px] rounded-lg border px-3" onClick={()=>changeTimezone(Intl.DateTimeFormat().resolvedOptions().timeZone)}>Use this device’s timezone</button><FieldError>{errors.timezone}</FieldError></div>
            <label className="block">
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">Event logo URL</span>
              <input value={logoUrl} disabled={readingLogo || saving} onChange={(e) => { setLogoUrl(e.target.value); setUploadedLogo(null); }} inputMode="url" autoCapitalize="off" autoCorrect="off" spellCheck={false}
                placeholder="https://example.org/event-logo.png" className={`${inputClass} ${inputBorder(errors.logoUrl)}`} />
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Or link to a PNG, JPG, or SVG image. Leave blank to use {brand?.highlander ? "the Highlander Summit logo" : "the Ref OS logo"}.
              </p>
              {logoBroken && isHttpUrl(cleanLogoUrl) && <p className="mt-1 text-xs font-semibold text-amber-700 dark:text-amber-300">This image did not load. Check the address, or that the site allows the image to be shown elsewhere.</p>}
              <FieldError>{errors.logoUrl}</FieldError>
            </label>
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
                Upload event logo
                <input type="file" accept="image/png,image/jpeg,image/webp" disabled={saving || readingLogo} onChange={uploadLogo}
                  className="mt-2 block w-full text-sm file:mr-3 file:min-h-[44px] file:rounded-lg file:border file:border-slate-300 file:bg-slate-50 file:px-3 file:font-semibold file:text-slate-800" />
              </label>
              <p className="text-xs text-slate-500">PNG, JPG, or WebP, up to 10 MB. Preview above; saved for everyone at this event when you select Save Settings.</p>
              <p role="status" className="text-sm">{readingLogo ? "Preparing logo…" : uploadedLogo ? "New logo ready to save." : ""}</p>
              <FieldError>{uploadError}</FieldError>
              {uploadedLogo && <button type="button" className="min-h-[44px] rounded-lg border px-3 text-sm" onClick={() => setUploadedLogo(null)}>Discard upload</button>}
            </div>
            {brand?.logoSource === "legacy" && !uploadedLogo && (
              <label className="flex items-start gap-2 rounded-xl border border-slate-200 dark:border-slate-700 p-3 text-sm text-slate-600 dark:text-slate-300">
                <input type="checkbox" checked={removeLegacyLogo} onChange={(e) => setRemoveLegacyLogo(e.target.checked)} className="mt-0.5 w-4 h-4" />
                <span>This event has an uploaded logo. Check to remove it{cleanLogoUrl ? "" : " and use the default logo"}.</span>
              </label>
            )}
            <div>
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">Event accent color</span>
              <div className="mt-1 flex items-center gap-2">
                <input type="color" aria-label="Pick accent color" value={(accent || normalizeHexColor(initial.accent) || "#2563EB").toLowerCase()}
                  onChange={(e) => setAccentText(e.target.value.toUpperCase())}
                  className="h-12 w-14 shrink-0 cursor-pointer rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 p-1" />
                <input value={accentText} maxLength={7} onChange={(e) => setAccentText(e.target.value.toUpperCase())} autoCapitalize="characters" spellCheck={false}
                  placeholder="#D7212B" className={`${inputClass.replace("mt-1 ", "")} font-mono ${inputBorder(errors.accent)}`} />
              </div>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Branding only: header, login, and event cards. Violation, warning, and success colors do not change.</p>
              <FieldError>{errors.accent}</FieldError>
            </div>
          </section>


          <section className="space-y-4">
            <SectionTitle icon={CalendarDays}>Match setup</SectionTitle>
            <EventProgramChoice value={setup.competitionProgram} onChange={value=>setSetupField('competitionProgram',value)} disabled={saving}/>
            <label className="block text-sm font-semibold">Number of qualification matches
              <input type="number" min="0" step="1" inputMode="numeric" value={setup.quals} onChange={e=>setSetupField('quals',e.target.value.replace(/\D/g,''))} className={inputClass}/>
            </label>
            <p className="text-xs text-slate-500">Sets the qualification choices when logging. Imported matches and results are kept.</p>
            <label className="block text-sm font-semibold">Practice matches (optional)
              <input type="number" min="0" step="1" inputMode="numeric" value={setup.practice} onChange={e=>setSetupField('practice',e.target.value.replace(/\D/g,''))} className={inputClass}/>
            </label>
            {['iq','air'].includes(setup.competitionProgram)
              ? <p className="rounded-lg bg-sky-50 p-3 text-sm dark:bg-sky-950/30">{setup.competitionProgram === 'air' ? 'AIR finals use official alliance selection. Import the confirmed partnerships, finals schedule and results.' : 'Teamwork uses partner finals, with one match per partnership. Review pairings in the Finals tab after importing official qualification ranks.'}</p>
              : <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block text-sm font-semibold">Elimination bracket<select value={setup.bracket} onChange={e=>setSetupField('bracket',Number(e.target.value))} className={inputClass}><option value="0">None</option><option value="4">Top 4</option><option value="8">Top 8</option><option value="16">Top 16</option></select></label>
                <label className="block text-sm font-semibold">Finals<select value={setup.finalsBestOf} onChange={e=>setSetupField('finalsBestOf',Number(e.target.value))} disabled={Number(setup.bracket)===0} className={inputClass}><option value="1">Single</option><option value="3">Best of 3</option></select></label>
              </div>}
          </section>

          <section className="space-y-4">
            <DivisionSetup rows={divisionDraft} onChange={setDivisionDraft} activeId={divisionId} disabled={saving}/>
            <FieldError>{errors.divisions}</FieldError>
          </section>

          <section className="space-y-2">
            <SectionTitle icon={CalendarDays}>Event Format</SectionTitle>
            <div className="text-base font-bold text-slate-900 dark:text-slate-100">{eventFormat === "league" ? "League" : "Tournament"}</div>
            {eventFormat === "league"
              ? <p className="text-sm text-slate-600 dark:text-slate-300">This event is a League. A League cannot be converted back to a Tournament.</p>
              : canConvertToLeague && onConvertToLeague && (
                <>
                  <p className="text-sm text-slate-600 dark:text-slate-300">Convert this event into a League when it continues over several league sessions. Its current data becomes the first session.</p>
                  <button type="button" onClick={onConvertToLeague} disabled={saving}
                    className="rounded-lg border border-slate-300 dark:border-slate-600 px-4 py-2.5 text-sm font-semibold text-slate-800 dark:text-slate-100 disabled:opacity-50">Convert to League</button>
                </>
              )}
          </section>

          <fieldset className="space-y-2">
            <legend className="text-sm font-bold">Required robot pictures</legend>
            <p className="text-sm text-slate-600 dark:text-slate-300">Choose the required views for this event. Unchecked views do not affect completion. This applies to all League sessions and does not delete saved pictures or certify inspection.</p>
            {ROBOT_PHOTO_SLOTS.map(slot=><label key={slot.key} className="flex min-h-[44px] items-center gap-3 rounded-lg border border-slate-200 dark:border-slate-700 px-3"><input type="checkbox" disabled={saving} checked={photoRequirements.includes(slot.key)} onChange={e=>setPhotoRequirements(old=>normalizeRequiredRobotPhotos(e.target.checked?[...old,slot.key]:old.filter(key=>key!==slot.key)))}/>{slot.label}</label>)}
            <div className="space-y-2 border-t pt-3"><p className="text-sm font-bold">Robot photo display</p>{[['showOptionalViews','Show optional photo views'],['showZipTie','Show zip tie / wall-start toggle'],['showConfigurations','Show configuration / add-on toggle']].map(([key,label])=><label key={key} className="flex min-h-11 items-center gap-3 rounded-lg border px-3"><input type="checkbox" disabled={saving} checked={photoDisplay[key]} onChange={e=>setPhotoDisplay(current=>({...current,[key]:e.target.checked}))}/>{label}</label>)}<p className="text-xs text-slate-500">Required views stay visible. Add additional pictures stays available. Hiding controls does not delete saved pictures or clear existing configuration notes.</p></div>
            {!photoRequirements.length && <p className="text-sm">No robot pictures will be required. Volunteers can still take optional pictures.</p>}
          </fieldset>
          <div className="flex items-center gap-2 text-xs text-slate-400"><Palette size={13} /> Settings apply to this event only.</div>
        </div>

        <div className="border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4 shrink-0" style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}>
          {(saveError || Object.values(errors).some(Boolean)) && (
            <p className="mb-2 text-sm font-semibold text-red-700 dark:text-red-300">{saveError || "Fix the highlighted settings before saving."}</p>
          )}
          <div className="flex gap-2">
            <button onClick={onClose} disabled={saving} className="px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 font-semibold disabled:opacity-50">Cancel</button>
            <button onClick={save} disabled={saving || readingLogo} className="flex-1 rounded-lg bg-[#0D0F32] text-white py-2.5 font-bold flex items-center justify-center gap-2 disabled:opacity-60">
              <Save size={16} />{saving ? "Saving…" : "Save Settings"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
