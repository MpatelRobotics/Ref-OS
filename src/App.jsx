import EmceeStatsPreloader from './components/EmceeStatsPreloader.jsx';
import EmceeTeamStats from './components/EmceeTeamStats.jsx';
import {eventUiRole} from './eventRoles.js';
import SkillsQueue from './components/SkillsQueue.jsx';
import AirRules from './components/AirRules.jsx';
import {AIR_RULES} from './airRules.js';
import {resetViewport} from './resetViewport.js';
import useBackDismiss from './useBackDismiss.js';
import {PairedEventSwitcher} from "./components/PairedEvents.jsx";
import {listPairedEvents} from "./pairedEvents.js";
import {inspectionTeam, eliminationTeams, inspectionAngle} from "./eliminationInspection.js";
import {JudgeFieldNoteButton,JudgeFieldNotes,MyJudgeFieldNotes} from "./components/JudgeFieldNotes.jsx";
import {isFullDeveloper,fixedDeveloperIdentity} from "./developerIdentity.js";
import {zipTiePhotoTeams,multiConfigurationTeams} from "./robotStartWarnings.js";
import RobotReferenceOptions from "./components/RobotReferenceOptions.jsx";
import {mergeDivisions, divisionFieldNames, validateDivisions} from "./divisionConfiguration.js";
import { vexEventLink } from "./vexEventLink.js";
import {eventCodeProgram,assertEventCodeProgram} from '../supabase/functions/_shared/competitionProgram.js';
import AutoEventTimezone from './components/AutoEventTimezone.jsx';
import { saveDetectedEventTimezone } from './detectedEventTimezone.js';
import {planBracketCorrection} from './bracketCorrection.js';
import {loadWorkspaceEvent} from "./loadWorkspaceEvent.js";
import EliminationBracketIcon from "./components/EliminationBracketIcon.jsx";
import RefOsWelcome from "./components/RefOsWelcome.jsx";
import VenueServerAccess from "./components/VenueServerAccess.jsx";
import EventSelectorSidebar from "./components/EventSelectorSidebar.jsx";
import {volunteerMember, volunteerLocation} from "./volunteerIdentity.js";
import useMenuIdle from "./useMenuIdle.js";
import IQFieldReset from "./features/field-reset/IQFieldReset.jsx";
import {sampleRobotPhoto} from './sampleRobotPhotos.js';
import DemoLauncher from './components/DemoLauncher.jsx';
import { isDemoEvent, DEMO_IDENTITY, RETIRED_IQ_DEMO_ID } from './demoEvents.js';
import ExcellenceEligibility from './components/ExcellenceEligibility.jsx';
import EventLocationFields from './components/EventLocationFields.jsx';
import { groupEventsByState, eventDirectoryLocation, eventLocationError } from './eventStateGroups.js';
import { partitionScheduledTeams } from "./scheduledTeams.js";
import UnscheduledTeams from "./components/UnscheduledTeams.jsx";
import { REFEREE_PORTAL_ENABLED } from "./featureAvailability.js";
import OfficialManualsLink from "./components/OfficialManualsLink";
import LeagueRobotAttendance from "./components/LeagueRobotAttendance";
import {accountUser} from "./refereePortalApi";
import RefereePortal from "./components/RefereePortal";
import {parseManualScheduledTime,mergeManualMatchTimes,isTmTimesOnlyTable,parseTmTimesOnly} from './manualTmTimes';
import ScheduledMatchTime from './components/ScheduledMatchTime';
import { eliminationPairingKey, eliminationPairingLabel, eliminationResultLabel, eliminationGameLabel } from './tmReplayGrouping.js';
import { latestTmAttempts, tmMatchIdentity, tmPairingNumber, tmGameNumber, tmMatchOrder } from './tmMatchIdentity.js';
import {changedSchedulePairings,planScoreUpdates,planMatchFieldUpdates,planMissingVexMatches,planVexRosterUpdates,excludeHistoricalLeagueMatches} from "./vexScoreSync.js";
import {parseViolationRuleNotes,validViolationRuleDetails,formatViolationRuleNotes} from "./violationRuleNotes.js";
import DeveloperLiveActivity from "./components/DeveloperLiveActivity.jsx";
import useLiveActivity from "./useLiveActivity.js";
import EventLocalClock from "./components/EventLocalClock.jsx";
import IQMatches, {IQInspectionChecklist} from './iq/IQWorkflows.jsx';
import {parseIQMatches, iqTeams, iqStartingPosition} from './iq/iqWorkflows.js';
import IQ_RULES from './iqLevelUpRules.json';
import HighlanderPractice from "./components/HighlanderPractice.jsx";
import IQRules from "./components/IQRules.jsx";
import IQManual from "./components/IQManual.jsx";
import EventProgramChoice, {detectEventProgram, programLabel} from "./components/EventProgramChoice.jsx";
import VexSyncManager from "./components/VexSyncManager.jsx";
import {EventTmSync,EventTmSyncRegistration,useEventTmSync} from "./components/EventTmSync.jsx";
import EventOperations from './components/EventOperations';
import EventArchiveTools from './components/EventArchiveTools';
import OfflineEventTools from './components/OfflineEventTools';
import { buildMatchAnomalyLog } from "./matchAnomalyLog.js";
import {collectArchive,downloadFile} from './eventArchive';
import TmFieldActivity from "./components/TmFieldActivity.jsx";
import RobotCheckIn from "./components/RobotCheckIn.jsx";
import { tmMatchHighlights } from "./tmMatchHighlights.js";
import { mergeTmTiming } from "./tmTiming.js";
import { applyTmSnapshot } from "./tmApplySnapshot.js";
import VexEventLookup from "./components/VexEventLookup.jsx";
import useMenuViewport from "./useMenuViewport.js";
import Thumb from "./components/PhotoThumbnail.jsx";
import React, { useState, useEffect, useLayoutEffect, useMemo, useRef, useCallback, useContext, lazy, Suspense } from "react";
import { createPortal } from "react-dom";
import {
  Plus, Camera, Trash2, ChevronLeft, AlertTriangle, ShieldAlert, Pencil,
  ClipboardCheck, X, Search, BarChart3, Users, Download, Save,
  Settings, ChevronRight, ImageOff, RefreshCw, UserCircle2, Share2, Check, Bell, BellOff,
  CalendarDays, ListOrdered, LogOut, Mail, Copy, CloudOff, Cloud, ShieldCheck, KeyRound, Upload, Wifi, BookOpen, Trophy, Star, Sun, Moon, Info, Flag, Clock, GitBranch, Type, Menu, Contact, GripVertical, QrCode, ScanLine, LifeBuoy, MapPin, RotateCcw,
  ExternalLink, MessageCircleQuestion, Server,
} from "lucide-react";
import { officialResourcesFor } from "./officialResources.js";
import { getSyncConfig, isVenueMode, onSyncConfigChange, shouldProbeServedByVenue, detectServedByVenue } from "./sync/syncConfig.js";
import * as venueSync from "./sync/venueSync.js";
import SyncStatusModal from "./components/modals/SyncStatusModal.jsx";
import LeagueOverview from "./league/LeagueOverview.jsx";
import ConvertToLeagueModal from "./league/ConvertToLeagueModal.jsx";
import { LeagueUiContext, activeSessionOf, sortSessions, formatSessionDate, SESSION_STATUS_LABELS } from "./league/leagueFormat.js";
import { configured } from "./supabaseClient";
import * as eventApi from "./api";
const api = eventApi;
import { createDivisionApi } from "./divisionApi.js";
import * as outbox from "./outbox";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { APP_VERSION } from "./appVersion";
import { ROBOT_PHOTO_SLOTS, normalizeRequiredRobotPhotos, robotPhotoSlots } from "./robotPhotoRequirements";
import { compressRobotPhoto } from "./photoCompression";
import * as photoCache from "./photoCache";
import CommandCenter from "./components/CommandCenter.jsx";
const EventOnboardingQr = React.lazy(() => import("./components/EventOnboardingQr.jsx"));
const StaffSubmissionQr = React.lazy(() => import("./components/StaffSubmissionQr.jsx"));
import {formatLinkedEventDates} from "./eventDates.js";
import AutoEventDates from "./components/AutoEventDates.jsx";
import UserGuide from "./components/UserGuide.jsx";
import MainUserGuide from "./components/MainUserGuide.jsx";
import AboutFounder from "./components/AboutFounder.jsx";
import {buildContactDirectory,saveContactDirectory,withPermanentRefosContact} from "./contactDirectory.js";
import EventContactDirectory from "./components/EventContactDirectory.jsx";
import LoginScreen from "./auth/LoginScreen.jsx";
import QrRobotPhotoCredits from "./components/QrRobotPhotoCredits.jsx";
import NameScreen from "./auth/NameScreen.jsx";
import EventAccessManager from "./auth/EventAccessManager.jsx";
import { latestRoleAccessConfig } from "./auth/accessConfig.js";
import TeamScanner from "./features/teams/TeamScanner.jsx";
import IdentityModal from "./components/modals/IdentityModal.jsx";
import ShareModal from "./components/modals/ShareModal.jsx";
import AdminPasswordModal from "./components/modals/AdminPasswordModal.jsx";
import ClearModal from "./components/modals/ClearModal.jsx";
import AddTeamModal from "./components/modals/AddTeamModal.jsx";
import AnnouncementModal from "./components/modals/AnnouncementModal.jsx";
import AnnouncementInbox from "./components/AnnouncementInbox.jsx";
import { readAnnouncement, announcementForDevice, announcementPayload } from "./announcements.js";
import CountdownSetupModal from "./components/modals/CountdownSetupModal.jsx";
import EventSettingsModal from "./components/modals/EventSettingsModal.jsx";
import EventManagementModal from "./components/modals/EventManagementModal.jsx";
import DeleteEventModal from "./components/modals/DeleteEventModal.jsx";
import LockDeviceModal from "./components/modals/LockDeviceModal.jsx";
import EventLogo from "./components/EventLogo.jsx";
import OfflineReadinessModal from "./components/modals/OfflineReadinessModal.jsx";
import FeedbackModal from "./components/modals/FeedbackModal.jsx";
import FeedbackViewer from "./components/FeedbackViewer.jsx";
import { submitFeedbackScreenshots } from "./feedbackScreenshots";
import UniversalFeedback from "./components/UniversalFeedback.jsx";
import DeveloperPageLock from "./components/DeveloperPageLock.jsx";
import DeveloperAccessManager from "./components/DeveloperAccessManager.jsx";
import DeveloperTestEvents from "./components/DeveloperTestEvents.jsx";
import useDeveloperSession from "./useDeveloperSession.js";
import LostFoundBoard from "./components/LostFoundBoard.jsx";

import QuadrantFieldReset from "./features/field-reset/QuadrantFieldReset.jsx";
import HelpRequestModal from "./components/modals/HelpRequestModal.jsx";
import { HIGHLANDER_EVENT_ID, getEventProfile, resolveEventBranding } from "./eventProfiles.js";

/* Ref OS 2.0 Phase 1: event behavior is resolved through an event profile.
   Highlander remains the only selectable production event in this phase so
   existing event behavior and data are not changed. */
const EVENT_ID = HIGHLANDER_EVENT_ID;



/* ---------- helpers ---------- */
const normNum = (n) => (n || "").trim().toUpperCase();
const DEFAULT_FIELD_NAMES = { "Field 1": "Field 1", "Field 2": "Field 2", "Field 3": "Field 3" };
// Maps the stored field identifier to the key used by the field_names setting
// ("Field 1".."Field 3"). Stored values are never rewritten; this only affects display.
// Accepts the forms Tournament Manager and Ref OS store: "Field 1", "field1", "F1",
// "Field #1", "Field-1", "field_1", "#1", and a bare "1".
const canonicalFieldKey = (field) => {
  const raw = String(field ?? "").trim();
  const match = raw.match(/^(?:field|f)?\s*[#_-]?\s*([1-9][0-9]*)$/i);
  return match ? `Field ${match[1]}` : raw;
};
const fieldDisplayName = (field, fieldNames = DEFAULT_FIELD_NAMES) => (Object.hasOwn(fieldNames, canonicalFieldKey(field)) ? fieldNames[canonicalFieldKey(field)] : canonicalFieldKey(field));
const initials = (name) =>
  (name || "").trim().split(/\s+/).map((w) => w[0]).join("").slice(0, 3).toUpperCase() || "?";

// A full name = at least a first and last word (blocks single names / initials like "ABR").
const isFullName = (name) => (name || "").trim().split(/\s+/).filter(Boolean).length >= 2;

function compress(file, maxDim = 1200, quality = 0.6) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        let { width: w, height: h } = img;
        if (w > h && w > maxDim) { h = Math.round((h * maxDim) / w); w = maxDim; }
        else if (h > maxDim) { w = Math.round((w * maxDim) / h); h = maxDim; }
        const c = document.createElement("canvas");
        c.width = w; c.height = h;
        c.getContext("2d").drawImage(img, 0, 0, w, h);
        resolve(c.toDataURL("image/jpeg", quality));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

const TYPES = {
  minor: { label: "Minor", Icon: AlertTriangle,
    badge: "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-900/40 dark:text-amber-200 dark:border-amber-700", dot: "bg-amber-500",
    solid: "bg-amber-500", solidHover: "hover:bg-amber-600", soft: "bg-amber-50 border-amber-200 dark:bg-amber-950/40 dark:border-amber-900", text: "text-amber-700 dark:text-amber-300" },
  major: { label: "Major", Icon: ShieldAlert,
    badge: "bg-red-100 text-red-800 border-red-300 dark:bg-red-900/40 dark:text-red-200 dark:border-red-700", dot: "bg-red-500",
    solid: "bg-red-600", solidHover: "hover:bg-red-700", soft: "bg-red-50 border-red-200 dark:bg-red-950/40 dark:border-red-900", text: "text-red-700 dark:text-red-300" },
  inspection: { label: "Inspection", Icon: ClipboardCheck,
    badge: "bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-900/40 dark:text-blue-200 dark:border-blue-700", dot: "bg-blue-500",
    solid: "bg-blue-600", solidHover: "hover:bg-blue-700", soft: "bg-blue-50 border-blue-200 dark:bg-blue-950/40 dark:border-blue-900", text: "text-blue-700 dark:text-blue-300" },
};
// Returns { rows:[{number,name}], warnings:[] } from a TM team-list export (CSV or JSON)
function parseTeamsFile(text, filename = "") {
  const t = text.trim();
  const isTeamNum = (v) => /^[0-9]{1,6}[A-Z]{1,3}$/.test(String(v == null ? "" : v).trim().toUpperCase());
  if (filename.toLowerCase().endsWith(".json") || t.startsWith("{") || t.startsWith("[")) {
    const data = JSON.parse(t);
    const list = Array.isArray(data) ? data : (data.teams || data.items || []);
    const rows = list.map((x) => ({ number: String(x.number ?? x.team ?? "").trim().toUpperCase(), name: String(x.name ?? x.teamName ?? "").trim() })).filter((r) => r.number);
    return { rows, warnings: [] };
  }
  const table = parseCSV(text);
  if (table.length < 2) return { rows: [], warnings: ["No rows found in the file."] };
  const header = table[0].map((h) => String(h).trim().toLowerCase());
  let numberCol = header.findIndex((h) => h === "number" || h === "team" || h === "team number" || h === "#");
  if (numberCol < 0) numberCol = header.findIndex((h) => h.includes("number"));
  let nameCol = header.findIndex((h) => h.includes("team name"));
  if (nameCol < 0) nameCol = header.findIndex((h) => h.includes("name") && !h.includes("short") && !h.includes("user") && !h.includes("school") && !h.includes("first") && !h.includes("last"));
  const warnings = [];
  if (numberCol < 0) { // fall back: find a column whose values look like team numbers
    for (let c = 0; c < header.length; c++) { let hits = 0; for (let i = 1; i < Math.min(table.length, 10); i++) if (isTeamNum(table[i][c])) hits++; if (hits >= 2) { numberCol = c; break; } }
  }
  if (numberCol < 0) { warnings.push("Couldn't find a team-number column."); return { rows: [], warnings }; }
  if (nameCol < 0) warnings.push("No team-name column found — importing numbers only.");
  const rows = [];
  for (let i = 1; i < table.length; i++) {
    const num = String(table[i][numberCol] || "").trim().toUpperCase();
    if (!num) continue;
    const name = nameCol >= 0 ? String(table[i][nameCol] || "").trim() : "";
    rows.push({ number: num, name });
  }
  return { rows, warnings };
}

// Returns { rows:[{number,rank}], warnings:[] } from a Tournament Manager rankings export (CSV or JSON)
function parseRankingsFile(text, filename = "") {
  const t = text.trim();
  const cleanNum = (v) => String(v == null ? "" : v).trim().toUpperCase();
  const cleanRank = (v) => { const m = String(v == null ? "" : v).match(/\d+/); return m ? Number(m[0]) : null; };
  const count = (v) => /^\d+$/.test(String(v ?? "").trim()) ? Number(v) : null;
  const record = (entry) => {
    const values = Object.fromEntries(Object.entries(entry).map(([key, value]) => [key.toLowerCase().replace(/[^a-z0-9]/g, ""), value]));
    const combined = String(values.wlt ?? values.record ?? values.winlosstie ?? "").trim().match(/^(\d+)\s*[-/]\s*(\d+)\s*[-/]\s*(\d+)$/);
    if (combined) return { w: Number(combined[1]), l: Number(combined[2]), t: Number(combined[3]) };
    const w = count(values.wins ?? values.win ?? values.w);
    const l = count(values.losses ?? values.loss ?? values.l);
    const ties = count(values.ties ?? values.tie ?? values.draws ?? values.draw ?? values.t);
    const wlt = w != null && l != null && ties != null ? { w, l, t: ties } : null;
    // Optional Tournament Manager ranking statistics (rank.csv): WP, AP, SP, NumPlayed,
    // Win Percentage, Average Points, Total Points, High Score. Only columns present are kept.
    const stats = {};
    const stat = (key, ...aliases) => {
      const raw = aliases.map((a) => values[a]).find((v) => v != null && String(v).trim() !== "");
      const num = raw == null ? NaN : Number(String(raw).trim().replace(/,/g, "").replace(/%$/, ""));
      if (Number.isFinite(num)) stats[key] = num;
    };
    stat("wp", "wp"); stat("ap", "ap"); stat("sp", "sp");
    stat("played", "numplayed", "played", "matchesplayed");
    stat("winPct", "winpercentage", "winpct");
    stat("avgPoints", "averagepoints", "avgpoints", "averagescore", "avgscore", "average");
    stat("totalPoints", "totalpoints");
    stat("highScore", "highscore");
    return wlt || Object.keys(stats).length ? { ...(wlt || {}), ...stats } : null;
  };
  if (filename.toLowerCase().endsWith(".json") || t.startsWith("{") || t.startsWith("[")) {
    const data = JSON.parse(t);
    const list = Array.isArray(data) ? data : (data.rankings || data.teams || data.items || []);
    const rows = list.map((x) => ({
      number: cleanNum(x.number ?? x.team ?? x.teamNumber ?? x.teamNum ?? x.TeamNum ?? x.team_number),
      rank: cleanRank(x.rank ?? x.ranking ?? x.position ?? x.place),
      record: record(x),
    })).filter((r) => r.number && r.rank != null);
    return { rows, warnings: [] };
  }
  const table = parseCSV(text);
  if (table.length < 2) return { rows: [], warnings: ["No rows found in the file."] };
  const header = table[0].map((h) => String(h).trim().toLowerCase());
  let numberCol = header.findIndex((h) => h === "team" || h === "team number" || h === "teamnum" || h === "number" || h === "team #" || h === "team#");
  if (numberCol < 0) numberCol = header.findIndex((h) => h.includes("team") && (h.includes("number") || h.includes("#")));
  let rankCol = header.findIndex((h) => h === "rank" || h === "ranking" || h === "place" || h === "position");
  if (rankCol < 0) rankCol = header.findIndex((h) => h.includes("rank"));
  const warnings = [];
  if (numberCol < 0) { warnings.push("Couldn't find a team-number column."); return { rows: [], warnings }; }
  if (rankCol < 0) { warnings.push("Couldn't find a rank column."); return { rows: [], warnings }; }
  const rows = [];
  for (let i = 1; i < table.length; i++) {
    const number = cleanNum(table[i][numberCol]);
    const rank = cleanRank(table[i][rankCol]);
    const entry = Object.fromEntries(header.map((key, index) => [key, table[i][index]]));
    const nameValue = entry.teamname ?? entry["team name"] ?? entry.name;
    if (number && rank != null) rows.push({ number, rank, name: String(nameValue ?? "").trim(), record: record(entry) });
  }
  return { rows, warnings };
}

// Tournament Manager's combined skills standings. Keep the supplied rank when present.
function parseSkillsRankingsFile(text, filename = "") {
  const normalize = (value) => String(value ?? "").toLowerCase().replace(/[^a-z0-9]/g, "");
  const score = (value) => {
    const raw = String(value ?? "").trim().replace(/,/g, "");
    return /^\d+(?:\.\d+)?$/.test(raw) ? Number(raw) : null;
  };
  let list;
  if (filename.toLowerCase().endsWith(".json") || /^[\[{]/.test(text.trim())) {
    const data = JSON.parse(text);
    list = Array.isArray(data) ? data : (data.rankings || data.skills || data.teams || data.items || []);
  } else {
    const table = parseCSV(String(text).replace(/^\uFEFF/, ""));
    if (!table.length) return { rows: [], warnings: ["No skills standings found in the file."] };
    const headers = table[0].map(normalize);
    // A Tournament Manager Robot Skills export with headers but no rows is valid: no attempts yet.
    if (table.length < 2) {
      const looksLikeSkills = headers.some((h) => ["team", "teamnum", "teamnumber", "number"].includes(h)) &&
        headers.some((h) => /driver|prog|totalscore|combined|skills/.test(h));
      return looksLikeSkills ? { rows: [], warnings: [], empty: true } : { rows: [], warnings: ["No skills standings found in the file."] };
    }
    list = table.slice(1).map((cells) => Object.fromEntries(headers.map((header, index) => [header, cells[index]])));
  }
  if (!Array.isArray(list)) return { rows: [], warnings: ["Expected a list of skills standings."] };
  if (!list.length) return { rows: [], warnings: [], empty: true };
  const field = (entry, aliases) => {
    const values = Object.entries(entry || {});
    const match = values.find(([key]) => aliases.includes(normalize(key)));
    return match?.[1];
  };
  const parsed = list.map((entry) => {
    const number = String(field(entry, ["teamnum", "teamnumber", "team", "number", "teamid"]) ?? "").trim().toUpperCase();
    const driver = score(field(entry, ["driver", "driverskills", "drivingskills", "driverscore", "driving", "driverbest", "driverskillsscore", "drivingskillsscore", "driverhighscore"]));
    const programming = score(field(entry, ["programming", "programmingskills", "autonomous", "autonomouscoding", "autonomouscodingskills", "programmingbest", "autonomousscore", "programmingskillsscore", "autonomouscodingscore", "auton", "autonscore", "proghighscore", "programminghighscore"]));
    const suppliedTotal = score(field(entry, ["combined", "combinedscore", "total", "totalscore", "skillsscore", "overallscore", "score"]));
    const suppliedRank = score(field(entry, ["rank", "ranking", "place", "position", "skillsrank"]));
    const row = { number, driver, programming, total: suppliedTotal ?? (driver != null || programming != null ? (driver ?? 0) + (programming ?? 0) : null), rank: suppliedRank };
    // Tournament Manager RobotSkills.csv attempt counts, kept only when the export has them.
    const driverAttempts = score(field(entry, ["driverattempts"]));
    const programmingAttempts = score(field(entry, ["progattempts", "programmingattempts"]));
    if (driverAttempts != null) row.driverAttempts = driverAttempts;
    if (programmingAttempts != null) row.programmingAttempts = programmingAttempts;
    return row;
  }).filter((row) => row.number && row.total != null);
  const warnings = [];
  if (!parsed.length) return { rows: [], warnings: ["Could not find team numbers and skills scores. Export the combined Skills Challenge rankings as CSV or JSON."] };
  if (parsed.length < list.length) warnings.push(`${list.length - parsed.length} row(s) without a team number or skills score were skipped.`);
  const byTeam = new Map();
  for (const row of parsed) byTeam.set(row.number, row);
  const rows = [...byTeam.values()].sort((a, b) => (a.rank ?? Infinity) - (b.rank ?? Infinity) || b.total - a.total || a.number.localeCompare(b.number, undefined, { numeric: true }));
  rows.forEach((row, index) => { if (row.rank == null) row.rank = index + 1; });
  return { rows, warnings };
}

const ORDER = ["minor", "major", "inspection"];

/* ---- Parse a Tournament Manager export (CSV or JSON) into match rows ---- */
function parseCSV(text) {
  const rows = []; let row = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") { if (cell !== "" || row.length) { row.push(cell); rows.push(row); row = []; cell = ""; } if (c === "\r" && text[i + 1] === "\n") i++; }
    else cell += c;
  }
  if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((x) => String(x).trim() !== ""));
}
const _roundMap = { qualification: "qual", qual: "qual", q: "qual", qualifier: "qual", qualifying: "qual", practice: "practice", p: "practice", "round of 16": "r16", r16: "r16", ro16: "r16", quarterfinal: "qf", quarterfinals: "qf", qf: "qf", semifinal: "sf", semifinals: "sf", sf: "sf", final: "final", finals: "final", f: "final" };
const TM_ROUND_CODES = { 1: "practice", 2: "qual", 3: "qf", 4: "sf", 5: "final", 6: "r16" };
function phaseFrom(roundVal, matchVal) {
  const raw = String(roundVal == null ? "" : roundVal).trim();
  const r = raw.toLowerCase();

  // Tournament Manager match exports use numeric Round codes:
  // 1 Practice, 2 Qualification, 3 Quarterfinal, 4 Semifinal, 5 Final, 6 Round of 16.
  if (/^\d+$/.test(raw)) {
    const tmRound = TM_ROUND_CODES[Number(raw)];
    if (tmRound) return tmRound;
  }

  if (_roundMap[r]) return _roundMap[r];
  const name = String(matchVal || "").trim().toUpperCase();
  if (/^R\s?16/.test(name)) return "r16";
  if (/^QF/.test(name)) return "qf";
  if (/^SF/.test(name)) return "sf";
  if (/^F\b|^FINAL/.test(name)) return "final";
  if (/^P\b|^PRAC/.test(name)) return "practice";
  return "qual";
}
const _numFrom = (s) => { const m = String(s == null ? "" : s).match(/\d+/); return m ? Number(m[0]) : null; };

// Returns { rows:[{phase,num,red,blue,field}], warnings:[] }
function parseMatchesFile(text, filename = "", timeContext={}) {
  const timingWarnings=[];let needsDate=false;
  const readTime=(value,date)=>{try{return parseManualScheduledTime(value,{...timeContext,date:date||timeContext.date});}catch(error){if(error.message==='Schedule date required')needsDate=true;else timingWarnings.push('Some scheduled times could not be read and were skipped.');return null;}};
  const t = text.trim();
  if (filename.toLowerCase().endsWith(".json") || t.startsWith("{") || t.startsWith("[")) {
    const data = JSON.parse(t);
    const list = Array.isArray(data) ? data : (data.matches || data.items || []);
    const rows = list.map((m) => {
      const info = m.matchInfo || m; const tuple = info.matchTuple || {};
      const al = info.alliances || [];
      const teams = (a) => ((a && a.teams) || []).map((x) => String(x.number)).filter(Boolean);
      const fs = m.finalScore || info.finalScore || [];
      const rawTime=info.timeScheduled??info.scheduledAt??info.scheduledTime;const scheduledAt=readTime(rawTime,info.date);
      const scored = String(info.state || "").toUpperCase() === "SCORED" || (Array.isArray(fs) && fs.length === 2);
      return { phase: phaseFrom(tuple.round, ""), num: Number(tuple.match ?? tuple.instance ?? 0), red: teams(al[0]), blue: teams(al[1]), field: info.field || "", scheduledAt,timeInvalid:Boolean(rawTime&&!scheduledAt), redScore: scored ? Number(fs[0]) : null, blueScore: scored ? Number(fs[1]) : null, scored };
    }).filter((r) => r.num > 0 && (r.red.length || r.blue.length));
    return { rows, warnings: [...new Set(timingWarnings)], needsDate };
  }
  // CSV
  const table = parseCSV(text);
  if (table.length < 2) return { rows: [], warnings: ["No rows found in the file."] };
  const header = table[0].map((h) => String(h).trim().toLowerCase());
  const find = (...keys) => header.findIndex((h) => keys.some((k) => h.includes(k)));
  const matchCol = (() => { const tm = header.indexOf("matchnum"); if (tm >= 0) return tm; const exact = header.indexOf("match"); return exact >= 0 ? exact : find("match #", "match number", "match"); })();
  const roundCol = (() => { const exact = header.indexOf("round"); return exact >= 0 ? exact : find("round", "type", "phase"); })();
  const instanceCol = header.indexOf("instance");
  const fieldCol = find("field");
  const timeCol=header.findIndex(h=>['time','scheduledtime','timescheduled','scheduledat','starttime','matchtime'].includes(h.replace(/[^a-z]/g,'')));
  const dateCol=header.findIndex(h=>['date','matchdate','scheduleddate'].includes(h.replace(/[^a-z]/g,'')));
  const redScoreCol = header.findIndex((h) => h.includes("red") && h.includes("score"));
  const blueScoreCol = header.findIndex((h) => h.includes("blue") && h.includes("score"));
  const stateCol = (() => { const exact = header.indexOf("scored"); return exact >= 0 ? exact : header.findIndex((h) => h.includes("state") || h.includes("scored") || h.includes("status")); })();
  const winnerCol = header.indexOf("winner");
  // Tournament Manager names alliance slots Red1..RedN / Blue1..BlueN. Use exactly those
  // when present (any number of slots; empty Red3/Blue3 are simply skipped). RedSit/BlueSit
  // name a sitting team, not an alliance member, so they are never alliance columns.
  const slotCols = (color) => header.map((h, i) => ({ h, i })).filter((x) => new RegExp(`^${color}\\s*(team)?\\s*\\d+$`).test(x.h)).map((x) => x.i);
  const fuzzyCols = (color) => header.map((h, i) => ({ h, i })).filter((x) => x.h.includes(color) && !x.h.includes("score") && !x.h.includes("won") && !x.h.includes("sit")).map((x) => x.i);
  const tmSlots = slotCols("red").length > 0 && slotCols("blue").length > 0;
  const redCols = tmSlots ? slotCols("red") : fuzzyCols("red");
  const blueCols = tmSlots ? slotCols("blue") : fuzzyCols("blue");
  const warnings = [];
  if (matchCol < 0) warnings.push("Couldn't find a 'Match' column.");
  if (!redCols.length || !blueCols.length) warnings.push("Couldn't find Red/Blue team columns — check the export includes team columns.");
  const clean = (v) => String(v == null ? "" : v).trim().toUpperCase();
  // Exact TM slot columns hold only team numbers, so any non-empty value is a team.
  // Fuzzy columns are filtered to team-number shapes so scores and flags are ignored.
  const isTeam = (v) => tmSlots ? clean(v) !== "" : /^[0-9]{1,6}[A-Z]{1,2}$/.test(clean(v)); // e.g. 1234A
  const rows = [];
  for (let i = 1; i < table.length; i++) {
    const r = table[i];
    const matchVal = matchCol >= 0 ? r[matchCol] : "";
    const roundVal = roundCol >= 0 ? r[roundCol] : "";
    const phase = phaseFrom(roundVal, matchVal);
    const matchNumber = _numFrom(matchVal) ?? _numFrom(r[roundCol]) ?? i;
    // TM elimination series are identified by Instance (R16 1-8, QF 1-4, SF 1-2); MatchNum is
    // the game within the series. Finals are one series, so the match number identifies the game.
    const instance = instanceCol >= 0 ? _numFrom(r[instanceCol]) : null;
    const identity = tmMatchIdentity({round:({qual:'QUAL',practice:'PRACTICE',r16:'R16',qf:'QF',sf:'SF',final:'FINAL'})[phase],match:matchNumber,instance:instance??1});
    if (!identity) continue;
    const num = identity.num;
    const red = redCols.map((c) => clean(r[c])).filter(isTeam);
    const blue = blueCols.map((c) => clean(r[c])).filter(isTeam);
    const scheduledAt=timeCol>=0?readTime(r[timeCol],dateCol>=0?r[dateCol]:null):null;
    const timeInvalid=timeCol>=0&&String(r[timeCol]||'').trim()&&!scheduledAt;
    const field = fieldCol >= 0 ? String(r[fieldCol] || "").trim() : "";
    const rs = redScoreCol >= 0 ? _numFrom(r[redScoreCol]) : null;
    const bs = blueScoreCol >= 0 ? _numFrom(r[blueScoreCol]) : null;
    const scored = stateCol >= 0 ? /scored|complete|final|done|true|1/i.test(String(r[stateCol] || "")) : ((rs != null || bs != null) && ((rs || 0) > 0 || (bs || 0) > 0));
    const tmWinner = winnerCol >= 0 ? String(r[winnerCol] || "").trim().toLowerCase() : "";
    const winner = scored && rs != null && bs != null ? (["red", "blue", "tie"].includes(tmWinner) ? tmWinner : tmScoreWinner(rs, bs)) : null;
    if (num > 0 && (red.length || blue.length)) rows.push({ phase, num, red, blue, field, scheduledAt,timeInvalid, redScore: scored ? rs : null, blueScore: scored ? bs : null, scored, winner });
  }
  return { rows, warnings: [...new Set([...warnings,...timingWarnings])], needsDate };
}

const tmClean = (v) => String(v == null ? "" : v).trim();
const tmSameTeams = (a, b) => {
  const aa = (a || []).map((x) => tmClean(x).toUpperCase());
  const bb = (b || []).map((x) => tmClean(x).toUpperCase());
  return aa.length === bb.length && aa.every((x, i) => x === bb[i]);
};
const tmMatchKey = (phase, num) => (phase === "qual" ? String(num) : `${phase}-${num}`);
const tmScheduleChanged = (existing, incoming) => !existing ||
  !tmSameTeams(existing.red, incoming.red) ||
  !tmSameTeams(existing.blue, incoming.blue) ||
  tmClean(existing.field) !== tmClean(incoming.field);
const tmScoreWinner = (redScore, blueScore) => redScore > blueScore ? "red" : blueScore > redScore ? "blue" : "tie";
const tmScoreChanged = (existing, redScore, blueScore, winner) => !existing ||
  Number(existing.redScore) !== Number(redScore) ||
  Number(existing.blueScore) !== Number(blueScore) ||
  tmClean(existing.winner).toLowerCase() !== tmClean(winner).toLowerCase();

/* ---- Phase 5: TM Driven Event Setup — identify Tournament Manager exports ----
   Classification only. Importing is always done by the existing per-category
   importers so each section keeps its normal change preview and event-scoped writes. */
const TM_PACKAGE_ORDER = ["teams", "matches", "rankings", "skills", "alliances", "scores"];
const TM_MATCH_FAMILY = new Set(["matches", "scores", "alliances"]);
const tmNormKey = (v) => String(v ?? "").toLowerCase().replace(/[^a-z0-9]/g, "");

// Filename hints, most specific first: "skills_rankings" -> skills,
// "match_results" -> scores, "team_rankings" -> rankings, "alliance_schedule" -> alliances.
function tmCategoryFromFilename(filename = "") {
  const base = String(filename).toLowerCase().replace(/\.[a-z0-9]+$/, "");
  const n = tmNormKey(base);
  if (/skill|driver|programming|autonomous|combined/.test(n)) return "skills";
  if (/alliance|roundof16/.test(n) || /(^|[^a-z0-9])r16([^a-z0-9]|$)/.test(base)) return "alliances";
  if (/rank|standing/.test(n)) return "rankings";
  if (/score|result/.test(n)) return "scores";
  if (/match|schedule/.test(n)) return "matches";
  if (/team|roster/.test(n)) return "teams";
  return null;
}

// Standard Tournament Manager CSV exports, recognised by their column headers alone
// (normalised: lower case, letters and digits only). Only the schema is fixed here;
// team numbers, match counts, fields, dates, divisions, and scores all come from the file.
const TM_STANDARD_SCHEMAS = [
  { category: "skills", label: "Robot Skills", headers: ["rank", "team", "totalscore", "proghighscore", "driverhighscore"] },
  { category: "rankings", label: "Qualification Rankings", headers: ["rank", "teamnum", "wins", "losses", "wp"] },
  { category: "matches", label: "Matches", headers: ["round", "matchnum", "red1", "blue1", "timescheduled"] },
  { category: "teams", label: "Teams", headers: ["number", "name", "city", "division"] },
];
const TM_CATEGORY_LABELS = { teams: "Teams", matches: "Matches", rankings: "Qualification Rankings", skills: "Robot Skills", alliances: "Alliances (Round of 16)", scores: "Match Results" };
function tmStandardSchema(keys) {
  const set = new Set(keys);
  return TM_STANDARD_SCHEMAS.find((schema) => schema.headers.every((h) => set.has(h)))?.category || null;
}

// Returns a category, null when the file parsed but looks unfamiliar,
// or undefined when the file is empty / not valid CSV or JSON.
function tmCategoryFromContent(text, filename = "") {
  const t = String(text || "").replace(/^﻿/, "").trim();
  if (!t) return undefined;
  const isJson = filename.toLowerCase().endsWith(".json") || t.startsWith("{") || t.startsWith("[");
  let keys = [];
  let wrapper = "";
  let csvTable = null;
  if (isJson) {
    let data;
    try { data = JSON.parse(t); } catch { return undefined; }
    let list = data;
    if (!Array.isArray(data)) {
      wrapper = ["teams", "matches", "rankings", "skills", "items", "data"].find((k) => Array.isArray(data?.[k])) || "";
      list = wrapper ? data[wrapper] : [];
    }
    const sample = (list || []).filter((x) => x && typeof x === "object").slice(0, 5);
    const keySet = new Set();
    for (const obj of sample) {
      Object.keys(obj).forEach((k) => keySet.add(tmNormKey(k)));
      if (obj.matchInfo && typeof obj.matchInfo === "object") Object.keys(obj.matchInfo).forEach((k) => keySet.add(tmNormKey(k)));
    }
    keys = [...keySet];
    if (!keys.length) return null;
  } else {
    csvTable = parseCSV(t);
    if (!csvTable.length) return undefined;
    keys = csvTable[0].map(tmNormKey).filter(Boolean);
  }
  if(csvTable&&isTmTimesOnlyTable(csvTable))return "matches";
  const has = (re) => keys.some((k) => re.test(k));
  const isOneOf = (...names) => keys.some((k) => names.includes(k));

  // 0. Standard TM exports (teams / Match / rank / RobotSkills) by their full header signature.
  const standard = csvTable ? tmStandardSchema(keys) : null;

  // 1. Match-style exports (schedule, results, Round of 16) share Red/Blue team columns.
  const matchLike = (has(/^red(team)?\d$/) && has(/^blue(team)?\d$/)) ||
    (isJson && (isOneOf("matchinfo", "matchtuple") || (wrapper === "matches" && isOneOf("alliances"))));
  if (matchLike) {
    let rows = [];
    try { rows = parseMatchesFile(t, filename).rows; } catch { rows = []; }
    // Round of 16 only (TM Round 6) -> alliance export. Uses the raw Round column for CSV
    // because TM numbers QF/SF/F rounds too and only Round 6 maps to alliances.
    let r16Only = false;
    if (csvTable) {
      const header = csvTable[0].map(tmNormKey);
      const roundCol = header.indexOf("round");
      if (roundCol >= 0) {
        const rounds = csvTable.slice(1).map((r) => String(r[roundCol] ?? "").trim().toLowerCase()).filter(Boolean);
        const isQualOrPractice = (v) => v === "1" || v === "2" || /qual|prac/.test(v);
        const isR16 = (v) => v === "6" || /round of 16|^r16$|^ro16$/.test(v);
        r16Only = rounds.length > 0 && !rounds.some(isQualOrPractice) && rounds.some(isR16);
      }
    } else {
      r16Only = rows.length > 0 && rows.every((r) => r.phase !== "qual" && r.phase !== "practice") && rows.some((r) => r.phase === "r16");
    }
    if (r16Only) return "alliances";
    // A standard TM Match export is a full sync: the match importer updates the schedule
    // and any scored results together, so later exports update the same matches.
    if (standard === "matches") return "matches";
    if (rows.some((r) => r.scored && r.redScore != null && r.blueScore != null)) return "scores";
    return "matches";
  }

  if (standard) return standard;

  // 2. Skills before rankings: TM skills standings also carry a Rank column.
  const hasRecord = isOneOf("wins", "win", "losses", "loss", "ties", "tie", "wlt", "record", "winlosstie", "w", "l", "t", "wp", "sp");
  if (has(/driver|programming/) || isOneOf("combined", "combinedscore", "skillsscore") ||
      (has(/autonomous|auton/) && !hasRecord) || (wrapper === "skills")) return "skills";

  // 3. Qualification rankings.
  const hasTeam = has(/team/) || isOneOf("number", "teamnum", "teamno");
  if ((has(/rank/) || isOneOf("place", "position")) && hasTeam) return "rankings";
  if (hasRecord && hasTeam) return "rankings";
  if (wrapper === "rankings") return "rankings";

  // 4. Team list.
  if (hasTeam && !has(/score/)) return "teams";
  return null;
}

async function classifyTMExport(file) {
  const name = file?.name || "unnamed file";
  if (!/\.(csv|json)$/i.test(name)) return { file, category: null, reason: "not a CSV or JSON file" };
  let text = "";
  try { text = await file.text(); } catch { return { file, category: null, reason: "could not be read" }; }
  const byName = tmCategoryFromFilename(name);
  let byContent;
  try { byContent = tmCategoryFromContent(text, name); } catch { byContent = undefined; }
  if (byContent === undefined) return { file, category: null, reason: "empty or not valid CSV/JSON" };
  let category = null;
  if (byName && byContent) {
    if (byName === byContent) category = byName;
    // Schedule, results, and R16 exports share the same TM columns; the filename separates them.
    else if (TM_MATCH_FAMILY.has(byName) && TM_MATCH_FAMILY.has(byContent)) category = byName;
    // Otherwise the columns are more reliable than the filename.
    else category = byContent;
  } else {
    category = byContent || byName || null;
  }
  return { file, category, rows: category ? tmCountRows(category, text, name) : 0, reason: category ? "" : "not recognized as a Tournament Manager export" };
}

// Number of data rows each importer will read from a classified export (shown before importing).
function tmCountRows(category, text, filename = "") {
  try {
    if (category === "teams") return parseTeamsFile(text, filename).rows.length;
    if (category === "rankings") return parseRankingsFile(text, filename).rows.length;
    if (category === "skills") return parseSkillsRankingsFile(text, filename).rows.length;
    const rows = parseMatchesFile(text, filename).rows;
    if (category === "alliances") return rows.filter((r) => r.phase === "r16").length;
    if (category === "scores") return rows.filter((r) => r.scored).length;
    return rows.length;
  } catch {
    return 0;
  }
}

const MATCH_PHASES = [
  { key: "qual", label: "Qualification", abbrev: "Q" },
  { key: "practice", label: "Practice", abbrev: "P" },
  { key: "r16", label: "Round of 16", abbrev: "R16" },
  { key: "qf", label: "Quarterfinal", abbrev: "QF" },
  { key: "sf", label: "Semifinal", abbrev: "SF" },
  { key: "final", label: "Final", abbrev: "F" },
  { key: "skills", label: "Skills", abbrev: "Skills" },
  { key: "skills_driver", label: "Driving Skills", abbrev: "Driving Skills" },
  { key: "skills_auto", label: "Autonomous/Coding Skills", abbrev: "Autonomous/Coding Skills" },
  { key: "none", label: "Not tied to a match", abbrev: "" },
];
const fmtMatch = (m) => {
  if (!m || !m.phase || m.phase === "none") return null;
  const p = MATCH_PHASES.find((x) => x.key === m.phase);
  if (!p) return null;
  const num = String(m.num == null ? "" : m.num).trim();
  if (m.phase.startsWith("skills")) return num ? `${p.abbrev} ${num}` : p.abbrev;
  if (!num) return p.abbrev;
  if (['practice','qual','final'].includes(m.phase) && Number(num)>=1000000) return `${p.abbrev}${tmPairingNumber(m.phase,num)}-${tmGameNumber(m.phase,num)}`;
  if (['r16', 'qf', 'sf'].includes(m.phase) && Number(num) >= 1000) return `${p.abbrev}${tmPairingNumber(m.phase, num)}-${tmGameNumber(m.phase, num)}`;
  return /\d$/.test(p.abbrev) ? `${p.abbrev}-${num}` : `${p.abbrev}${num}`;
};
const elimCounts = (bracket) => {
  switch (Number(bracket)) {
    case 16: return { r16: 8, qf: 4, sf: 2 };
    case 8:  return { qf: 4, sf: 2 };
    case 4:  return { sf: 2 };
    default: return {};
  }
};
const phaseCount = (phase, event) => {
  if (!event) return null;
  if (["iq","air"].includes(event.competitionProgram) && phase === "final") return null;
  if (phase === "qual") return event.quals > 0 ? event.quals : null;
  if (phase === "practice") return event.practice > 0 ? event.practice : null;
  if (phase === "final") return event.bracket ? (event.finalsBestOf || 1) : null;
  const ec = elimCounts(event.bracket);
  return phase in ec ? ec[phase] : null;
};
const availablePhases = (event) => MATCH_PHASES.filter((p) => {
  if (["iq","air"].includes(event?.competitionProgram)) return p.key.startsWith("skills") || ["qual","practice","final","none"].includes(p.key);
  if (p.key.startsWith("skills") || ["qual", "practice", "none", "final"].includes(p.key)) return true;
  if (!event?.bracket) return true;
  return p.key in elimCounts(event.bracket);
});

const splitRuleCodes = (code) => String(code || "").split("|").map((c) => c.trim().replace(/[<>]/g, "").toUpperCase()).filter(Boolean);
const fmtRule = (code) => { const codes = splitRuleCodes(code); return codes.length ? codes.map((c) => `<${c}>`).join(" ") : "—"; };
const splitRuleDescs = (desc) => String(desc || "").split("|").map((d) => d.trim());
const ruleEntries = (v) => {
  const codes = splitRuleCodes(v?.code);
  const descs = splitRuleDescs(v?.desc);
  return codes.length ? codes.map((code, i) => ({ code, desc: descs[i] || "" })) : [{ code: "", desc: String(v?.desc || "").trim() }];
};
const fmtTime = (ts) => new Date(ts).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
const ago = (ts) => {
  if (!ts) return "";
  const s = Math.round((Date.now() - ts) / 1000);
  if (s < 5) return "just now";
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.round(s / 60)}m ago`;
  if (s < 86400) return `${Math.round(s / 3600)}h ago`;
  const days = Math.round(s / 86400);
  return `${days} ${days === 1 ? "day" : "days"} ago`;
};

/* ---------- lazy photo thumbnail ----------
   Local IndexedDB cache first (works offline), otherwise a signed URL from Supabase Storage,
   which is then cached. Offline and never cached: an explicit "offline" state, not a fake image. */
/* ==================================================================== */
/*  ROOT: auth -> event selection -> tracker                            */
const EVENT_UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
// Selected event to restore after a browser refresh: a valid ?event= UUID first, then the
// saved refosActiveEventId. Anything else starts at Choose VEX Event.
function readSavedEventId() {
  try {
    const fromUrl = String(new URL(window.location.href).searchParams.get("event") || "").trim();
    if (EVENT_UUID_RE.test(fromUrl)) return fromUrl.toLowerCase();
    const saved = String(localStorage.getItem("refosActiveEventId") || "").trim();
    if (EVENT_UUID_RE.test(saved)) return saved.toLowerCase();
  } catch {}
  return "";
}

// ---- Local device lock (Lock This Device -> Event Main Page) ----
// A device lock hides the event on THIS device while keeping its server session. It is stored
// per event as refosDeviceLock:<eventId> = { role, lockedAt }. The role is only a label for the
// "Unlock as <role>" button: unlocking always re-validates the session, membership, and role
// with the server (api.verifyEventSession). An authenticated session never opens the event UI
// while a lock record exists.
const DEVICE_LOCK_PREFIX = "refosDeviceLock:";
const DEVICE_LOCK_ROLE_LABELS = { developer: "Developer", admin: "Admin", ref: "Referee", inspection: "Inspection", judge: "Judge Advisor", emcee: "Emcee", division_manager: "Division Manager", skills_display: "Skills Display" };
// Fixed identity for a Developer (Super Admin) sign-in. Used only while the SERVER reports this
// device session as a Developer sign-in (event_members.developer); never inferred from a name.

const deviceLockRoleKey = (serverRole) => {
  const r = String(serverRole || "").trim().toLowerCase();
  return r === "admin" ? "admin" : eventUiRole(r);
};
function readDeviceLock(eventId) {
  if (!eventId) return null;
  try {
    const record = JSON.parse(localStorage.getItem(DEVICE_LOCK_PREFIX + eventId) || "null");
    return record && DEVICE_LOCK_ROLE_LABELS[record.role] ? record : null;
  } catch { return null; }
}
function clearDeviceLock(eventId) {
  try { localStorage.removeItem(DEVICE_LOCK_PREFIX + eventId); } catch {}
}
// A full sign-out ends the device session for every event, so every remembered lock goes too.
function clearAllDeviceLocks() {
  try {
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith(DEVICE_LOCK_PREFIX)) keys.push(k); }
    keys.forEach((k) => localStorage.removeItem(k));
  } catch {}
}

// ---- Venue mode: last server-confirmed sign-in (Local Venue Server only) ----
// When this device is in Local Venue Server mode and Supabase cannot be REACHED (not when it
// answers "no access"), the last role Supabase confirmed for this device on this event is reused
// for up to VERIFIED_ACCESS_MAX_AGE so an event device keeps working through an internet outage.
// It is written only after a successful server check, removed on a definitive "no access" and on
// any full sign-out, and never used in Cloud mode.
const VERIFIED_ACCESS_PREFIX = "refosVerifiedAccess:";
const VERIFIED_ACCESS_MAX_AGE = 18 * 60 * 60 * 1000;
function rememberVerifiedAccess(eventId, access) {
  try {
    if (access?.role) localStorage.setItem(VERIFIED_ACCESS_PREFIX + eventId, JSON.stringify({ role: access.role, developer: access.developer || false,globalAdmin:!!access.globalAdmin, paired:!!access.paired, userId: access.userId || null, at: Date.now() }));
    else localStorage.removeItem(VERIFIED_ACCESS_PREFIX + eventId);
  } catch {}
}
function readVerifiedAccess(eventId) {
  try {
    const value = JSON.parse(localStorage.getItem(VERIFIED_ACCESS_PREFIX + eventId) || "null");
    return value?.role && Date.now() - Number(value.at || 0) < VERIFIED_ACCESS_MAX_AGE ? value : null;
  } catch { return null; }
}
function clearVerifiedAccess() {
  try {
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith(VERIFIED_ACCESS_PREFIX)) keys.push(k); }
    keys.forEach((k) => localStorage.removeItem(k));
  } catch {}
}

/* ==================================================================== */
// Application entry: restore access, select an event, and open the authorized workspace.
export default function App() {
  // A browser refresh restores the selected event from a valid ?event= UUID, then from the
  // saved refosActiveEventId. Only "Choose or configure an event" and "Lock This Device ->
  // Main Screen" clear the selection ("Lock This Device -> Event Main Page" keeps it). Access is never restored from these values: the server-side
  // event membership check below decides whether this device is still signed in.
  const [qrEntryEvent]=useState(()=>new URLSearchParams(window.location.search).get("event")||"");
  const [activeEventId, setActiveEventId] = useState(()=>new URLSearchParams(window.location.search).has("refPortal") || new URLSearchParams(window.location.search).get("open") === "universal-feedback" ? "" : readSavedEventId());
  const [eventChoices, setEventChoices] = useState([]);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [eventChoiceError, setEventChoiceError] = useState("");
  // Phase 7: bump to reload the event list (after a restore); event archived while this device was inside it.
  const [eventsReloadKey, setEventsReloadKey] = useState(0);
  const [archivedNoticeId, setArchivedNoticeId] = useState("");
  // Message shown on Choose VEX Event after an emergency deletion from the login screen.
  const [selectorNotice, setSelectorNotice] = useState("");

  useEffect(() => {
    // Keep the URL and saved selection in sync with the restored event, and drop invalid values.
    try {
      const url = new URL(window.location.href);
      if (activeEventId) {
        localStorage.setItem("refosActiveEventId", activeEventId);
        url.searchParams.set("event", activeEventId);
      } else {
        localStorage.removeItem("refosActiveEventId");
        url.searchParams.delete("event");
      }
      window.history.replaceState(null, "", url);
    } catch {}
  }, []);

  const [unlocked, setUnlocked] = useState(false);
  const [role, setRole] = useState("ref");
  // Device lock for the selected event (see readDeviceLock). Separate from the server session.
  const [deviceLock, setDeviceLock] = useState(() => readDeviceLock(activeEventId));
  // Sync mode (Cloud default). A page served by a Ref OS Venue Server switches to it on first load.
  const [syncMode, setSyncMode] = useState(() => getSyncConfig().mode);
  const [syncBooted, setSyncBooted] = useState(() => !shouldProbeServedByVenue());
  useEffect(() => onSyncConfigChange((cfg) => setSyncMode(cfg.mode)), []);
  useEffect(() => {
    if (syncBooted) return;
    detectServedByVenue().finally(() => setSyncBooted(true));
  }, [syncBooted]);
  // True only when the server says this device's sign-in for the selected event came from the
  // Developer (Super Admin) path. Never stored on the device; re-read from the server.
  const [developer, setDeveloper] = useState(false);
  const [globalAdmin,setGlobalAdmin]=useState(false);
  const [pairedSession,setPairedSession]=useState(false);
  const [lockNotice, setLockNotice] = useState("");
  const [accessChecked, setAccessChecked] = useState(false);
  const [identityChecked, setIdentityChecked] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem("refosTheme") || "light");

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") root.classList.add("dark"); else root.classList.remove("dark");
    localStorage.setItem("refosTheme", theme);
  }, [theme]);

  const [textScale, setTextScale] = useState(() => localStorage.getItem("refosTextScale") || "normal");
  useEffect(() => {
    document.documentElement.style.fontSize = ({ normal: "100%", large: "115%", xl: "130%" })[textScale] || "100%";
    localStorage.setItem("refosTextScale", textScale);
  }, [textScale]);
  const cycleTextSize = () => setTextScale((s) => (s === "normal" ? "large" : s === "large" ? "xl" : "normal"));

  const identityKey = (id) => `refosIdentity:${id}`;
  const readIdentity = (id) => {
    try { return JSON.parse(localStorage.getItem(identityKey(id)) || "null") || (id === EVENT_ID ? { nickname: localStorage.getItem("refName") || "", fullName: localStorage.getItem("refFullName") || "", phone: localStorage.getItem("refPhone") || "" } : {}); }
    catch { return {}; }
  };
  const [meName, setMeName] = useState(() => readIdentity(activeEventId).nickname || "");
  const [meFullName, setMeFullName] = useState(() => readIdentity(activeEventId).fullName || "");
  const [mePhone, setMePhone] = useState(() => readIdentity(activeEventId).phone || "");
  const [refereeAssignment,setRefereeAssignment] = useState(() => readIdentity(activeEventId).refereeAssignment || "");
  // Full developer access uses its fixed identity. NJ-scoped access uses a personal event profile.
  const who = isDemoEvent(activeEventId) ? DEMO_IDENTITY : globalAdmin ? {nickname:"GLOBAL",fullName:"GLOBAL",phone:""} : isFullDeveloper(developer) ? fixedDeveloperIdentity(developer) : { nickname: meName, fullName: meFullName, phone: mePhone, refereeAssignment };
  const [event, setEvent] = useState(null);
  const [loadErr, setLoadErr] = useState(false);
  const [eventLoadAttempt,setEventLoadAttempt]=useState(0);

  useEffect(()=>{
    if(!unlocked||!pairedSession)return;
    let live=true;const check=async()=>{try{const access=await api.getMyEventAccessChecked(activeEventId);if(live&&!access){setUnlocked(false);setPairedSession(false);setEvent(null);}}catch{}};
    const timer=setInterval(check,15000);window.addEventListener('focus',check);
    return()=>{live=false;clearInterval(timer);window.removeEventListener('focus',check);};
  },[unlocked,pairedSession,activeEventId]);

  // Volunteer identity is stored per event on this device. Reload it whenever the selected
  // event changes. An approved paired-event switch copies the current profile first.
  const identityEventRef = useRef(activeEventId);
  useEffect(() => {
    if (identityEventRef.current === activeEventId) return;
    identityEventRef.current = activeEventId;
    const identity = readIdentity(activeEventId);
    setMeName(identity.nickname || "");
    setMeFullName(identity.fullName || "");
    setMePhone(identity.phone || "");
    setRefereeAssignment(identity.refereeAssignment || "");
  }, [activeEventId]);

  useEffect(() => {
    // Loaded for the selector and for the selected event's login screen branding.
    let live = true;
    setEventsLoading(true);
    setEventChoiceError("");
    (async () => {
      try {
        await api.ensureAnonymousSession();
        const rows = await api.listSelectableEvents();
        if (!live) return;
        // A visitor has not claimed an event role yet, so RLS can legitimately
        // return no membership-scoped events. Highlander is the built-in Ref OS
        // event and must remain selectable before login.
        const highlander = {
          id: HIGHLANDER_EVENT_ID,
          name: "Highlander Summit",
          quals: 0,
          practice: 0,
          bracket: 0,
          finalsBestOf: 1,
        };
        const choices = rows.some((ev) => ev.id === HIGHLANDER_EVENT_ID)
          ? rows
          : [highlander, ...rows];
        setEventChoices(choices);
        // Public discovery deliberately excludes private test events. It is neither
        // an event-existence check nor a safe list for pruning cached event photos.
        if (activeEventId && !choices.some((ev) => ev.id === activeEventId)) {
          const selected=await api.getEvent(activeEventId,{strict:true});
          if(!live)return;
          if(selected)return; // Keep it selected without adding it to the public directory.
          localStorage.removeItem("refosActiveEventId");
          try {
            const url = new URL(window.location.href);
            url.searchParams.delete("event");
            window.history.replaceState(null, "", url);
          } catch {}
          setActiveEventId("");
        }
      } catch (error) {
        if (live) setEventChoiceError(error?.message || "Could not load events.");
      } finally {
        if (live) setEventsLoading(false);
      }
    })();
    return () => { live = false; };
  }, [activeEventId, eventsReloadKey]);

  const chooseEvent = (eventId) => {
    if (!eventId) return;
    setArchivedNoticeId("");
    setSelectorNotice("");
    localStorage.setItem("refosActiveEventId", eventId);
    const url = new URL(window.location.href);
    url.searchParams.set("event", eventId);
    window.history.replaceState(null, "", url);
    setEvent(null);
    setLoadErr(false);
    setAccessChecked(false);
    setIdentityChecked(false);
    setUnlocked(false);
    setDeviceLock(readDeviceLock(eventId));
    setLockNotice("");
    setDeveloper(false);setGlobalAdmin(false);
    setActiveEventId(eventId);
  };

  const chooseAnotherEvent = useCallback(async () => {
    localStorage.removeItem("refosActiveEventId");
    const url = new URL(window.location.href);
    url.searchParams.delete("event");
    window.history.replaceState(null, "", url);
    localStorage.removeItem("unlocked");
    localStorage.removeItem("refosRole");
    sessionStorage.removeItem("refosAdmin");
    setUnlocked(false);
    setEvent(null);
    setAccessChecked(false);
    setIdentityChecked(false);
    setActiveEventId("");
    clearAllDeviceLocks();
    clearVerifiedAccess();
    setDeviceLock(null);
    setLockNotice("");
    setDeveloper(false);setGlobalAdmin(false);
    let keepDeveloper=developer;
    try { keepDeveloper=keepDeveloper||await api.hasDeveloperSession(); } catch {}
    if(!keepDeveloper)try { await api.clearAccessSession(); } catch {}
  }, [developer]);

  useEffect(() => {
    if (!activeEventId) {
      setAccessChecked(false);
      return;
    }
    let live = true;
    (async () => {
      try {
        // Authenticated session != UI unlocked. A locked device stays on the event login
        // screen (even after a refresh) until "Unlock as <role>" re-validates with the server.
        const lockRecord = readDeviceLock(activeEventId);
        if (lockRecord) {
          localStorage.removeItem("unlocked");
          localStorage.removeItem("refosRole");
          sessionStorage.removeItem("refosAdmin");
          setUnlocked(false);
          setDeviceLock(lockRecord);
          setDeveloper(false);setGlobalAdmin(false);
          return;
        }
        let access;
        if (isVenueMode()) {
          try {
            access = await api.getMyEventAccessChecked(activeEventId);
            rememberVerifiedAccess(activeEventId, access);
          } catch {
            // Supabase unreachable (not a refusal): reuse this device's last server-confirmed sign-in.
            access = readVerifiedAccess(activeEventId);
          }
        } else {
          access = await api.getMyEventAccess(activeEventId);
        }
        const serverRole = access?.role || null;
        if (!live) return;
        setPairedSession(!!access?.paired);
        setDeveloper(serverRole === "admin" ? access?.developer || false : false);
        setGlobalAdmin(serverRole === "admin" && !!access?.globalAdmin);
        if (serverRole) {
          const roleText = String(serverRole || "").trim().toLowerCase();
          const uiRole = eventUiRole(serverRole);
          setRole(uiRole);
          setUnlocked(true);
          localStorage.setItem("unlocked", "1");
          localStorage.setItem("refosRole", uiRole);
          if (serverRole === "admin") sessionStorage.setItem("refosAdmin", "1");
          else sessionStorage.removeItem("refosAdmin");
        } else {
          localStorage.removeItem("unlocked");
          localStorage.removeItem("refosRole");
          sessionStorage.removeItem("refosAdmin");
        }
      } catch {
        // A visitor to a new event normally has no event session yet.
        // Treat a failed role lookup as logged out and show that event's login screen.
        if (live) {
          localStorage.removeItem("unlocked");
          localStorage.removeItem("refosRole");
          sessionStorage.removeItem("refosAdmin");
          setDeveloper(false);setGlobalAdmin(false);
          setUnlocked(false);
        }
      } finally {
        if (live) setAccessChecked(true);
      }
    })();
    return () => { live = false; };
  }, [activeEventId]);

  useEffect(() => {
    if (!unlocked || !who.nickname) return;
    api.setEventMemberName(activeEventId, who.nickname).catch(() => {});
  }, [unlocked, who.nickname, activeEventId,eventLoadAttempt]);

  useEffect(() => {
    if (!unlocked) {
      setIdentityChecked(false);
      return;
    }
    if(globalAdmin||isFullDeveloper(developer)||isDemoEvent(activeEventId)){
      setIdentityChecked(true);
      return;
    }
    let live = true;
    (async () => {
      try {
        const version = await api.getIdentityResetVersion(activeEventId);
        if (!live) return;
        const key = `refosIdentityResetVersion:${activeEventId}`;
        const previous = localStorage.getItem(key);
        if (version !== previous) {
          if (version !== "0") {
            if (activeEventId === EVENT_ID) {
              localStorage.removeItem("refName");
              localStorage.removeItem("refFullName");
              localStorage.removeItem("refPhone");
            }
            localStorage.removeItem(identityKey(activeEventId));
            setMeName("");
            setMeFullName("");
            setMePhone("");
            setRefereeAssignment("");
          }
          localStorage.setItem(key, version);
        }
      } catch {
        // Keep an event device usable if its connection is temporarily unavailable.
      } finally {
        if (live) setIdentityChecked(true);
      }
    })();
    return () => { live = false; };
  }, [unlocked, activeEventId, developer,globalAdmin]);

  useEffect(() => {
    if (!unlocked || !who.nickname) return;
    let live = true;
    setLoadErr(false);
    loadWorkspaceEvent(api,activeEventId)
      .then((ev) => { if (live) { ev ? setEvent(ev) : setLoadErr(true); } })
      .catch(() => { if (live) setLoadErr(true); });
    return () => { live = false; };
  }, [unlocked, who.nickname, activeEventId]);

  // Phase 6: public branding for the selected event (from the pre-login event list).
  const activeChoice = eventChoices.find((ev) => ev.id === activeEventId) || null;

  useEffect(() => {
    const profile = resolveEventBranding(activeEventId, event || activeChoice, activeChoice?.branding);
    document.title = "Ref-OS - Referee Operating System";
    let favicon = document.querySelector('link[rel="icon"]');
    if (!favicon) {
      favicon = document.createElement("link");
      favicon.rel = "icon";
      document.head.appendChild(favicon);
    }
    favicon.href = profile.favicon;
  }, [activeEventId, event?.name, activeChoice?.name]);

  // `developerSession` is true only when the server-side Developer check (or the server's own
  // sign-in row) says so; it is never derived from the typed code, a name, or device storage.
  const unlock = (r, admin, serverRole, credential = "", developerSession = false,globalSession = false,pairedAccess = false) => {
    const roleText = String(r || serverRole || "").trim().toLowerCase();
    const uiRole = eventUiRole(roleText);
    const enteredCode = String(credential || "").trim().toUpperCase();
    if (!admin && serverRole !== "admin" && /^\d[A-D]\d\d$/.test(enteredCode)) {
      localStorage.setItem(`refosVisibleRoleCode:${activeEventId}:${uiRole}`, enteredCode);
    }
    localStorage.setItem("unlocked", "1");
    localStorage.setItem("refosRole", uiRole);
    if (admin || serverRole === "admin") sessionStorage.setItem("refosAdmin", "1");
    else sessionStorage.removeItem("refosAdmin");
    clearDeviceLock(activeEventId);
    setDeviceLock(null);
    setLockNotice("");
    setDeveloper(serverRole === "admin" ? developerSession || false : false);
    setGlobalAdmin(serverRole === "admin" && globalSession);
    setPairedSession(pairedAccess);
    if(developerSession === "NJ"){setMeName("");setMeFullName("");setMePhone("");setRefereeAssignment("");}
    setRole(uiRole);
    setUnlocked(true);
  };

  const saveIdentity = async ({ nickname, fullName, phone = "", refereeAssignment: assignment = "" }) => {
    if (globalAdmin||isFullDeveloper(developer)) return; // Full developer identity is fixed; NJ users create their own profile.
    const cleanNickname = String(nickname || fullName || "").trim();
    const cleanFullName = String(fullName || "").trim();
    if (activeEventId === EVENT_ID) {
      localStorage.setItem("refName", cleanNickname);
      localStorage.setItem("refFullName", cleanFullName);
      localStorage.setItem("refPhone", String(phone || "").trim());
    }
    localStorage.setItem(identityKey(activeEventId), JSON.stringify({ nickname: cleanNickname, fullName: cleanFullName, phone: String(phone || "").trim(), refereeAssignment: assignment }));
    setRefereeAssignment(assignment);
    setMeName(cleanNickname);
    setMeFullName(cleanFullName);
    setMePhone(String(phone || "").trim());
    try { await api.setEventMemberName(activeEventId, cleanNickname); } catch {}
  };

  const lock = useCallback(async () => {
    localStorage.removeItem("unlocked");
    localStorage.removeItem("refosRole");
    localStorage.removeItem("refosActiveEventId");
    sessionStorage.removeItem("refosAdmin");

    const url = new URL(window.location.href);
    url.searchParams.delete("event");
    window.history.replaceState(null, "", url);

    setUnlocked(false);
    setIdentityChecked(false);
    setAccessChecked(false);
    setEvent(null);
    setActiveEventId("");
    clearAllDeviceLocks();
    clearVerifiedAccess();
    setDeviceLock(null);
    setLockNotice("");
    setDeveloper(false);setGlobalAdmin(false);

    await api.clearAccessSession();
  }, []);

  // Lock This Device -> Event Main Page: a LOCAL device lock. The server session, event
  // membership, selected event, and volunteer identity are all kept; only this device's UI is
  // locked. The role recorded here is a label for the unlock button, never a credential.
  const lockToEventLogin = useCallback(async () => {
    const record = {
      role: developer ? "developer" : sessionStorage.getItem("refosAdmin") === "1" ? "admin" : deviceLockRoleKey(role),
      lockedAt: Date.now(),
    };
    localStorage.setItem(DEVICE_LOCK_PREFIX + activeEventId, JSON.stringify(record));
    localStorage.removeItem("unlocked");
    localStorage.removeItem("refosRole");
    sessionStorage.removeItem("refosAdmin");
    setDeviceLock(record);
    setLockNotice("");
    setDeveloper(false);setGlobalAdmin(false);
    setUnlocked(false);
    setIdentityChecked(false);
    setEvent(null);
    setLoadErr(false);
  }, [activeEventId, role, developer]);

  // "Unlock as <role>": re-validated with the server before anything opens.
  const unlockRemembered = async () => {
    const record = readDeviceLock(activeEventId);
    if (!record) return { ok: false };
    let check;
    try {
      check = await api.verifyEventSession(activeEventId);
    } catch {
      // Server unreachable: stay locked and keep the remembered sign-in for a retry.
      return { ok: false, message: "Ref OS could not reach the server to confirm this device's sign-in. Check the connection and try again." };
    }
    if (check.status === "archived") {
      setArchivedNoticeId(activeEventId);
      return { ok: false };
    }
    const serverKey = check.status === "valid" && !!check.developer && check.role === "admin" ? "developer" : deviceLockRoleKey(check.role);
    if (check.status !== "valid" || serverKey !== record.role) {
      // Revoked, reset, expired, or a different role: forget it completely and require a code.
      clearAllDeviceLocks();
      clearVerifiedAccess();
      setDeviceLock(null);
      localStorage.removeItem("unlocked");
      localStorage.removeItem("refosRole");
      sessionStorage.removeItem("refosAdmin");
      try { await api.clearAccessSession(); } catch {}
      setLockNotice("This device's previous sign-in is no longer valid. Enter an access code to continue.");
      return { ok: false };
    }
    unlock(check.role, check.role === "admin", check.role, "", check.developer || false,!!check.globalAdmin,!!check.paired);
    return { ok: true };
  };

  if (!configured) return <ConfigError />;
  if (!syncBooted) return <FullPage>Connecting…</FullPage>;
  if (!activeEventId) return (
    <EventSelector
      theme={theme}
      onToggleTheme={() => setTheme(current => current === "dark" ? "light" : "dark")}
      events={eventChoices}
      loading={eventsLoading}
      error={eventChoiceError}
      onChoose={chooseEvent}
      onReload={() => setEventsReloadKey((key) => key + 1)}
      initialNotice={selectorNotice}
      onCreated={(ev) => {
        setEventChoices((current) => [ev, ...current.filter((item) => item.id !== ev.id)]);
        chooseEvent(ev.id);
      }}
    />
  );
  // Phase 7: a restored or linked event must not enter login or the event until its lifecycle is known.
  // If the event list cannot be loaded (for example offline), continue so an active event stays usable.
  if (!activeChoice && eventsLoading && !eventChoiceError) return <FullPage>Checking event…</FullPage>;
  if (activeChoice?.archivedAt || event?.archivedAt || archivedNoticeId === activeEventId) {
    return <ArchivedEventScreen eventId={activeEventId} choice={activeChoice} event={event} onBack={chooseAnotherEvent} />;
  }
  if (!accessChecked) return <FullPage>Checking event access…</FullPage>;
  if (!unlocked) return <LoginScreen allowQrInspection={qrEntryEvent.toLowerCase()===activeEventId.toLowerCase()} key={`${activeEventId}:${deviceLock ? "locked" : "open"}`} eventId={activeEventId} eventName={event?.name || activeChoice?.name} branding={activeChoice?.branding} onUnlock={unlock} onChooseEvent={chooseAnotherEvent}
    remembered={deviceLock ? { role: deviceLock.role, label: DEVICE_LOCK_ROLE_LABELS[deviceLock.role] } : null}
    onUnlockRemembered={unlockRemembered} notice={lockNotice}
    onEventDeleted={async (deletedId) => {
      // Emergency deletion succeeded: drop it from the list now, then leave the event
      // (clears refosActiveEventId, ?event=, and the access session) and reload the list.
      setEventChoices((current) => current.filter((ev) => ev.id !== deletedId));
      cleanUpDeletedEventPhotos(deletedId);
      setSelectorNotice("Event permanently deleted.");
      await chooseAnotherEvent();
    }} />;
  if (role === "skills_display") return <SkillsQueue key={activeEventId} eventId={activeEventId} eventName={event?.name || activeChoice?.name || "Skills Display"} displayOnly lockedDisplay onExitDisplay={lockToEventLogin}/>;
  if (!identityChecked) return <FullPage>Checking volunteer profile…</FullPage>;
  const refereeProfileRequired = role === "ref" && sessionStorage.getItem("refosAdmin") !== "1";
  if (!isDemoEvent(activeEventId) && !globalAdmin && !isFullDeveloper(developer) && (!meName || !meFullName || refereeProfileRequired && !["skills","match","both"].includes(refereeAssignment))) return <NameScreen me={who} refereeRequired={refereeProfileRequired} onIdentity={saveIdentity} />;
  if (loadErr) return (
    <FullPage>
      <div className="max-w-sm">
        <p className="font-semibold text-slate-700 dark:text-slate-200">Couldn't load the event</p>
        <p className="text-sm mt-1">{isDemoEvent(activeEventId)?"The demo could not be opened. Check your connection and try again.":"Check your connection and event access, then try again."}</p>
        <div className="mt-4 flex flex-wrap justify-center gap-3"><button type="button" onClick={()=>{setLoadErr(false);setEventLoadAttempt(value=>value+1);}} className="min-h-[44px] rounded-lg bg-indigo-700 px-4 py-2 text-white">Try again</button><button type="button" onClick={chooseAnotherEvent} className="min-h-[44px] rounded-lg border border-slate-400 px-4 py-2">Back to main page</button></div>
      </div>
    </FullPage>
  );
  if (!event) return <FullPage>Loading…</FullPage>;

  // Switching reuses the authenticated device session while every workspace stays event-scoped.
  const switchPairedEvent = async id => {
    const pair=await listPairedEvents(activeEventId);
    if(!pair.some(row=>row.id===id))throw Error("These events are no longer paired.");
    const access=await api.getMyEventAccessChecked(id);
    if(!access)throw Error("Access to the paired event is unavailable. Check with event leadership.");
    const version=await api.getIdentityResetVersion(id);
    localStorage.setItem(`refosIdentityResetVersion:${id}`,version);
    localStorage.setItem(identityKey(id),JSON.stringify(who));
    const section=sessionStorage.getItem(`refosWorkspaceView:${activeEventId}`);
    if(["matches","teams","robots"].includes(section))sessionStorage.setItem(`refosWorkspaceView:${id}`,section);
    const targetRole=access.role==='admin'?'ref':access.role;
    localStorage.setItem(`refosQuickStart:${id}:${targetRole}`,'1');
    clearDeviceLock(id);
    if(isVenueMode())rememberVerifiedAccess(id,access);
    chooseEvent(id);
  };
  const renderTracker = (league = null) => <Tracker key={`${event.id}:${syncMode}${league ? `:${league.session.id}` : ""}`} league={league} pairedEventSelector={<PairedEventSwitcher eventId={activeEventId} onSwitch={switchPairedEvent}/>} initialEvent={event} meName={who.nickname} meFullName={who.fullName} mePhone={who.phone} refereeAssignment={who.refereeAssignment} isDeveloper={developer} isGlobalAdmin={globalAdmin} role={role} theme={theme} onToggleTheme={() => setTheme((t) => (t === "dark" ? "light" : "dark"))} textScale={textScale} onCycleTextSize={cycleTextSize} onEditName={saveIdentity} onLock={lock} onLockToEventLogin={lockToEventLogin} onChooseEvent={chooseAnotherEvent}
    onEventArchived={() => setArchivedNoticeId(event.id)} onArchivedBySelf={chooseAnotherEvent}
    onEventFormatChanged={(updated) => setEvent((current) => ({ ...current, ...(updated || {}), format: "league" }))} />;
  // League events choose (or follow) a session before the workspace opens. Tournaments are unchanged.
  if (event.format === "league") return <LeagueShell key={event.id} event={event} renderTracker={renderTracker} onChooseEvent={chooseAnotherEvent} onLockToEventLogin={lockToEventLogin} />;
  api.setLeagueContext("", "");
  return renderTracker(null);
}

// ============================ LEAGUE EVENTS ============================
// A League is one Ref OS event with several sessions. This device works in ONE session at a time:
// the Active session by default. An Admin can open another session (kept for this browser tab).
// With no Active session, the League Overview is shown instead of the workspace, so records are
// never put into an arbitrary session.
const leaguePinKey = (eventId) => `refosLeagueSession:${eventId}`;
function LeagueShell({ event, renderTracker, onChooseEvent, onLockToEventLogin }) {
  const eventId = event.id;
  const [sessions, setSessions] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [teamCount, setTeamCount] = useState(null);
  const [followId, setFollowId] = useState("");
  const [pinnedId, setPinnedId] = useState(() => { try { return sessionStorage.getItem(leaguePinKey(eventId)) || ""; } catch { return ""; } });
  // Opened right after this device converted a Tournament into this League.
  const [overview, setOverview] = useState(() => {
    try { const open = sessionStorage.getItem("refosOpenLeagueOverview") === eventId; sessionStorage.removeItem("refosOpenLeagueOverview"); return open ? { isAdmin: true } : null; } catch { return null; }
  }); // { isAdmin } while the League Overview is open over the workspace
  const admin = (() => { try { return sessionStorage.getItem("refosAdmin") === "1"; } catch { return false; } })();

  const reload = useCallback(async () => {
    try {
      const list = await api.listLeagueSessions(eventId);
      setSessions(list);
      setLoadError("");
      return list;
    } catch (e) {
      setLoadError(e?.message || "Could not load the league sessions.");
      setSessions((current) => current || []);
      return null;
    }
  }, [eventId]);
  useEffect(() => {
    reload();
    const timer = setInterval(reload, 30000);
    const onFocus = () => reload();
    window.addEventListener("focus", onFocus);
    return () => { clearInterval(timer); window.removeEventListener("focus", onFocus); };
  }, [reload]);

  const list = sessions || [];
  const active = activeSessionOf(list);
  const exists = (id) => !!id && list.some((s) => s.id === id);
  // Follow the Active session when this device has not chosen one (first open, or its session was removed).
  useEffect(() => {
    if (active && !exists(followId)) setFollowId(active.id);
  }, [active?.id, followId, sessions]);
  const workingId = admin && exists(pinnedId) ? pinnedId : exists(followId) ? followId : "";
  const working = list.find((s) => s.id === workingId) || null;
  // A League converted from a Tournament: its first session owns the Tournament-era records.
  const legacyId = list.find((s) => s.converted)?.id || "";

  useEffect(() => {
    if (working) return;
    api.setLeagueContext(eventId, "", legacyId);
    api.listTeams(eventId).then((teams) => setTeamCount(teams.length)).catch(() => {});
  }, [eventId, working?.id, sessions]);

  const openSession = (id) => {
    const target = list.find((s) => s.id === id);
    if (!target) return;
    if (admin && target.status !== "active") {
      try { sessionStorage.setItem(leaguePinKey(eventId), id); } catch {}
      setPinnedId(id);
    } else {
      try { sessionStorage.removeItem(leaguePinKey(eventId)); } catch {}
      setPinnedId("");
    }
    setFollowId(id);
    setOverview(null);
  };
  const switchToActive = () => { if (active) openSession(active.id); };

  if (sessions === null) return <FullPage>Loading league…</FullPage>;
  const overviewProps = { eventId, eventName: event.name, sessions: list, workingSessionId: workingId, teamCount, onReload: reload, onOpenSession: openSession };
  if (!working) {
    api.setLeagueContext(eventId, "", legacyId);
    return (
      <>
        {loadError && <div className="bg-red-50 text-red-800 text-sm px-4 py-2 text-center">{loadError}</div>}
        <LeagueOverview mode="page" {...overviewProps} isAdmin={admin} onChooseEvent={onChooseEvent} onLock={onLockToEventLogin} />
      </>
    );
  }
  api.setLeagueContext(eventId, working.id, legacyId);
  const league = {
    legacySessionId: legacyId,
    eventId,
    eventName: event.name,
    sessions: sortSessions(list),
    session: working,
    activeSession: active,
    isActiveSession: working.status === "active",
    sessionName: (id) => list.find((s) => s.id === id)?.name || "",
    openOverview: (isAdmin) => setOverview({ isAdmin: !!isAdmin }),
    switchSession: openSession,
    switchToActive,
    reload,
  };
  return (
    <LeagueUiContext.Provider value={league}>
      {renderTracker(league)}
      {overview && <LeagueOverview mode="modal" {...overviewProps} teamCount={teamCount} isAdmin={overview.isAdmin} onClose={() => setOverview(null)} />}
    </LeagueUiContext.Provider>
  );
}

// Phase 7: shown for an old link or restored selection that points at an archived event.
// It never signs in, never restores, and offers only a way back to Choose VEX Event.
const ArchivedEventScreen = ({ eventId, choice, event, onBack }) => {
  const profile = resolveEventBranding(eventId, event || choice, choice?.branding);
  const archivedAt = choice?.archivedAt || event?.archivedAt;
  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 p-5 flex items-center justify-center">
      <div className="w-full max-w-md bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm p-6 text-center">
        <EventLogo src={profile.logo} fallback={profile.highlander ? "/logo.svg" : "/refos-logo.svg"} className="w-20 h-20 object-contain mx-auto mb-3 opacity-80" />
        <h1 className="text-lg font-bold text-slate-900 dark:text-white">{profile.name}</h1>
        <span className="inline-block mt-2 rounded-full border border-slate-300 dark:border-slate-600 bg-slate-100 dark:bg-slate-700 px-2.5 py-0.5 text-xs font-semibold text-slate-600 dark:text-slate-300">Archived</span>
        <p className="mt-4 text-slate-700 dark:text-slate-200 font-semibold">This event has been archived.</p>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {archivedAt ? `Archived ${formatEventDate(archivedAt)}. ` : ""}Its data is kept. An event Admin can restore it from Archived Events on Choose VEX Event.
        </p>
        <button type="button" onClick={onBack} className="w-full mt-5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold px-4 py-3">
          Back to Choose VEX Event
        </button>
      </div>
    </div>
  );
};

// After an event is permanently deleted: remove its photos from this device's cache, and ask the
// server-side cleanup function to delete its cloud photo objects (best effort; it retries next time).
const cleanUpDeletedEventPhotos = (eventId) => {
  photoCache.deleteEventCache(eventId);
  api.purgeDeletedEventPhotos().catch((error) => console.warn("Photo cleanup will retry on the next deletion", error));
};

const formatEventDate = (value) => {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
};

// Public directory: event discovery, creation, demo access, and creator contact information.
const DeveloperEventMap=lazy(()=>import('./components/DeveloperEventMap.jsx'));
const EventSelector = ({ events, loading, error, onChoose, onCreated, onReload, theme="light", onToggleTheme, initialNotice = "" }) => {
  const [demoRequest,setDemoRequest]=useState(0);
  const [selectorSection,setSelectorSection]=useState(()=>new URLSearchParams(window.location.search).get("page")==="guide"?"guide":new URLSearchParams(window.location.search).get("page")==="events"?"active":"about");
  const [refPortal,setRefPortal]=useState(()=>REFEREE_PORTAL_ENABLED && new URLSearchParams(window.location.search).has("refPortal"));
  const developerPage = new URLSearchParams(window.location.search).get('page') === 'developer' || new URLSearchParams(window.location.search).get('open') === 'universal-feedback';
  const developerSession=useDeveloperSession(developerPage);
  const developerPageUnlocked=developerSession.unlocked;
  const lockDeveloperPage=useCallback(()=>{developerSession.lock();setLiveActivityOpen(false);setUniversalFeedbackOpen(false);},[developerSession.lock]);
  const [eventMapOpen,setEventMapOpen] = useState(false);
  const [liveActivityOpen,setLiveActivityOpen] = useState(false);
  const [universalFeedbackOpen, setUniversalFeedbackOpen] = useState(()=>new URLSearchParams(window.location.search).get("open") === "universal-feedback");
  const [creating, setCreating] = useState(false);
  // Phase 7: active events by default; archived events in their own view.
  const [view, setView] = useState("active");
  const [restoringId, setRestoringId] = useState("");
  const [restoreCode, setRestoreCode] = useState("");
  const [restoreBusy, setRestoreBusy] = useState(false);
  const [restoreError, setRestoreError] = useState("");
  const [notice, setNotice] = useState(initialNotice);
  // Permanent deletion (archived events only). Deleted events disappear immediately.
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deletedIds, setDeletedIds] = useState(() => new Set());
  const [archivedNotice, setArchivedNotice] = useState("");
  const activeEvents = events.filter((ev) => !ev.archivedAt && !deletedIds.has(ev.id) && !isDemoEvent(ev.id) && ev.id !== RETIRED_IQ_DEMO_ID);
  const selectorEvents = developerPage ? events.filter(ev => !deletedIds.has(ev.id) && (developerSession.scope !== "NJ" || ["NJ","New Jersey"].includes(eventDirectoryLocation(ev).state))) : activeEvents;
  const programs = ["iq", "v5", "vexu", "air"].map(program => ({
    program,
    groups: groupEventsByState(selectorEvents.filter(event => (event.competitionProgram || "v5") === program)),
  })).filter(section => section.groups.length);
  const directoryEventCount=new Set(programs.flatMap(section=>section.groups.flatMap(group=>group.events.map(event=>event.id)))).size;
  const selectorGroups = programs.flatMap(({ program, groups }) =>
    groups.map(group => ({ ...group, key: program + ":" + group.name }))
  );
  const [expandedStates,setExpandedStates]=useState({});
  const allStatesExpanded=selectorGroups.filter(group=>group.name).every(group=>expandedStates[group.key]);

  const archivedEvents = events.filter((ev) => ev.archivedAt && !deletedIds.has(ev.id))
    .sort((a, b) => new Date(b.archivedAt).getTime() - new Date(a.archivedAt).getTime());

  const startRestore = (id) => { setRestoringId(id); setRestoreCode(""); setRestoreError(""); setArchivedNotice(""); };
  const deletePermanently = async (typedName, code) => {
    const ev = deleteTarget;
    if (!ev) return "invalid";
    const result = await api.deleteArchivedEvent(ev.id, typedName, code);
    if (result === "deleted") {
      cleanUpDeletedEventPhotos(ev.id);
      setDeletedIds((current) => new Set(current).add(ev.id));
      setDeleteTarget(null);
      setRestoringId("");
      setArchivedNotice("Event permanently deleted.");
      onReload?.();
    }
    return result;
  };
  const restore = async (ev) => {
    const code = restoreCode.trim().toUpperCase();
    if (!/^\d[A-Z]\d\d$/.test(code)) { setRestoreError("Enter the event’s Admin code or the Developer code."); return; }
    setRestoreBusy(true);
    setRestoreError("");
    try {
      const result = await api.restoreEvent(ev.id, code);
      if (result === "restored" || result === "active") {
        setRestoringId("");
        setRestoreCode("");
        setView("active");
        setNotice(`${ev.name || "The event"} was restored and is active again.`);
        onReload?.();
      } else if (result === "locked") {
        setRestoreError("Too many incorrect codes. Try again in a few minutes.");
      } else {
        setRestoreError("That code was not accepted. Use the event’s Admin code or the Developer code.");
      }
    } catch (e) {
      setRestoreError(e?.message || "Could not restore the event.");
    } finally {
      setRestoreBusy(false);
    }
  };
  const [name, setName] = useState("");
  const [adminCode, setAdminCode] = useState("");
  const [competitionProgram, setCompetitionProgram] = useState("");
  const [format, setFormat] = useState("tournament");
  const [firstSession, setFirstSession] = useState({ name: "Session 1", date: "" });
  const [vexEvent, setVexEvent] = useState(null);
  const [directoryLocation, setDirectoryLocation] = useState({country:'',state:''});
  const [vexLookupBusy, setVexLookupBusy] = useState(false);
  const receiveVexEvent = (details) => {
    setVexEvent(details);
    if (!details) return;
    setName(details.name);
    const detectedLocation = eventDirectoryLocation(details);
    if(detectedLocation.country) setDirectoryLocation(detectedLocation);
    const detectedProgram = detectEventProgram(details); if (detectedProgram) setCompetitionProgram(detectedProgram);
    if (details.eventType === "league" || details.eventType === "tournament") setFormat(details.eventType);
    if (details.eventType === "league" && details.start) setFirstSession(current => ({ ...current, date: details.start.slice(0,10) }));
  };
  const [createError, setCreateError] = useState("");
  const [saving, setSaving] = useState(false);

  const createEvent = async () => {
    if (vexLookupBusy || saving) return;
    const cleanName = name.trim();
    const cleanCode = adminCode.trim().toUpperCase();
    if (!["iq","v5","vexu","air"].includes(competitionProgram)) return setCreateError("Choose VEX IQ, V5RC, VEX U or VEX AIR.");
    if (vexEvent && detectEventProgram(vexEvent) && detectEventProgram(vexEvent) !== competitionProgram) return setCreateError("The selected program does not match the VEX event lookup. Choose the matching program or clear the lookup.");
    const locationError=eventLocationError(directoryLocation);
    if(locationError) return setCreateError(locationError);
    if (cleanName.length < 3) return setCreateError("Enter an event name.");
    if (!/^\d[A-Z]\d\d$/.test(cleanCode)) return setCreateError("Admin code must use the Ref OS 4 character format, for example 3S23.");
    setSaving(true);
    setCreateError("");
    try {
      const ev = await api.createVexEvent(cleanName, cleanCode, format);
      try { await api.upsertEventSetting(ev.id, "competition_program", { program:competitionProgram, label:programLabel(competitionProgram), manual:competitionProgram === "air" ? "pick-and-drop-1.2" : competitionProgram === "iq" ? "levelup-2.1" : null }); } catch { alert("The event was created, but its competition program could not be saved. Ask an Admin to set the program in Event Setup & Settings; do not create a duplicate event."); }
      try {
        await api.upsertEventSetting(ev.id, "event_location", {...directoryLocation,state:directoryLocation.state.trim()});
      } catch {
        alert("The event was created, but its location could not be saved. Set it in Event Setup & Settings.");
      }
      // League: optionally create (and start) the first session now. Later sessions are added
      // from the League Overview; they are never required up front.
      if (format === "league" && firstSession.name.trim()) {
        try {
          const created = await api.createLeagueSession(ev.id, { name: firstSession.name.trim(), type: "session", date: firstSession.date || null });
          await api.setLeagueSessionStatus(created.id, "active");
        } catch (sessionError) {
          alert(`The league was created, but its first session could not be: ${sessionError?.message || sessionError}. Create it from the League Overview.`);
        }
      }
      if (vexEvent) {
        try {
          const { teams: registeredTeams, ...details } = vexEvent;
          await api.upsertEventSetting(ev.id, "vex_event", { ...details, fetchedAt: new Date().toISOString() });
          await api.bulkUpsertTeams(ev.id, registeredTeams);
        } catch {
          alert("The event was created, but its VEX details or roster could not be fully saved. Open this existing event and import the teams from Tournament Manager; do not create a duplicate event.");
        }
      }
      if(vexEvent?.timezone){try{await saveDetectedEventTimezone({api,eventId:ev.id,details:vexEvent});}catch{alert('The event was created, but its detected timezone could not be saved. Set it in Event Setup & Settings.');}}
      onCreated({ ...ev, format, competitionProgram, ...directoryLocation });
    } catch (e) {
      setCreateError(e?.message || "Could not create the event.");
    } finally {
      setSaving(false);
    }
  };

  if(REFEREE_PORTAL_ENABLED && refPortal) return <RefereePortal onOpenEvent={id=>{setRefPortal(false);onReload?.();onChoose(id);}} onClose={()=>{setRefPortal(false);window.history.replaceState(null,"",window.location.pathname);onReload?.();}}/>;

  return (
  <div className="refos-event-selector refos-safe-page min-h-screen bg-slate-100 dark:bg-slate-900 text-slate-900 dark:text-slate-100 p-5 flex items-center justify-center">
    <EventSelectorSidebar active={view === "archived" ? "archived" : creating ? "create" : selectorSection} theme={theme} onToggleTheme={onToggleTheme} developerPage={developerPage} canArchive={developerPage&&developerPageUnlocked} onSelect={key=>{setSelectorSection(key);setView(key==='archived'?'archived':'active');setCreating(key==='create');setNotice('');setDemoRequest(value=>key==='demo'?value+1:0);window.scrollTo({top:0,left:0,behavior:'instant'});if(key==='create')requestAnimationFrame(()=>document.getElementById('refos-create-event')?.scrollIntoView({block:'start'}));}}/>
    <div className="refos-event-selector-content w-full max-w-xl">
      <div className="text-center mb-6">
        <img src="/refos-logo.svg" alt="Ref OS" className="h-20 mx-auto mb-3" />
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{!developerPage && selectorSection === "about" ? "Ref-OS - Referee Operating System" : !developerPage && selectorSection === "guide" ? "User Guide" : !developerPage && selectorSection === "creator" ? "About & Contact" : !developerPage && selectorSection === "venue" ? "Venue Server" : !developerPage && selectorSection === "demo" ? "Try the Ref-OS demo" : view === "archived" ? "Archived Events" : "Choose VEX Event"}</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{!developerPage && selectorSection === "about" ? "Tools for the volunteers who keep VEX events moving." : !developerPage && selectorSection === "guide" ? "Learn how to use REF-OS before your event." : !developerPage && selectorSection === "creator" ? null : !developerPage && selectorSection === "venue" ? "Set up local sharing for your event." : !developerPage && selectorSection === "demo" ? "Explore V5 Override with 32 fictional teams. Use demo code DEMOV5." : view === "archived" ? "Archived events keep all of their data. Use the event’s Admin code or the Developer code to restore one." : "Select the event this device is working at."}</p>
      </div>
      {!developerPage && selectorSection === "creator" ? (
        <main className="refos-welcome space-y-6" aria-label="About & Contact">
          <AboutFounder />
          <section className="refos-welcome-start">
            <h2 className="text-xl font-bold">Get in touch</h2>
            <p>Reach out for help setting up an event, to report a problem, or to share feedback.</p>
            <ul className="mt-2">
              <li><a className="inline-flex min-h-11 items-center underline" href="mailto:refos.app@gmail.com">Email refos.app@gmail.com</a></li>
              <li><a className="inline-flex min-h-11 items-center underline" href="https://www.instagram.com/refos.fyi/" target="_blank" rel="noopener noreferrer">Instagram @refos.fyi</a></li>
              <li className="flex min-h-11 items-center">Discord mpatel_ref</li>
            </ul>
          </section>
        </main>
      ) : !developerPage && selectorSection === "guide" ? <MainUserGuide onClose={()=>setSelectorSection("about")}/> : !developerPage && selectorSection === "venue" ? <VenueServerAccess/> : !developerPage && selectorSection === "about" ? <RefOsWelcome onEvents={()=>{setSelectorSection("active");window.scrollTo({top:0,left:0,behavior:'instant'});}} onDemo={()=>{setSelectorSection("demo");setDemoRequest(value=>value+1);window.scrollTo({top:0,left:0,behavior:'instant'});}}/> : !developerPage && selectorSection === "demo" ? <DemoLauncher key={demoRequest} openRequest={demoRequest} onChoose={onChoose}/> : <>
      {REFEREE_PORTAL_ENABLED && !developerPage && <button type="button" onClick={()=>setRefPortal(true)} className="mb-4 min-h-[44px] w-full rounded-xl bg-indigo-700 px-4 py-3 font-semibold text-white">Referee portal · Sign in or create account</button>}
      {developerPage && developerSession.error && <p role="alert" className="mb-3 text-sm text-red-700 dark:text-red-300">{developerSession.error}</p>}
      {developerPage && developerSession.checking ? <p className="py-4 text-center">Checking developer sign-in...</p> : developerPage && !developerPageUnlocked ? <DeveloperPageLock events={events} onUnlock={developerSession.unlock}/> : <>
      {developerPage && <>
      {!loading&&!error&&<p aria-label="Total events" className="mb-4 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 font-bold text-indigo-950 dark:border-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-100">{developerSession.scope==='NJ'?'Total NJ events':'Total events'}: {directoryEventCount}</p>}
      <a href="/" className="inline-flex items-center min-h-[44px] mb-3 font-semibold text-slate-600 dark:text-slate-300">Back to main page</a>
      <button type="button" disabled={developerSession.signingOut} onClick={async()=>{await developerSession.signOut();setLiveActivityOpen(false);setUniversalFeedbackOpen(false);}} className="mb-4 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-4 py-3 font-semibold disabled:opacity-50 dark:border-slate-600 dark:bg-slate-800">{developerSession.signingOut?"Signing out...":"Sign Out"}</button>
      {developerSession.scope !== "NJ" && <>
      {eventMapOpen?<Suspense fallback={<p className="mb-4 p-4">Loading event map...</p>}><DeveloperEventMap service={eventApi} events={selectorEvents} onOpen={onChoose} onReload={onReload} onClose={()=>setEventMapOpen(false)}/></Suspense>:<button type="button" onClick={()=>setEventMapOpen(true)} className="w-full min-h-[44px] mb-4 rounded-xl border border-sky-300 bg-white dark:bg-slate-800 p-3 font-semibold">Event globe and map - Developer only</button>}
      <DeveloperAccessManager onLock={lockDeveloperPage}/>
      <DeveloperTestEvents onOpen={onChoose} onDeleted={cleanUpDeletedEventPhotos}/>
      {liveActivityOpen ? <DeveloperLiveActivity isDeveloper events={events} onClose={()=>setLiveActivityOpen(false)}/> : <button type="button" onClick={()=>setLiveActivityOpen(true)} className="w-full min-h-[44px] mb-4 rounded-xl border border-sky-300 bg-white dark:bg-slate-800 p-3 font-semibold">Live user activity · Developer only</button>}
      {universalFeedbackOpen ? <UniversalFeedback isDeveloper events={events} onClose={()=>setUniversalFeedbackOpen(false)}/> : <button type="button" onClick={()=>setUniversalFeedbackOpen(true)} className="w-full min-h-[44px] mb-4 rounded-xl border border-sky-300 bg-white dark:bg-slate-800 p-3 font-semibold">Universal Feedback · Developer only</button>}
      </>}
      </>}
      {!universalFeedbackOpen && <>
      {notice && view === "active" && (
        <div className="mb-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200">{notice}</div>
      )}
      {view === "archived" ? (
        <>
          <button type="button" onClick={() => { setView("active"); setSelectorSection("active"); setRestoringId(""); setArchivedNotice(""); }}
            className="mb-3 inline-flex items-center gap-1 text-sm font-semibold text-slate-600 dark:text-slate-300">
            <ChevronLeft size={18} /> Back to Active Events
          </button>
          {archivedNotice && (
            <div className="mb-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200">{archivedNotice}</div>
          )}
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm p-4 space-y-3">
            {loading && <p className="text-center text-slate-500 py-8">Loading events…</p>}
            {!loading && error && <p role="alert" className="text-center text-red-600 py-5">{error} <button type="button" className="min-h-[44px] px-3 underline" onClick={onReload}>Reload events</button></p>}
            {!loading && !error && archivedEvents.length === 0 && (
              <p className="text-center text-slate-500 py-8">No events are archived.</p>
            )}
            {!loading && !error && archivedEvents.map((ev) => {
              const profile = resolveEventBranding(ev.id, ev, ev.branding);
              const showShort = profile.hasSavedShortName && profile.shortName.toLowerCase() !== profile.name.toLowerCase();
              const open = restoringId === ev.id;
              return (
                <div key={ev.id} className="rounded-xl border border-slate-200 dark:border-slate-700 p-4">
                  <div className="flex items-center gap-4">
                    <EventLogo src={profile.logo} fallback={profile.highlander ? "/logo.svg" : "/refos-logo.svg"} className="w-12 h-12 object-contain rounded-lg shrink-0 opacity-80" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-semibold text-slate-900 dark:text-white truncate">{profile.name}</span>
                        <span className="shrink-0 rounded-full border border-slate-300 dark:border-slate-600 bg-slate-100 dark:bg-slate-700 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">Archived</span>
                      </div>
                      {showShort && <div className="text-xs text-slate-500 dark:text-slate-400 truncate">{profile.shortName}</div>}
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {ev.format === "league" ? `League${ev.sessionCount ? ` · ${ev.sessionCount} session${ev.sessionCount === 1 ? "" : "s"}` : ""} · ` : ""}Archived {formatEventDate(ev.archivedAt)}{ev.createdAt ? ` · Created ${formatEventDate(ev.createdAt)}` : ""}
                      </div>
                    </div>
                  </div>
                  {!open ? (
                    <>
                      <button type="button" onClick={() => startRestore(ev.id)}
                        className="w-full mt-3 rounded-lg border border-slate-300 dark:border-slate-600 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 flex items-center justify-center gap-2">
                        <RotateCcw size={16} /> Restore Event
                      </button>
                      {!profile.highlander && (
                        <button type="button" onClick={() => { setDeleteTarget(ev); setArchivedNotice(""); }}
                          className="w-full mt-2 rounded-lg border border-red-300 dark:border-red-800 px-4 py-2.5 text-sm font-semibold text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/30 flex items-center justify-center gap-2">
                          <Trash2 size={16} /> Delete Permanently
                        </button>
                      )}
                    </>
                  ) : (
                    <div className="mt-3 rounded-lg bg-slate-50 dark:bg-slate-900/50 p-3">
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">Event Admin code or Developer code</label>
                      <input value={restoreCode} onChange={(e) => { setRestoreCode(e.target.value.toUpperCase()); setRestoreError(""); }} maxLength={4} placeholder="3S23"
                        autoCapitalize="characters" autoCorrect="off" spellCheck={false} disabled={restoreBusy}
                        onKeyDown={(e) => e.key === "Enter" && restore(ev)}
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-3 font-mono tracking-widest text-slate-900 dark:text-white" />
                      <p className="text-xs text-slate-500 mt-2">Restoring returns this event to the active list with all of its data, branding, and access codes.</p>
                      {restoreError && <p className="text-sm text-red-600 dark:text-red-400 mt-2">{restoreError}</p>}
                      <div className="flex gap-2 mt-3">
                        <button type="button" disabled={restoreBusy} onClick={() => setRestoringId("")}
                          className="flex-1 rounded-xl border border-slate-300 dark:border-slate-600 px-4 py-2.5 font-semibold disabled:opacity-50">Cancel</button>
                        <button type="button" disabled={restoreBusy} onClick={() => restore(ev)}
                          className="flex-1 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-4 py-2.5 font-semibold disabled:opacity-50">{restoreBusy ? "Restoring…" : "Restore Event"}</button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      ) : (
      <>
      <div className="refos-event-catalog bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm p-4 space-y-3">
        {loading && <p className="text-center text-slate-500 py-8">Loading events…</p>}
        {!loading && error && <p className="text-center text-red-600 py-5">{error}</p>}
        {!loading && !error && selectorEvents.length === 0 && (
          <p className="text-center text-slate-500 py-8">No active Ref OS events are available.</p>
        )}
        {!loading && !error && selectorGroups.some(group=>group.name) && <button type="button" className="refos-expand-events min-h-[44px] rounded-lg border border-slate-300 dark:border-slate-600 px-4 py-2 font-semibold hover:bg-slate-50 dark:hover:bg-slate-700" onClick={()=>setExpandedStates(Object.fromEntries(selectorGroups.filter(group=>group.name).map(group=>[group.key,!allStatesExpanded])))}>{allStatesExpanded ? "Collapse all" : "Expand all"}</button>}
        {!loading && !error && programs.map(({program, groups})=><React.Fragment key={program}>
          <h3 className="col-span-full text-lg font-bold text-slate-900 dark:text-white">{programLabel(program)}</h3>
          {groups.map(group=>{
          const groupKey=program+":"+group.name;
          const cards=group.events.map((ev) => {
          const profile = resolveEventBranding(ev.id, ev, ev.branding);
          const eventDate = formatLinkedEventDates(ev.vexEventCode,ev.eventStart,ev.eventEnd);
          const showShort = profile.hasSavedShortName && profile.shortName.toLowerCase() !== profile.name.toLowerCase();
          const branded = profile.accentSource !== "default";
          return (
            <div key={ev.id}>
            <button type="button" onClick={() => onChoose(ev.id)}
              className="w-full flex items-center gap-4 rounded-xl border border-slate-200 dark:border-slate-700 p-4 text-left hover:bg-slate-50 dark:hover:bg-slate-700 transition"
              style={branded ? { borderLeftWidth: 4, borderLeftColor: profile.accent } : undefined}>
              <EventLogo src={profile.logo} fallback={profile.highlander ? "/logo.svg" : "/refos-logo.svg"} className="w-12 h-12 object-contain rounded-lg shrink-0" />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-slate-900 dark:text-white truncate">{profile.name}{ev.archivedAt ? ' · Archived' : ''}</span>
                <span className="block text-xs text-slate-500 dark:text-slate-400 mt-1 truncate">
                  {ev.format === "league"
                    ? <><span className="font-semibold text-slate-700 dark:text-slate-200">League</span>{ev.activeSessionName ? ` • ${ev.activeSessionName} Active` : " • No session active"}{showShort ? ` · ${profile.shortName}` : ""}</>
                    : showShort ? `${profile.shortName} · Tournament` : "Tournament"}
                </span>
                {eventDate && <span className="block text-sm text-slate-600 dark:text-slate-300 mt-1">{eventDate}</span>}
              </span>
              <ChevronRight size={20} className="text-slate-400" />
            </button>
            {vexEventLink(ev.vexEventCode) && <a href={vexEventLink(ev.vexEventCode)} target="_blank" rel="noopener noreferrer" aria-label={`View ${profile.name} on VEX Events (opens in a new tab)`} className="inline-flex min-h-[44px] items-center gap-2 px-4 py-2 text-sm font-semibold text-blue-700 dark:text-blue-300 underline rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600"><ExternalLink size={16} aria-hidden="true" />View on VEX Events</a>}
            </div>
          );
        });
          return group.name ? <details key={groupKey} open={!!expandedStates[groupKey]} onToggle={event=>{const open=event.currentTarget.open;setExpandedStates(previous=>previous[groupKey]===open?previous:{...previous,[groupKey]:open});}} className="rounded-xl border border-slate-200 dark:border-slate-700">
            <summary className="min-h-[48px] cursor-pointer rounded-xl px-4 py-3 font-semibold text-slate-900 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600">{group.name} ({group.events.length})</summary>
            <div className="space-y-3 p-3 pt-0">{cards}</div>
          </details> : <React.Fragment key="main-events">{cards}</React.Fragment>;
        })}
        </React.Fragment>)}
      </div>
        {!creating ? (
          <button type="button" onClick={() => setCreating(true)}
            className="sm:hidden w-full mt-4 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold px-4 py-3">
            + Create VEX Event
          </button>
        ) : (
          <div id="refos-create-event" className="mt-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm p-4">
            <h2 className="font-bold text-slate-900 dark:text-white">Create VEX Event</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 mb-4">Create the event shell now. Use TM Sync Center after login to import teams, schedules, rankings, skills, and alliances.</p>
            <EventProgramChoice value={competitionProgram} onChange={setCompetitionProgram} disabled={saving || vexLookupBusy} />
            <VexEventLookup expectedProgram={competitionProgram||undefined} onLookup={api.lookupVexEvent} onSearch={api.searchVexEvents} onResult={receiveVexEvent} disabled={saving} onBusy={setVexLookupBusy} />
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">Event name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Example: NJ State Championship"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-3 text-slate-900 dark:text-white mb-3" />
            <div className="mb-3"><EventLocationFields value={directoryLocation} onChange={setDirectoryLocation} disabled={saving || vexLookupBusy} /></div>
            <fieldset className="mb-3">
              <legend className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">Event Format</legend>
              <div className="grid grid-cols-2 gap-2">
                {[["tournament", "Tournament", "One event day or weekend"], ["league", "League", "Several league sessions"]].map(([value, label, hint]) => (
                  <button key={value} type="button" role="radio" aria-checked={format === value} onClick={() => setFormat(value)}
                    className={`rounded-xl border-2 px-3 py-2.5 text-left ${format === value ? "border-blue-600 bg-blue-50 dark:bg-blue-950/30" : "border-slate-200 dark:border-slate-700"}`}>
                    <span className="block font-semibold text-slate-900 dark:text-white">{label}</span>
                    <span className="block text-xs text-slate-500 dark:text-slate-400">{hint}</span>
                  </button>
                ))}
              </div>
            </fieldset>
            {format === "league" && (
              <div className="mb-3 rounded-xl border border-slate-200 dark:border-slate-700 p-3">
                <div className="text-sm font-semibold text-slate-800 dark:text-slate-100">Create First Session</div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">Optional. More sessions can be added later from the League Overview. Clear the name to skip.</p>
                <div className="grid grid-cols-2 gap-2">
                  <input value={firstSession.name} onChange={(e) => setFirstSession((cur) => ({ ...cur, name: e.target.value }))} maxLength={80} placeholder="Session 1" aria-label="First session name"
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm text-slate-900 dark:text-white" />
                  <input type="date" value={firstSession.date} onChange={(e) => setFirstSession((cur) => ({ ...cur, date: e.target.value }))} aria-label="First session date"
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm text-slate-900 dark:text-white" />
                </div>
              </div>
            )}
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">Admin access code</label>
            <p className="mb-2 text-sm text-slate-600 dark:text-slate-300">Use an event admin code, or your developer code to let the first person joining create the admin code.</p>
            <input value={adminCode} onChange={(e) => setAdminCode(e.target.value.toUpperCase())} maxLength={4} placeholder="3S23"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-3 text-slate-900 dark:text-white" />
            <p className="text-xs text-slate-500 mt-2">Volunteer role codes can be configured from inside the event after creation.</p>
            {createError && <p className="text-sm text-red-600 mt-3">{createError}</p>}
            <div className="flex gap-2 mt-4">
              <button type="button" onClick={() => { setCreating(false); setCreateError(""); }}
                className="flex-1 rounded-xl border border-slate-300 dark:border-slate-600 px-4 py-3 font-semibold">Cancel</button>
              <button type="button" disabled={saving || vexLookupBusy} onClick={createEvent}
                className="flex-1 rounded-xl bg-blue-600 text-white px-4 py-3 font-semibold disabled:opacity-50">{saving ? "Creating…" : "Create Event"}</button>
            </div>
          </div>
        )}
      </>
      )}
      </>}
      <p className="text-xs text-center text-slate-400 mt-4">Ref OS 2.0 · Event Selector</p>
      {!developerPage && <a href="/?page=developer" className="sm:hidden mx-auto mt-1 flex w-fit min-h-[44px] items-center justify-center rounded px-2 text-xs font-medium text-slate-500 dark:text-slate-400 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-600">Developer login</a>}
      </>}
      </>}
      {!developerPage && selectorSection === "about" && <footer className="mt-8 pb-4 text-center text-sm text-slate-600 dark:text-slate-300">Created by Maharshi Patel · <a href="https://www.instagram.com/mpatel_ref/" target="_blank" rel="noopener noreferrer" className="underline">@mpatel_ref</a> · v{APP_VERSION}</footer>}
      {deleteTarget && (
        <DeleteEventModal event={deleteTarget} profile={resolveEventBranding(deleteTarget.id, deleteTarget, deleteTarget.branding)}
          onDelete={deletePermanently} onClose={() => setDeleteTarget(null)} />
      )}
    </div>
  </div>
  );
};

const FullPage = ({ children }) => (
  <div className="min-h-screen grid place-items-center bg-slate-100 dark:bg-slate-700 text-slate-400 font-sans p-6 text-center">{children}</div>
);
const ConfigError = () => (
  <FullPage>
    <div className="max-w-sm">
      <p className="font-semibold text-slate-700 dark:text-slate-200">Not configured yet</p>
      <p className="text-sm mt-1">Copy <code>.env.example</code> to <code>.env</code> and add your Supabase URL and anon key, then restart.</p>
    </div>
  </FullPage>
);

/* ==================================================================== */
/*  TRACKER (the main app, scoped to one event)                        */
/* ==================================================================== */
// Division navigation: select a division and reset the page when switching main sections.
function Tracker(props) {
  const eventId=props.initialEvent.id;
  const [view, setView] = useState(()=>{
    if(new URLSearchParams(window.location.search).get("skillsDisplay")==="1" && !["judge","inspection","emcee"].includes(props.role))return "skills-queue";
    const saved=sessionStorage.getItem(`refosWorkspaceView:${eventId}`);
    return props.role==="judge"?"judging":props.role==="inspection"?"robots":["matches","teams","robots"].includes(saved)?saved:"matches";
  });
  useEffect(()=>{sessionStorage.setItem(`refosWorkspaceView:${eventId}`,view);},[eventId,view]);
  useEffect(()=>{if(view==="interviews")setView(props.role==="judge"?"judging":"matches");},[view,props.isDeveloper,props.role]);
  useLayoutEffect(()=>{window.scrollTo({top:0,left:0,behavior:"instant"});},[view]);
  const [divisions,setDivisions]=useState([]);
  const storageKey=`refosDivision:${eventId}:${props.league?.session?.id||''}`;
  const [selected,setSelected]=useState(()=>{try{return Number(localStorage.getItem(storageKey))||0;}catch{return 0;}});
  useEffect(()=>{
    let active=true;
    const load=async()=>{if(document.hidden)return;try{const setting=await eventApi.getEventSetting(eventId,'vex_divisions');const rows=setting?.value?.divisions||[];if(active)setDivisions(rows);}catch{}};
    load();const timer=setInterval(load,15000);return()=>{active=false;clearInterval(timer);};
  },[eventId]);
  const divisionId=divisions.length>1?(divisions.some(d=>d.id===selected)?selected:divisions[0].id):0;
  return <EventTmSync>

    <DivisionTracker key={`${eventId}:${divisionId}`} {...props} view={view} setView={setView} divisionId={divisionId} divisionCatalog={divisions} onSaveDivisions={async rows=>{const valid=validateDivisions(rows);await eventApi.upsertEventSetting(eventId,'vex_divisions',{divisions:valid});setDivisions(valid);}} divisionSelector={divisions.length>0 && <div className="px-4 py-3 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700"><label className="flex flex-wrap items-center gap-3 font-semibold">Division<select aria-label="Event division" value={divisions.length===1?divisions[0].id:divisionId} onChange={e=>{const value=Number(e.target.value);setSelected(value);localStorage.setItem(storageKey,String(value));}} className="min-h-[44px] min-w-0 max-w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3">{divisions.map(d=><option key={d.id} value={d.id}>{d.name}</option>)}</select></label></div>} onDiscoverTmDivisions={async rows=>{const existing=await eventApi.getEventSetting(eventId,'vex_divisions');const merged=mergeDivisions(existing?.value?.divisions || [],rows);await eventApi.upsertEventSetting(eventId,'vex_divisions',{divisions:merged});setDivisions(merged);return merged;}}/>
  </EventTmSync>;
}
// Event workspace: state and actions belong to the selected event, division, and league session.
function DivisionTracker({ view, setView, divisionId=0, divisionCatalog=[], divisionSelector=null, pairedEventSelector=null, onSaveDivisions, onDiscoverTmDivisions, league = null, initialEvent, meName, meFullName, mePhone, refereeAssignment, isDeveloper = false, isGlobalAdmin = false, role, theme, onToggleTheme, textScale, onCycleTextSize, onEditName, onLock, onLockToEventLogin, onChooseEvent, onEventArchived, onArchivedBySelf, onEventFormatChanged }) {
  // League events: this workspace is bound to ONE league session (league.session). Session-scoped
  // reads and writes are limited to it by api.js; null for Tournament events.
  const leagueSessionId = league?.session?.id || null;
  const leagueReloadRef = useRef(null);
  leagueReloadRef.current = league?.reload || null;
  // Queued writes made in another session of this league are kept and synced, but not shown here.
  const opInSession = (op, sessionOf) => (!leagueSessionId || !sessionOf(op) || sessionOf(op) === leagueSessionId) && (op.kind !== "violation" || !op.row?.match_info || Number(op.row.match_info.division || 0) === divisionId);
  // Per-session device keys; a converted League's first session reuses its Tournament-era value.
  const sessionStoreKey = (base) => `${base}${leagueSessionId ? `:${leagueSessionId}` : ""}`;
  const readSessionStore = (base) => {
    try { return localStorage.getItem(sessionStoreKey(base)) ?? (leagueSessionId && leagueSessionId === league?.legacySessionId ? localStorage.getItem(base) : null); }
    catch { return null; }
  };
  // Local Venue Server (Phase 1): status for the header badge and the Sync Status panel.
  const venueMode = isVenueMode();
  const [venueStatus, setVenueStatus] = useState(() => venueSync.getStatus());
  // Reopen the panel after a mode switch remounts this screen.
  const [showSyncStatus, setShowSyncStatus] = useState(() => {
    try { const reopen = sessionStorage.getItem("refosOpenSyncStatus") === "1"; sessionStorage.removeItem("refosOpenSyncStatus"); return reopen; } catch { return false; }
  });
  useEffect(() => {
    if (!venueMode) return undefined;
    venueSync.activate(initialEvent.id);
    return venueSync.onStatus(setVenueStatus);
  }, [venueMode, initialEvent.id]);
  useEffect(() => { venueSync.setDeviceLabel(meName); }, [meName]);
  // Lock This Device asks where to go first (Main Screen / Event Main Page / Cancel).
  const [showLockChoice, setShowLockChoice] = useState(false);
  const [canReturnToRefereePortal, setCanReturnToRefereePortal] = useState(false);
  useEffect(() => {
    if (!showLockChoice) return;
    let live = true;
    setCanReturnToRefereePortal(false);
    accountUser().then(user => { if (live) setCanReturnToRefereePortal(!!user); }).catch(() => {});
    return () => { live = false; };
  }, [showLockChoice]);
  const returnToRefereePortal = async () => {
    await onLockToEventLogin();
    localStorage.removeItem("refosActiveEventId");
    const url = new URL(window.location.href);
    url.search = "?refPortal=1";
    url.hash = "";
    window.location.assign(url.toString());
  };
  const [lockBusy, setLockBusy] = useState(false);
  const runLock = async (action) => {
    setLockBusy(true);
    try { await action(); }
    catch (error) { setLockBusy(false); alert(error?.message || "Could not lock this device."); }
  };
  const isJudge = role === "judge";
  const isEmcee = role === "emcee";
  const [emceeStatsRefresh,setEmceeStatsRefresh]=useState(0);
  const isInspection = role === "inspection";
  const eventId = initialEvent.id;
  const api = useMemo(()=>createDivisionApi(eventApi,eventId,divisionId,undefined,divisionCatalog.length>1),[eventId,divisionId,divisionCatalog.length]);
  const isHighlander = eventId === EVENT_ID;
  const [event, setEvent] = useState(initialEvent);
  const [teams, setTeams] = useState([]);
  const [viols, setViols] = useState([]);
  const violationWriteRevision = useRef(0);
  const [ready, setReady] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncedAt, setSyncedAt] = useState(0);
  const [online, setOnline] = useState(typeof navigator === "undefined" || navigator.onLine !== false);
  const [cloudReachable, setCloudReachable] = useState(null);
  const [queuedWrites, setQueuedWrites] = useState(0);
  const [lastCloudError, setLastCloudError] = useState("");
  // Shared event records: load schedules, teams, violations, and supporting data.
  const [matches, setMatches] = useState({}); // { [num]: {red:[], blue:[]} }
  const [operationRows,setOperationRows]=useState([]);
  const [robotStartRows,setRobotStartRows]=useState([]);
  const [robotStartError,setRobotStartError]=useState("");
  const [rules, setRules] = useState([]);      // [{ code, desc, category }]
  const [presence, setPresence] = useState([]); // [{ name, ... }] currently online
  const [refRoster, setRefRoster] = useState([]); // refs seen at this event, including offline
  const [currentUserId, setCurrentUserId] = useState(null);
  const undoneViolationIdsRef = useRef(new Set());
  const pendingCount = viols.filter((v) => v._pending).length;

  useEffect(() => {
    let live = true;
    let checking = false;
    const verifyAccess = async () => {
      if (checking) return;
      checking = true;
      try {
        const allowed = await api.hasCurrentEventAccess(eventId);
        if (live && !allowed) await onLock();
      } catch {
        // A failed network request must not sign out an offline event device.
      } finally {
        checking = false;
      }
    };
    const timer = window.setInterval(verifyAccess, 5000);
    window.addEventListener("focus", verifyAccess);
    return () => {
      live = false;
      window.clearInterval(timer);
      window.removeEventListener("focus", verifyAccess);
    };
  }, [eventId, onLock]);

  const [lastMatch, setLastMatch] = useState(() => {
    try { return JSON.parse(readSessionStore(`lastMatch:${eventId}`)) || { phase: "qual", num: "" }; }
    catch { return { phase: "qual", num: "" }; }
  });

  const [openTeam, setOpenTeam] = useState(null);
  const [openMatch, setOpenMatch] = useState(null);
  const [openRobot, setOpenRobot] = useState(null);
  const [robotStage, setRobotStage] = useState("regular");
  const matchHistoryScroll = useRef(0);
  // Same-document history keeps device Back inside the current event workspace.
  const detailNavigation = useRef(null);
  detailNavigation.current = { openTeam, openMatch, openRobot, view };
  useEffect(() => {
    const back = event => {
      if(event.refosOverlayHandled)return;
      const restored = event.state?.refosWorkspace;
      if (restored?.eventId === eventId && restored.divisionId === divisionId) {
        setOpenTeam(restored.openTeam); setOpenMatch(restored.openMatch); setOpenRobot(restored.openRobot); setView(restored.view);
        return;
      }
      const state = detailNavigation.current;
      if (state.openTeam) { setOpenTeam(null); if (state.openMatch) requestAnimationFrame(() => window.scrollTo({top:matchHistoryScroll.current,behavior:"instant"})); }
      else if (state.openRobot) setOpenRobot(null);
      else if (state.openMatch) setOpenMatch(null);
    };
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, [eventId, divisionId, setView]);
  useEffect(() => {
    if (window.history.state?.refosWorkspace?.eventId === eventId) window.history.replaceState({...window.history.state,refosWorkspace:{eventId,divisionId,openTeam,openMatch,openRobot,view}}, "");
  }, [eventId,divisionId,openTeam,openMatch,openRobot,view]);
  const pushDetailHistory = () => {
    const current = {...window.history.state,refosWorkspace:{eventId,divisionId,...detailNavigation.current}};
    window.history.replaceState(current, "");
    window.history.pushState({...current,refosDetail:true}, "");
  };
  const closeDetail = () => { if (window.history.state?.refosDetail) window.history.back(); else if (openTeam) setOpenTeam(null); else {setOpenMatch(null);setOpenRobot(null);} };
  const viewMatchTeamHistory = number => { matchHistoryScroll.current=window.scrollY; pushDetailHistory(); setOpenTeam(number); };
  useLayoutEffect(() => { if (!openTeam && openMatch && matchHistoryScroll.current) window.scrollTo({top:matchHistoryScroll.current,behavior:"instant"}); }, [openTeam]);
  const [iqPhase, setIqPhase] = useState("qual");
  const matchListState = useRef({});
  const listScroll = useRef(null);
  const hasListDetail = Boolean(openTeam || openMatch || openRobot);
  const openListDetail = (setDetail, id) => {
    if (!hasListDetail) listScroll.current = { view, top: window.scrollY };
    pushDetailHistory();
    setDetail(id);
  };
  const openTeamFromList = id => openListDetail(setOpenTeam, id);
  const openMatchFromList = id => openListDetail(setOpenMatch, id);
  const openRobotFromList = id => openListDetail(setOpenRobot, id);
  useLayoutEffect(() => {
    const previous = listScroll.current;
    if (!previous) return;
    if (previous.view === view) {
      window.scrollTo({ top: hasListDetail ? 0 : previous.top, behavior: "instant" });
    }
    if (!hasListDetail || previous.view !== view) listScroll.current = null;
  }, [hasListDetail, view]);
  const [query, setQuery] = useState("");
  const [showTeamScanner, setShowTeamScanner] = useState(false);
  const [lightbox, setLightbox] = useState(null);
  const [menu, setMenu] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  useBackDismiss(menu,()=>setMenu(false));
  useBackDismiss(mobileNavOpen,()=>setMobileNavOpen(false));
  useEffect(()=>{if(menu||mobileNavOpen)resetViewport();},[menu,mobileNavOpen]);
  useEffect(()=>{
    const back=event=>{
      if(event.defaultPrevented)return;
      const overlays=[...document.querySelectorAll('[role="dialog"],.fixed.inset-0')].filter(node=>node.getBoundingClientRect().width>0).sort((a,b)=>(parseInt(getComputedStyle(b).zIndex)||0)-(parseInt(getComputedStyle(a).zIndex)||0));
      const dismiss=overlays[0]&&[...overlays[0].querySelectorAll('button')].find(button=>!button.disabled&&/^(close|cancel|back)\b/i.test(button.getAttribute('aria-label')||button.textContent.trim()));
      if(dismiss){event.preventDefault();dismiss.click();return;}
      if(openTeam||openMatch||openRobot){event.preventDefault();closeDetail();}
      else if(view!==(isInspection?'robots':isJudge?'judging':'matches')){event.preventDefault();setView(isInspection?'robots':isJudge?'judging':'matches');}
      else {event.preventDefault();onChooseEvent();}
    };
    window.addEventListener('refos:android-back',back);return()=>window.removeEventListener('refos:android-back',back);
  },[openTeam,openMatch,openRobot,view,isInspection,isJudge,setView,onChooseEvent]);
  const [footerVisible, setFooterVisible] = useState(false);
  const workspaceFooterRef = useRef(null);
  const [importPreview, setImportPreview] = useState(null); // { title, chips, warnings, resolve }
  // League: every import preview names the session the files go into.
  const confirmImport = (p) => new Promise((resolve) => setImportPreview({ ...p, chips: league ? [{ label: `Into ${league.session.name}` }, ...(p.chips || [])] : p.chips, resolve }));
  const [importing, setImporting] = useState(null); // { label, done, total } | null while an import is writing
  const [navDismissed,setNavDismissed] = useState(false);
  const menuRef = useRef(null);
  useMenuViewport(menuRef, menu);
  useMenuIdle(menuRef,menu,setMenu);

  useEffect(() => {
    const footer = workspaceFooterRef.current;
    if (!footer || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setFooterVisible(entry.isIntersecting), { threshold: 0.1 });
    observer.observe(footer);
    return () => observer.disconnect();
  }, [view, ready]);

  const [installPrompt, setInstallPrompt] = useState(null);
  const [showInstallHelp, setShowInstallHelp] = useState(false);
  const [isInstalled, setIsInstalled] = useState(() =>
    typeof window !== "undefined" && (window.matchMedia?.("(display-mode: standalone)").matches || window.navigator.standalone === true)
  );
  const isAndroid = typeof navigator !== "undefined" && /Android/i.test(navigator.userAgent); // covers Chrome + Samsung Internet
  const matchFileRef = useRef(null);
  const teamFileRef = useRef(null);
  const scoreFileRef = useRef(null);
  const rankingFileRef = useRef(null);
  const ruleImportRef = useRef(null);
  const skillsFileRef = useRef(null);
  const allianceFileRef = useRef(null);
  // Phase 5: TM Driven Event Setup (multi-file TM Event Package).
  const tmPackageFileRef = useRef(null);
  const tmImportersRef = useRef({});
  const tmSyncStatusRef = useRef({});
  const tmPackageMountedRef = useRef(true);
  const [tmPackageRunning, setTmPackageRunning] = useState(false);
  useEffect(() => {
    tmPackageMountedRef.current = true;
    return () => { tmPackageMountedRef.current = false; };
  }, []);
  const [logFor, setLogFor] = useState(null);
  const [noms, setNoms] = useState([]);
  const [finalists, setFinalists] = useState(new Set()); // `${award}::${team}`
  const [watchNotes, setWatchNotes] = useState([]);
  const [fieldLog, setFieldLog] = useState([]);
  const [fieldResetChecks, setFieldResetChecks] = useState([]);
  // Configuration: reconcile server settings with recent local writes.
  const [eventSettings, setEventSettings] = useState({});


  const [programLookupError, setProgramLookupError] = useState("");
  const storedProgram = eventSettings?.competition_program?.value?.program || initialEvent.competitionProgram || 'v5';
  const competitionProgram = storedProgram==='v5'&&['vexu','air'].includes(eventCodeProgram(eventSettings?.vex_event?.value?.code))?eventCodeProgram(eventSettings?.vex_event?.value?.code):storedProgram;
  const isAIR = competitionProgram === 'air';
  // Existing isIQ UI flags select shared-score teamwork layouts for both programs.
  const isIQ = competitionProgram === 'iq' || isAIR;
  const requiredRobotPhotos = normalizeRequiredRobotPhotos(eventSettings?.robot_photo_requirements?.value?.required);
  const [photoRequirementsError, setPhotoRequirementsError] = useState("");

  // Settings this device just saved. A realtime or focus refresh can return a server
  // snapshot read before that save committed; keep the just-saved row until the server
  // snapshot catches up, instead of letting the older snapshot overwrite it.
  const recentSettingWritesRef = useRef({});
  const rememberSettingWrite = (row) => {
    if (row?.key) recentSettingWritesRef.current[row.key] = { row, at: Date.now() };
  };
  const applyServerSettings = useCallback((server) => {
    const next = { ...(server || {}) };
    const recent = recentSettingWritesRef.current;
    for (const [key, entry] of Object.entries(recent)) {
      const serverRow = next[key];
      if (serverRow && (serverRow.updatedAt || 0) >= (entry.row.updatedAt || 0)) { delete recent[key]; continue; }
      if (Date.now() - entry.at < 30000) next[key] = entry.row;
      else delete recent[key];
    }
    setEventSettings(next);
  }, []);
  // Highlander is a normal live event; the separate public demo owns demo behavior.
  const highlanderDemoLocked = false;
  const explainDemoLock = () => alert("Highlander Summit matches, alliances, and violations are read only for the demo.");
  const divisionConfiguration = divisionCatalog.find(row=>Number(row.id)===divisionId) || (divisionCatalog.length===1?divisionCatalog[0]:null);
  const configuredFieldCount = Math.max(1, Math.min(3, Number(divisionConfiguration?.fieldCount || eventSettings?.field_configuration?.value?.count) || (event?.format === 'league' || league ? 1 : 3)));
  const savedFieldNames = eventSettings?.field_names?.value;
  const tmFieldSets = eventSettings?.tm_field_activity?.value?.fieldSets;
  // Field names: use scheduled match fields or available Tournament Manager field activity.
  const scheduleFields = useMemo(() => {
    const scheduledMatches = Object.values(matches);
    const names = scheduledMatches.map(match => canonicalFieldKey(match.field)).filter(Boolean);
    if (!names.length && scheduledMatches.length) {
      for (const set of tmFieldSets || []) {
        for (const field of set.fields || []) {
          const name = canonicalFieldKey(field.name);
          if (name) names.push(name);
        }
      }
    }
    return [...new Set(names)].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  }, [matches, tmFieldSets]);
  const fieldLocations = scheduleFields.length ? scheduleFields : Object.keys(DEFAULT_FIELD_NAMES).slice(0, configuredFieldCount);
  // Same field_names setting used by Event Settings and the Field Name Configurator:
  // { "Field 1": "...", "Field 2": "...", "Field 3": "..." }. Blank or invalid entries keep the default.
  const fieldNames = useMemo(() => {
    if (divisionConfiguration?.fieldNames) return divisionFieldNames(divisionConfiguration,scheduleFields);
    const names = { ...DEFAULT_FIELD_NAMES };
    if (savedFieldNames && typeof savedFieldNames === "object") {
      for (const key of Object.keys(DEFAULT_FIELD_NAMES)) {
        const custom = String(savedFieldNames[key] ?? "").trim();
        if (custom) names[key] = custom;
      }
    }
    return names;
  }, [savedFieldNames, scheduleFields, divisionConfiguration]);
  const volunteerAssignments = eventSettings?.volunteer_assignments?.value || {};
  const myAssignment = volunteerLocation(volunteerAssignments, currentUserId, meName);
  const [failedSyncItems, setFailedSyncItems] = useState([]);
  const announcements = fieldLog.filter((e) => e.kind === "announcement").sort((a,b) => b.createdAt - a.createdAt);
  const announcementAckKey = id => `refosAnnouncementAck:${eventId}:${leagueSessionId || 'tournament'}:${id}`;
  const isAnnouncementRead = id => {
    if (dismissedAnnouncementIds.has(announcementAckKey(id))) return true;
    try { return localStorage.getItem(announcementAckKey(id)) === '1' || localStorage.getItem(`refosAnnouncementAck:${id}`) === '1'; } catch { return false; }
  };
  const acknowledgeAnnouncement = id => {
    try { localStorage.setItem(announcementAckKey(id), '1'); } catch {}
    setDismissedAnnouncementIds(current => new Set([...current, announcementAckKey(id)]));
  };
  const [alliances, setAlliances] = useState({}); // seed -> [team1, team2]
  const [alliancesLoaded, setAlliancesLoaded] = useState(false);
  const [showFieldLog, setShowFieldLog] = useState(false);
  const [addMatchOpen, setAddMatchOpen] = useState(false);
  const [nominating, setNominating] = useState(null); // award key when the nominate modal is open
  const [editing, setEditing] = useState(null); // violation being edited
  const [logMatch, setLogMatch] = useState(null);
  const [addTeam, setAddTeam] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const [showIdentity, setShowIdentity] = useState(false);
  const [showClear, setShowClear] = useState(false);
  const [showOnline, setShowOnline] = useState(false);
  const [showByRule, setShowByRule] = useState(false);
  const [showActivity, setShowActivity] = useState(false);
  const [showFeatures, setShowFeatures] = useState(false);
  const [showUserGuide, setShowUserGuide] = useState(false);
  const [guideArticleId, setGuideArticleId] = useState(null);
  const [showVexSyncSetup,setShowVexSyncSetup] = useState(false);
  const [showVexScoresSync,setShowVexScoresSync] = useState(false);
  const vexScheduleWarnings = useRef(new Map());
  const [showVexSkillsSync,setShowVexSkillsSync] = useState(false);
  const [showVexLiveSync, setShowVexLiveSync] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [showFeedbackViewer, setShowFeedbackViewer] = useState(false);
  // League: choosing another session in the TM Sync Center reopens it in that session.
  const {open:showTmApiSync,setOpen:setShowTmApiSync}=useEventTmSync();
  const [showTMSync, setShowTMSync] = useState(() => {
    try { const reopen = sessionStorage.getItem("refosOpenTMSync") === "1"; sessionStorage.removeItem("refosOpenTMSync"); return reopen; } catch { return false; }
  });
  const [showAnnouncement, setShowAnnouncement] = useState(false);
  const [showCountdownSetup, setShowCountdownSetup] = useState(false);
  const [showEventSettings, setShowEventSettings] = useState(false);
  const [showEventManagement, setShowEventManagement] = useState(false);
  const [showOfflineTest, setShowOfflineTest] = useState(false);
  const [showCommandCenter, setShowCommandCenter] = useState(false);
  const [showEventQr,setShowEventQr] = useState(false);
  const [showStaffForms,setShowStaffForms] = useState(false);
  const [commandCenterGroup,setCommandCenterGroup]=useState('');
  const [commandCenterChildOpen, setCommandCenterChildOpen] = useState(false);
  const [showContactDirectory, setShowContactDirectory] = useState(false);
  const [showPreEventTest, setShowPreEventTest] = useState(false);
  const [showTwoDeviceSyncTest, setShowTwoDeviceSyncTest] = useState(false);
  const [showDiagnosticReport, setShowDiagnosticReport] = useState(false);
  const [showRoleCodeManager, setShowRoleCodeManager] = useState(false);
  const [showHelpRequest, setShowHelpRequest] = useState(false);
  const [showNotificationPreferences, setShowNotificationPreferences] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(() => {
    try { return localStorage.getItem(`refosQuickStart:${eventId}:${role}`) !== "1"; }
    catch { return true; }
  });
  const [onboardingStep, setOnboardingStep] = useState(0);
  const [undoPrompt, setUndoPrompt] = useState(null);
  const undoTimerRef = useRef(null);
  const [requestedRoleForManager, setRequestedRoleForManager] = useState("");
  const [lastSystemTest, setLastSystemTest] = useState(null);
  const [pushState, setPushState] = useState("checking");
  const [adminUnlocked, setAdminUnlocked] = useState(() => sessionStorage.getItem("refosAdmin") === "1");
  const defaultViewMode = adminUnlocked || isDeveloper ? 'advanced' : 'simple';
  const viewModePreferenceKey = `refosViewMode:${isDeveloper?'developer':adminUnlocked?'admin':'staff'}`;
  const readViewMode = () => {try{const saved=localStorage.getItem(viewModePreferenceKey);return ['simple','advanced'].includes(saved)?saved:defaultViewMode;}catch{return defaultViewMode;}};
  const [viewMode,setViewMode] = useState(readViewMode);
  useEffect(()=>{setViewMode(readViewMode());},[viewModePreferenceKey,defaultViewMode]);
  const simpleViewKeys = ['matches','teams','robots','rulebook','judging','lost-found','skills-queue'];
  const visibleViewItems = items => viewMode==='simple' ? items.filter(item=>simpleViewKeys.includes(item.k)) : items;
  const changeViewMode = mode => {
    setViewMode(mode);
    try{localStorage.setItem(viewModePreferenceKey,mode);}catch{}
    setMobileNavOpen(false);
  };
  useEffect(()=>{
    if(viewMode==='simple'&&!simpleViewKeys.includes(view)){
      setView(isInspection?'robots':isJudge?'judging':'matches');setQuery('');
    }
  },[viewMode,view,isInspection,isJudge,setView]);
  // Display role only. Permissions still use adminUnlocked (server role 'admin'); a Developer
  // is an Admin that the server marked as signed in through the Developer path.
  const myRole = role === "division_manager" ? "Division Manager" : isInspection ? "Inspection" : isEmcee ? "Emcee" : isJudge ? "Judge Advisor" : adminUnlocked ? (isDeveloper ? "Developer" : "Admin") : "Referee";
  // The Developer identity is fixed, so its profile editor never opens.
  const openIdentityEditor = () => { if (!isGlobalAdmin&&!isFullDeveloper(isDeveloper)) setShowIdentity(true); };

  const openCommandCenterTool = (openTool) => {
    setShowCommandCenter(false);
    setCommandCenterChildOpen(true);
    openTool();
  };

  const returnToCommandCenter = () => {
    setShowStaffForms(false);
    setShowEventQr(false);
    setShowCountdownSetup(false);
    setShowEventSettings(false);
    setShowEventManagement(false);
    setShowOfflineTest(false);
    setShowAnnouncement(false);
    setShowContactDirectory(false);
    setShowRoleCodeManager(false);
    setShowPreEventTest(false);
    setShowTwoDeviceSyncTest(false);
    setShowDiagnosticReport(false);
    setShowTMSync(false);
    setShowVexSyncSetup(false);
    setShowActivity(false);
    setShowRankings(false);
    setShowClear(false);
    if (view === "awp") setView("matches");
    setCommandCenterChildOpen(false);
    loadEventMembers();
    setShowCommandCenter(true);
  };

  const offerUndo = useCallback((message, action) => {
    clearTimeout(undoTimerRef.current);
    setUndoPrompt({ message, action });
    undoTimerRef.current = setTimeout(() => setUndoPrompt(null), 8000);
  }, []);

  useEffect(() => () => clearTimeout(undoTimerRef.current), []);

  const runUndo = async () => {
    const prompt = undoPrompt;
    if (!confirm("Are you sure you want to undo this action?")) return;
    clearTimeout(undoTimerRef.current);
    setUndoPrompt(null);
    if (!prompt?.action) return;
    try { await prompt.action(); }
    catch (error) { alert(error?.message || "Could not undo that action."); }
  };

  const closeOnboarding = () => {
    try { localStorage.setItem(`refosQuickStart:${eventId}:${role}`, "1"); } catch {}
    setShowOnboarding(false);
    setOnboardingStep(0);
  };

  const contactDirectoryEntries = fieldLog.filter((e) => e.kind === "contact_directory").sort((a, b) => b.createdAt - a.createdAt);
  const contactDirectoryEntry = contactDirectoryEntries[0] || null;
  const legacyContacts = (() => {
    if (!contactDirectoryEntry?.note) return [];
    try { const parsed = JSON.parse(contactDirectoryEntry.note); return Array.isArray(parsed) ? parsed : []; }
    catch { return []; }
  })();
  const latestVolunteerContacts = (() => {
    const latest = new Map();
    for (const entry of [...fieldLog].filter((item) => item.kind === "volunteer_contact").sort((a, b) => b.createdAt - a.createdAt)) {
      try {
        const profile = JSON.parse(entry.note || "{}");
        const key = profile.userId || String(profile.nickname || "").trim().toLowerCase();
        if (key && !latest.has(key)) latest.set(key, profile);
      } catch {}
    }
    return latest;
  })();
  const eventContacts = withPermanentRefosContact(buildContactDirectory(eventSettings?.contact_directory?.value,[...latestVolunteerContacts.values()],legacyContacts));

  useEffect(() => {
    if (!ready || !currentUserId || !meName || !meFullName) return;
    const profile = {
      // A Developer sign-in keeps ONE directory entry (fixed key) instead of one per session.
      userId: isGlobalAdmin ? "refos-global-admin" : isFullDeveloper(isDeveloper) ? (isDeveloper === "REF-OS" ? "refos-service" : "refos-developer") : currentUserId,
      nickname: meName.trim(),
      fullName: meFullName.trim(),
      role: myRole,
      phone: String(mePhone || "").trim(),
      ...(role === "ref" && !adminUnlocked ? {refereeAssignment} : {}),
    };
    const signature = JSON.stringify(profile);
    const storageKey = `refosVolunteerContactSynced:${eventId}:${isGlobalAdmin ? "refos-global-admin" : isFullDeveloper(isDeveloper) ? (isDeveloper === "REF-OS" ? "refos-service" : "refos-developer") : currentUserId}`;
    try { if (localStorage.getItem(storageKey) === signature) return; } catch {}
    let cancelled = false;
    api.addFieldLog(eventId, { kind: "volunteer_contact", note: signature, by: meName })
      .then((saved) => {
        if (cancelled) return;
        setFieldLog((cur) => [saved, ...cur.filter((entry) => entry.id !== saved.id)]);
        try { localStorage.setItem(storageKey, signature); } catch {}
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [ready, currentUserId, eventId, meName, meFullName, mePhone, myRole, isDeveloper, refereeAssignment, role, adminUnlocked]);
  const baseRoleCodeConfig = eventSettings?.role_access_codes?.value || latestRoleAccessConfig(fieldLog).config;
  const roleCodeLabels = { ref: "Referee", judge: "Judge Advisor", emcee: "Emcee" };
  const latestRoleCodeUpdates = (() => {
    const latest = {};
    for (const entry of fieldLog.filter((item) => item.kind === "role_code_update")) {
      try {
        const value = JSON.parse(entry.note || "{}");
        const updateRole = ["ref", "judge", "emcee", "division_manager", "skills_display"].includes(value.role) ? value.role : "";
        if (updateRole && value.code && (!latest[updateRole] || entry.createdAt > latest[updateRole].createdAt)) latest[updateRole] = { ...entry, code: value.code };
      } catch {}
    }
    return latest;
  })();
  const sharedRoleCodeConfig = {
    ...(baseRoleCodeConfig || { version: 1 }),
    codes: { ...(baseRoleCodeConfig?.codes || {}) },
  };
  for (const [updateRole, update] of Object.entries(latestRoleCodeUpdates)) {
    sharedRoleCodeConfig.codes[updateRole] = { ...(sharedRoleCodeConfig.codes[updateRole] || {}), code: update.code, enabled: true, updatedAt: update.createdAt };
  }
  const pendingRoleCodeRequests = (() => {
    const latest = {};
    for (const entry of fieldLog.filter((item) => item.kind === "role_code_request")) {
      try {
        const value = JSON.parse(entry.note || "{}");
        const requestRole = ["ref", "judge", "emcee", "division_manager", "skills_display"].includes(value.role) ? value.role : "";
        if (requestRole && (!latest[requestRole] || entry.createdAt > latest[requestRole].createdAt)) latest[requestRole] = { ...entry, requester: value.requester || entry.by || "Volunteer" };
      } catch {}
    }
    return Object.entries(latest).map(([requestRole, request]) => ({ role: requestRole, ...request }))
      .filter((request) => Number(latestRoleCodeUpdates[request.role]?.createdAt || 0) <= Number(request.createdAt || 0));
  })();
  const hasPendingRoleCodeRequests = pendingRoleCodeRequests.length > 0;
  const helpAcknowledgments = new Map();
  for (const entry of fieldLog.filter((item) => item.kind === "help_ack")) {
    try {
      const value = JSON.parse(entry.note || "{}");
      if (value.requestId) helpAcknowledgments.set(value.requestId, { ...entry, admin: value.admin || entry.by || "Admin" });
    } catch {}
  }
  const latestHelpRequest = fieldLog
    .filter((item) => item.kind === "help_request")
    .map((entry) => {
      try { return { ...entry, ...JSON.parse(entry.note || "{}"), acknowledgment: helpAcknowledgments.get(entry.id) || null }; }
      catch { return { ...entry, category: "Help requested", requester: entry.by || "Volunteer", details: "", acknowledgment: helpAcknowledgments.get(entry.id) || null }; }
    })
    .sort((a, b) => b.createdAt - a.createdAt)[0] || null;
  const visibleHelpRequest = latestHelpRequest && (!latestHelpRequest.acknowledgment || Date.now() - latestHelpRequest.acknowledgment.createdAt < 15000)
    ? latestHelpRequest
    : null;

  const pushSupported = typeof window !== "undefined" && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
  const eventBranding = eventSettings?.event_branding?.value || {};
  // Phase 6: saved event setting -> built-in event profile -> Ref OS default.
  const brand = useMemo(() => resolveEventBranding(eventId, event, eventBranding), [eventId, event?.name, eventSettings?.event_branding]);
  useEffect(() => { document.title = "Ref-OS - Referee Operating System"; }, [brand.name]);
  // Email alerts are disabled for every event (the Edge Function no longer sends email).
  const notificationDeliveryLabel = "Push only";
  // Notifications: read subscription status and manage alerts for this device.
  const refreshPushState = useCallback(async () => {
    if (!pushSupported) { setPushState("unsupported"); return; }
    if (Notification.permission === "denied") { setPushState("blocked"); return; }
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      setPushState(subscription ? "enabled" : "disabled");
    } catch { setPushState("disabled"); }
  }, [pushSupported]);

  useEffect(() => { refreshPushState(); }, [refreshPushState, role]);

  useEffect(() => {
    if (!adminUnlocked || new URLSearchParams(window.location.search).get("open") !== "code-requests") return;
    const role = new URLSearchParams(window.location.search).get("role");
    setRequestedRoleForManager(["ref", "judge", "emcee", "division_manager", "skills_display"].includes(role) ? role : "");
    setShowRoleCodeManager(true);
    history.replaceState({}, "", window.location.pathname);
  }, [adminUnlocked]);

  const togglePushNotifications = async () => {
    setMenu(false);
    if (!pushSupported) { alert("This browser does not support push notifications."); return; }
    if (!import.meta.env.VITE_VAPID_PUBLIC_KEY) { alert("Push notifications are not configured yet. Add VITE_VAPID_PUBLIC_KEY to Vercel."); return; }
    try {
      const registration = await navigator.serviceWorker.ready;
      const existing = await registration.pushManager.getSubscription();
      if (existing) {
        await api.removeAdminPushSubscription(existing.endpoint);
        await existing.unsubscribe();
        setPushState("disabled");
      alert("Push alerts are off on this device.");
        return;
      }
      const permission = await Notification.requestPermission();
      if (permission !== "granted") { setPushState(permission === "denied" ? "blocked" : "disabled"); return; }
      const value = import.meta.env.VITE_VAPID_PUBLIC_KEY.replace(/-/g, "+").replace(/_/g, "/");
      const padded = value.padEnd(value.length + (4 - value.length % 4) % 4, "=");
      const raw = atob(padded);
      const applicationServerKey = Uint8Array.from([...raw].map((char) => char.charCodeAt(0)));
      const subscription = await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey });
      await api.saveAdminPushSubscription(eventId, subscription);
      setPushState("enabled");
      alert("Push alerts are on for this device.");
    } catch (error) {
      await refreshPushState();
      alert(`Could not enable push alerts: ${error?.message || "Unknown error"}`);
    }
  };



  useEffect(() => {
    if (!showShare && !hasPendingRoleCodeRequests) return undefined;
    let live = true;
    let pending=false;
    const syncCodes = async () => {
      if(document.hidden||pending)return;
      pending=true;
      try {
        const [settings, entries] = await Promise.all([api.listEventSettings(eventId), api.listFieldLog(eventId)]);
        if (!live) return;
        applyServerSettings(settings);
        setFieldLog(entries);
      } catch {} finally {pending=false;}
    };
    syncCodes();
    const interval = setInterval(syncCodes, 3000);
    return () => { live = false; clearInterval(interval); };
  }, [eventId, showShare, hasPendingRoleCodeRequests]);

  const [countdownNow, setCountdownNow] = useState(Date.now());
  const countdownEntries = fieldLog.filter((e) => e.kind === "event_countdown").sort((a, b) => b.createdAt - a.createdAt);
  const eventCountdownEntry = countdownEntries[0] || null;
  const legacyCountdown = (() => {
    if (!eventCountdownEntry?.note) return null;
    try { const parsed = JSON.parse(eventCountdownEntry.note); return parsed?.target ? parsed : null; }
    catch { return null; }
  })();
  const eventCountdown = eventSettings?.event_countdown?.value?.target
    ? eventSettings.event_countdown.value
    : legacyCountdown;
  const countdownRemaining = eventCountdown?.target ? Math.max(0, new Date(eventCountdown.target).getTime() - countdownNow) : 0;
  const countdownText = countdownRemaining > 0 ? (() => {
    const total = Math.floor(countdownRemaining / 1000);
    const days = Math.floor(total / 86400);
    const hours = Math.floor((total % 86400) / 3600);
    const mins = Math.floor((total % 3600) / 60);
    const secs = total % 60;
    return days ? `${days}d ${hours}h ${mins}m` : hours ? `${hours}h ${mins}m ${secs}s` : `${mins}m ${secs}s`;
  })() : "";
  const [dismissedAnnouncementIds, setDismissedAnnouncementIds] = useState(() => new Set());
  const [tmSyncStatus, setTmSyncStatus] = useState(() => {
    try { return JSON.parse(readSessionStore(`refosTmSync:${eventId}`)) || {}; }
    catch { return {}; }
  });
  const [showRankings, setShowRankings] = useState(false);
  const [rankingsSessionId, setRankingsSessionId] = useState("");
  const [showConvertLeague, setShowConvertLeague] = useState(false);
  const [convertNoticeDeferred, setConvertNoticeDeferred] = useState(false);
  const [eventMembers, setEventMembers] = useState([]);
  const [alertStats, setAlertStats] = useState(null);
  const [alertStatsLoading, setAlertStatsLoading] = useState(false);
  const deviceId = useMemo(() => {
    try {
      let id = localStorage.getItem("refosDeviceId");
      if (!id) {
        id = (globalThis.crypto?.randomUUID?.() || `device-${Date.now()}-${Math.random().toString(36).slice(2)}`);
        localStorage.setItem("refosDeviceId", id);
      }
      return id;
    } catch {
      return `session-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    }
  }, []);



  const [showAdminPassword, setShowAdminPassword] = useState(false);
  const pendingAdminAction = useRef(null);

  useEffect(() => {
    const id = setInterval(() => setCountdownNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const captureInstallPrompt = (e) => { e.preventDefault(); setInstallPrompt(e); };
    const installed = () => { setIsInstalled(true); setInstallPrompt(null); };
    window.addEventListener("beforeinstallprompt", captureInstallPrompt);
    window.addEventListener("appinstalled", installed);
    return () => { window.removeEventListener("beforeinstallprompt", captureInstallPrompt); window.removeEventListener("appinstalled", installed); };
  }, []);

  const installRefOS = async () => {
    setMenu(false);
    if (installPrompt) {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice.outcome === "accepted") setInstallPrompt(null);
      return;
    }
    setShowInstallHelp(true);
  };

  // Administrative actions: verify event permissions before opening restricted tools.
  const requireAdmin = useCallback((action) => {
    if (adminUnlocked) { action(); return; }
    pendingAdminAction.current = action;
    setShowAdminPassword(true);
  }, [adminUnlocked]);

  const unlockAdmin = async (password) => {
    try {
      const result = await api.claimEventAccess(eventId, password);
      if (!result.isAdmin) return { ok: false, message: "That credential does not have Admin access." };
      sessionStorage.setItem("refosAdmin", "1");
      setAdminUnlocked(true);
      setShowAdminPassword(false);
      const action = pendingAdminAction.current;
      pendingAdminAction.current = null;
      if (action) setTimeout(action, 0);
      return { ok: true };
    } catch (e) {
      return { ok: false, message: e?.message?.includes("Invalid event credential") ? "Incorrect admin credential." : (e.message || "Could not verify Admin access.") };
    }
  };

  const lockAdmin = async () => {
    try { await api.downgradeMyEventRole(eventId, role === "judge" ? "judge" : role === "emcee" ? "emcee" : "ref"); } catch {}
    sessionStorage.removeItem("refosAdmin");
    setAdminUnlocked(false);
    if (view === "rankings") setView("teams");
    setMenu(false);
  };

  useEffect(() => {
    if (isJudge || isEmcee) return;
    let cancelled = false;
    const syncServerAdminRole = async () => {
      try {
        const serverRole = await api.getMyEventRole(eventId);
        if (cancelled) return;
        const isServerAdmin = serverRole === "admin";
        if (isServerAdmin) sessionStorage.setItem("refosAdmin", "1");
        else sessionStorage.removeItem("refosAdmin");
        setAdminUnlocked(isServerAdmin);
      } catch {}
    };
    syncServerAdminRole();
    const iv = setInterval(syncServerAdminRole, 10000);
    return () => { cancelled = true; clearInterval(iv); };
  }, [eventId, isJudge, isEmcee]);

  // Volunteer management: membership, alert delivery, field assignments, and roles.
  const loadEventMembers = useCallback(async () => {
    if (!adminUnlocked) { setEventMembers([]); return; }
    try { setEventMembers(await api.listEventMembersForAdmin(eventId)); }
    catch { setEventMembers([]); }
  }, [adminUnlocked, eventId]);

  const loadAlertStats = useCallback(async () => {
    if (!adminUnlocked) { setAlertStats(null); return; }
    setAlertStatsLoading(true);
    try { setAlertStats(await api.getAlertStats(eventId)); }
    catch (error) {
      console.error("Could not load alert totals", error);
      setAlertStats(null);
    } finally {
      setAlertStatsLoading(false);
    }
  }, [adminUnlocked, eventId]);

  const resetAlertStats = useCallback(async () => {
    setAlertStatsLoading(true);
    try {
      await api.resetAlertStats(eventId);
      setAlertStats({ requests: 0, pushAlerts: 0, emailAlerts: 0, failedEmails: 0, totalAlerts: 0 });
    } catch (error) {
      alert(error?.message || "Could not reset the alert counter.");
    } finally {
      setAlertStatsLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    api.getCurrentUserId().then(setCurrentUserId).catch(() => setCurrentUserId(null));
  }, [eventId]);

  const openVolunteerStatus = () => {
    api.listRefRoster(eventId).then(setRefRoster);
    if (adminUnlocked) loadEventMembers();
    setShowOnline(true);
  };

  const setVolunteerAssignment = async (member, location) => {
    if (!member?.user_id || !adminUnlocked) return;
    const next = { ...volunteerAssignments };
    if (!location) delete next[member.user_id];
    else next[member.user_id] = { location, name: member.name || "Volunteer", updatedAt: Date.now() };
    try {
      const saved = await api.upsertEventSetting(eventId, "volunteer_assignments", next, meName);
      setEventSettings((current) => ({ ...current, volunteer_assignments: saved }));
    } catch (error) {
      alert(error?.message || "Could not update the volunteer assignment.");
    }
  };

  const setVolunteerAdmin = async (member, makeAdmin) => {
    if (!member?.user_id) return;
    try {
      await api.setVolunteerAdminRole(eventId, member.user_id, makeAdmin);
      await Promise.all([loadEventMembers(), api.listRefRoster(eventId).then(setRefRoster)]);
    } catch (e) {
      alert(e?.message || "Could not update admin role.");
    }
  };

  const markTMSync = (key) => {
    const next = { ...tmSyncStatus, [key]: Date.now() };
    setTmSyncStatus(next);
    try { localStorage.setItem(`refosTmSync:${eventId}${leagueSessionId ? `:${leagueSessionId}` : ""}`, JSON.stringify(next)); } catch {}
  };

  const refreshQueueHealth = useCallback(async () => {
    try { setQueuedWrites((await outbox.loadQueue(eventId)).length); } catch {}
  }, [eventId]);

  // Venue mode: venue data must refresh even when a cloud read in the batch below fails offline.
  const applyViolationList = useCallback((v, readRevision = violationWriteRevision.current) => {
    setViols((cur) => {
      // A read started before a completed local write must not replace that write.
      if (readRevision !== violationWriteRevision.current) return cur;
      const visible = v.filter((item) => !undoneViolationIdsRef.current.has(item.id));
      const pend = cur.filter((x) => x._pending && !undoneViolationIdsRef.current.has(x.id) && !visible.some((s) => s.id === x.id));
      return [...pend, ...visible];
    });
  }, []);
  // Record refresh: load the working event and reconcile pending local changes.
  const refresh = useCallback(async () => {
    const readRevision = violationWriteRevision.current;
    setSyncing(true);
    setAlliancesLoaded(false);
      api.listRobotStartReferences(eventId,leagueSessionId).then(rows=>{setRobotStartRows(rows);setRobotStartError("");}).catch(()=>setRobotStartError('Robot starting-position notes could not be refreshed. Check Robots or reconnect.'));
    if (isVenueMode() && !isInspection) {
      api.listViolations(eventId).then(applyViolationList).catch(() => {});
      api.listFieldLog(eventId).then(setFieldLog).catch(() => {});
    }
    try {
      if (isInspection) {
        const [ev, t, queuedOps, nm] = await Promise.all([api.getEvent(eventId), api.listTeams(eventId), outbox.loadQueue(eventId), api.listNominations(eventId)]);
        setNoms(nm);
        if (ev) setEvent(ev);
        if (ev?.archivedAt) onEventArchived?.();
        const queuedPhotos = (queuedOps || []).filter((op) => op.kind === "robot_photo" && opInSession(op, (o) => o.sessionId));
        setTeams(t.map((team) => ({
          ...team,
          _pendingRobotPhotos: queuedPhotos.filter((op) => op.number === team.number).map((op) => ({ id: op.id, angle: op.angle, dataUrl: op.dataUrl })),
        })));
        // Inspection cannot read event_settings; load only the read-only display configuration:
        // configured field display names and the event's public branding (short name, logo, accent).
        api.getEventRobotPhotoRequirements(eventId).then(row=>{if(row)setEventSettings(cur=>({...cur,robot_photo_requirements:row}));setPhotoRequirementsError("");}).catch(()=>setPhotoRequirementsError("Required picture settings could not be loaded. The default four views are shown; reconnect or ask an Admin to verify event requirements."));
        api.getEventCompetitionProgram(eventId).then(row => { if (row) setEventSettings(cur=>({...cur,competition_program:row})); setProgramLookupError(""); }).catch(()=>setProgramLookupError("Competition program could not be loaded. Ask the Admin to check IQ setup before using the rule library."));
        api.getEventFieldNames(eventId).then((row) => { if (row) setEventSettings((cur) => ({ ...cur, field_names: row })); }).catch(() => {});
        api.getPublicEventBranding(eventId).then((row) => { if (row) setEventSettings((cur) => ({ ...cur, event_branding: row })); }).catch(() => {});
        setSyncedAt(Date.now());
        setCloudReachable(true);
        setLastCloudError("");
        return;
      }
      const [ev, t, v, nm, sl, wn, queuedOps] = await Promise.all([api.getEvent(eventId), api.listTeams(eventId), api.listViolations(eventId), api.listNominations(eventId), api.listShortlist(eventId), api.listWatchNotes(eventId), outbox.loadQueue(eventId)]);
      if (ev) setEvent(ev);
      if (ev?.archivedAt) onEventArchived?.();
      setTeams((cur) => {
        const pending = cur.filter((x) => x._pending && !t.some((s) => s.number === x.number));
        const queuedPhotos = (queuedOps || []).filter((op) => op.kind === "robot_photo" && opInSession(op, (o) => o.sessionId));
        return [...t, ...pending].map((team) => ({
          ...team,
          _pendingRobotPhotos: queuedPhotos.filter((op) => op.number === team.number).map((op) => ({ id: op.id, angle: op.angle, dataUrl: op.dataUrl })),
        }));
      });
      applyViolationList(v, readRevision);
      setNoms(nm);
      setFinalists(new Set(sl.map((s) => `${s.award}::${s.team}`)));
      setWatchNotes(wn);
      api.listFieldLog(eventId).then(setFieldLog).catch(() => {});
      api.listFieldResetChecks(eventId).then(setFieldResetChecks).catch(() => {});
      api.listEventSettings(eventId).then(applyServerSettings).catch(() => {});
      outbox.loadFailed(eventId).then(setFailedSyncItems).catch(() => {});
      api.listAlliances(eventId).then((rows) => { const m = {}; for (const a of rows) m[a.seed] = a.teams; setAlliances(m); setAlliancesLoaded(true); }).catch(() => { setAlliancesLoaded(true); });
      const now = Date.now();
      setSyncedAt(now);
      setCloudReachable(true);
      setLastCloudError("");
    } catch (e) {
      setCloudReachable(false);
      setLastCloudError(e?.message || String(e || "Cloud connection failed"));
      throw e;
    } finally {
      setSyncing(false);
      refreshQueueHealth();
    }
  }, [eventId, isInspection, refreshQueueHealth, applyViolationList]);

  // Offline writes: retry queued operations and track failures requiring attention.
  const doFlush = useCallback(async () => {
    await outbox.flush(eventId, {
      onSynced: (saved) => {
        if (undoneViolationIdsRef.current.has(saved.id)) return;
        violationWriteRevision.current += 1;
        setViols((cur) => cur.map((x) => (x.id === saved.id ? saved : x)));
      },
      onTeamSynced: (number) => setTeams((cur) => cur.map((x) => x.number === number ? { ...x, _pending: false } : x)),
      onRobotPhotoSynced: (op, paths) => setTeams((cur) => cur.map((team) => team.number === op.number ? {
        ...team,
        photoKeys: paths,
        _pendingRobotPhotos: (team._pendingRobotPhotos || []).filter((photo) => photo.id !== op.id),
      } : team)),
      onRobotPhotoDiscarded: (op) => setTeams((cur) => cur.map((team) => team.number === op.number ? {
        ...team,
        _pendingRobotPhotos: (team._pendingRobotPhotos || []).filter((photo) => photo.id !== op.id),
      } : team)),
      onFailed: (op, e) => {
        console.error("outbox op retained as failed", op, e);
        outbox.loadFailed(eventId).then(setFailedSyncItems).catch(() => {});
      },
      onIdle: () => {
        outbox.loadFailed(eventId).then(setFailedSyncItems).catch(() => {});
        refreshQueueHealth();
      },
    });
  }, [eventId, refreshQueueHealth]);

  const retryFailedSync = async (failedId) => {
    await outbox.retryFailed(eventId, failedId);
    setFailedSyncItems(await outbox.loadFailed(eventId));
    doFlush();
  };
  const discardFailedSync = async (failedId) => {
    if (!confirm("Discard this failed sync item permanently?")) return;
    setFailedSyncItems(await outbox.discardFailed(eventId, failedId));
  };

  useEffect(() => {
    (async () => {
      await refresh();
      if (!isInspection) api.listMatches(eventId).then((list) => {
        const map = {}; for (const m of list) map[m.id] = m; setMatches(map);
      }).catch((error) => {
        console.warn("Matches unavailable and no local match cache exists yet.", error);
      });
      api.listRules(eventId).then(setRules);
      // restore violations still waiting in the queue (e.g. after a reload while offline)
      const q = await outbox.loadQueue(eventId);
      setQueuedWrites(q.length);
      const pendingTeams = q.filter((o) => o.kind === "team").map((o) => ({
        number: normNum(o.number), name: (o.name || "").trim(), createdAt: o.createdAt || Date.now(), _pending: true,
      }));
      if (pendingTeams.length) setTeams((cur) => {
        const have = new Set(cur.map((t) => t.number));
        return [...cur, ...pendingTeams.filter((t) => !have.has(t.number))];
      });
      const pend = isInspection ? [] : q.filter((o) => o.kind === "violation" && opInSession(o, (op) => op.row?.session_id)).map((o) => ({
        id: o.row.id, team: o.row.team, type: o.row.type, code: o.row.code, desc: o.row.rule_desc || "",
        notes: o.row.notes || "", match: o.row.match_info || null, by: api.decodeAttribution(o.row.logged_by).nickname, byFullName: api.decodeAttribution(o.row.logged_by).fullName,
        photoKeys: [], createdAt: o.createdAt || Date.now(), _pending: true, _localPhotos: o.photos || [], sessionId: o.row.session_id || null,
      }));
      if (pend.length) setViols((cur) => { const have = new Set(cur.map((v) => v.id)); return [...pend.filter((p) => !have.has(p.id)), ...cur]; });
      setReady(true);
      doFlush();
    })();
    const changedTables=new Set();
    let changeTimer=null;
    const flushChanges=()=>{
      changeTimer=null;
      if(document.hidden)return;
      const tables=new Set(changedTables);changedTables.clear();
      if(tables.has("event_settings")&&!isInspection)api.listEventSettings(eventId).then(applyServerSettings).catch(()=>{});
      if(tables.has("matches")&&!isInspection)api.listMatches(eventId).then(list=>setMatches(Object.fromEntries(list.map(match=>[match.id,match])))).catch(()=>{});
      if((isInspection&&tables.has("event_settings"))||[...tables].some(table=>table!=="event_settings"&&table!=="matches"))refresh().catch(()=>{});
    };
    const unsub = api.subscribeEvent(eventId, (payload) => {
      if (payload?.leagueSessions) leagueReloadRef.current?.();
      changedTables.add(payload?.table||"all");
      if(changeTimer===null)changeTimer=setTimeout(flushChanges,300);
    });
    const onVisible=()=>{if(!document.hidden){changedTables.clear();refresh().catch(()=>{});if(!isInspection)api.listMatches(eventId).then(list=>setMatches(Object.fromEntries(list.map(match=>[match.id,match])))).catch(()=>{});}};
    document.addEventListener("visibilitychange",onVisible);
    const onFocus = () => { refresh(); doFlush(); };
    const goOnline = () => { setOnline(true); setCloudReachable(null); refresh().catch(() => {}); doFlush(); };
    const goOffline = () => { setOnline(false); setCloudReachable(false); };
    window.addEventListener("focus", onFocus);
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    const iv = setInterval(doFlush, 20000); // retry any stragglers
    // Refresh desktop data without reloading the page and clearing TM credentials or drafts.
    const desktop = Boolean(window.refosTmDesktop) ||
      (!window.Capacitor?.isNativePlatform?.() && !/Android|iPhone|iPad|iPod/i.test(navigator.userAgent) &&
        !(navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1));
    let refreshingDesktop = false;
    let disposed = false;
    const desktopRefresh = desktop ? setInterval(async () => {
      if (!navigator.onLine || document.hidden || refreshingDesktop) return;
      refreshingDesktop = true;
      try {
        await Promise.allSettled([
          refresh(),
          ...(!isInspection ? [api.listMatches(eventId, { strict: true }).then((list) => {
            if (!disposed) setMatches(Object.fromEntries(list.map((match) => [match.id, match])));
          })] : []),
        ]);
      } finally { refreshingDesktop = false; }
    }, 5 * 60 * 1000) : null;
    return () => {
      unsub(); if(changeTimer!==null)clearTimeout(changeTimer);document.removeEventListener("visibilitychange",onVisible);window.removeEventListener("focus", onFocus);
      window.removeEventListener("online", goOnline); window.removeEventListener("offline", goOffline);
      disposed = true;
      clearInterval(iv);
      if (desktopRefresh !== null) clearInterval(desktopRefresh);
    };
  }, [eventId, isInspection, refresh, doFlush]);

  useEffect(() => {
    if (isInspection) return undefined;
    const name = meName || "Ref";
    const loadRoster = () => api.listRefRoster(eventId).then(setRefRoster);
    api.touchRefRoster(eventId, name, myRole).then(loadRoster);
    const leave = api.joinPresence(eventId, { name, role: myRole, deviceId, online_at: Date.now() }, setPresence);
    const iv = setInterval(() => { api.touchRefRoster(eventId, name, myRole); loadRoster(); }, 60000);
    return () => { clearInterval(iv); leave(); };
  }, [eventId, isInspection, meName, myRole, deviceId]);

  const activityScreen = showCommandCenter ? 'Command Center' : showEventSettings ? 'Event Setup & Settings' : showFeatures || showUserGuide ? 'Features & Guide' : showFeedback || showFeedbackViewer ? 'Feedback' : showOnline ? 'Volunteer status' : ({matches:'Matches',teams:'Teams',rulebook:'Rules',robots:'Robots',alliances:isIQ?'Finals':'Alliances',judging:'Nominations',interviews:'Judging',rankings:'Rankings','lost-found':'Lost & Found','skills-queue':'Skills Queue'}[view] || 'Other');
  const liveAction = editing ? 'Editing violation' : logFor !== null ? 'Entering violation' : nominating ? 'Adding nomination' : showTMSync ? 'Importing event data' : openTeam ? 'Viewing team' : openMatch ? 'Viewing match' : openRobot ? 'Viewing robot photos' : 'Viewing';
  useLiveActivity({eventId,sessionId:leagueSessionId,name:meName,screen:activityScreen,activity:liveAction});

  // Record editing: save teams and violations and update the workspace.
  const upsertTeam = async (number, name) => {
    const num = normNum(number);
    setTeams((cur) => {
      const ex = cur.find((t) => t.number === num);
      if (!ex) return [...cur, { number: num, name: (name || "").trim(), createdAt: Date.now(), _pending: true }];
      if (name && !ex.name) return cur.map((t) => (t.number === num ? { ...t, name: name.trim(), _pending: true } : t));
      return cur.map((t) => t.number === num ? { ...t, _pending: true } : t);
    });
    try {
      await api.upsertTeam(eventId, num, name);
      setTeams((cur) => cur.map((t) => t.number === num ? { ...t, _pending: false } : t));
    } catch (e) {
      if (outbox.isOffline(e)) {
        await outbox.enqueue(eventId, { id: `team:${num}:${Date.now()}`, kind: "team", eventId, number: num, name, createdAt: Date.now() });
      } else {
        setTeams((cur) => cur.filter((t) => !(t.number === num && t._pending)));
        throw e;
      }
    }
    return num;
  };

  const saveViolation = async ({ team, type, code, desc, notes, photos, match, ruleGroups }) => {
    if (highlanderDemoLocked) throw new Error("Highlander Summit violations are read only for the demo.");
    const authorId = currentUserId || await api.getCurrentUserId();
    if (!authorId) throw new Error("Sign in again before logging a violation.");
    const cleanMatch = match && match.phase && match.phase !== "none" ? { phase: match.phase, num: (match.num || "").trim() } : null;
    const groups = ruleGroups?.length ? ruleGroups : [{ type, code, desc }];
    const rows = groups.map((group) => api.buildViolationRow(eventId, {
      team, type: group.type, code: normNum(group.code).replace(/[<>]/g, ""), desc: group.desc.trim(),
      notes: (group.notes ?? notes).trim(), by: meName || "", byFullName: meFullName || meName || "", byUserId: authorId, match: cleanMatch,
    }));
    const createdAt = Date.now();
    // Show every severity group immediately, then persist each one to the durable queue.
    setViols((cur) => [...rows.map((row) => ({
      id: row.id, team: row.team, type: row.type, code: row.code, desc: row.rule_desc,
      notes: row.notes, match: row.match_info, by: meName || "", byFullName: meFullName || meName || "", byUserId: authorId, photoKeys: [],
      createdAt, _pending: true, _localPhotos: photos,
    })), ...cur]);
    if (cleanMatch) { setLastMatch(cleanMatch); localStorage.setItem(`lastMatch:${eventId}${leagueSessionId ? `:${leagueSessionId}` : ""}`, JSON.stringify(cleanMatch)); }
    for (const row of rows) await outbox.enqueue(eventId, { id: row.id, kind: "violation", eventId, row, photos, createdAt });
    doFlush();
    offerUndo(`${rows.length > 1 ? `${rows.length} violations` : "Violation"} saved for ${team}`, async () => {
      const ids = new Set(rows.map((row) => row.id));
      rows.forEach((row) => undoneViolationIdsRef.current.add(row.id));
      for (const row of rows) await outbox.cancelOp(eventId, row.id);
      setViols((cur) => cur.filter((violation) => !ids.has(violation.id)));
      for (const row of rows) await api.deleteViolation({ id: row.id, photoKeys: [] });
      setViols((cur) => cur.filter((violation) => !ids.has(violation.id)));
      await refresh().catch(() => {});
      refreshQueueHealth();
      window.setTimeout(() => rows.forEach((row) => undoneViolationIdsRef.current.delete(row.id)), 120000);
    });
  };

  const deleteViolation = async (v) => {
    if (highlanderDemoLocked) { explainDemoLock(); return; }
    if (!adminUnlocked && (!currentUserId || v.byUserId !== currentUserId)) return;
    if (v._pending) { await outbox.removeOp(eventId, v.id); setViols((cur) => cur.filter((x) => x.id !== v.id)); return; }
    try { await api.deleteViolation(v); setViols((cur) => cur.filter((x) => x.id !== v.id)); }
    catch (e) { if (outbox.isOffline(e)) alert("You're offline — reconnect to delete this violation."); else throw e; }
  };
  const editViolation = async (orig, form) => {
    if (highlanderDemoLocked) throw new Error("Highlander Summit violations are read only for the demo.");
    const cleanMatch = form.match && form.match.phase && form.match.phase !== "none" ? { phase: form.match.phase, num: (form.match.num || "").trim() } : null;
    const row = {
      id: orig.id, event_id: eventId, session_id: orig.sessionId || null, team: form.team, type: form.type,
      code: normNum(form.code).replace(/[<>]/g, ""), rule_desc: (form.desc || "").trim(),
      notes: (form.notes || "").trim(), match_info: cleanMatch, logged_by: JSON.stringify({ v: 1, n: orig.by || meName || "", f: orig.byFullName || meFullName || meName || "" }), logged_by_user: orig.byUserId,
    };
    try {
      const saved = await api.updateViolation(eventId, row, form.keepKeys || [], form.photos || [], orig.photoKeys || []);
      setViols((cur) => cur.map((x) => (x.id === orig.id ? saved : x)));
    } catch (e) {
      if (outbox.isOffline(e)) { alert("You're offline — reconnect to edit this violation."); return; }
      throw e;
    }
  };
  const deleteTeam = async (num) => {
    if (highlanderDemoLocked) { explainDemoLock(); return; }
    if (!adminUnlocked) {
      requireAdmin(() => deleteTeam(num));
      return;
    }
    try { await api.deleteTeam(eventId, num); }
    catch (e) { if (outbox.isOffline(e)) { alert("You're offline — reconnect to delete a team."); return; } throw e; }
    setViols((cur) => cur.filter((v) => v.team !== num));
    setTeams((cur) => cur.filter((t) => t.number !== num));
    setOpenTeam(null);
  };
  const addWatchNote = async (number, note) => {
    try {
      const saved = await api.addWatchNote(eventId, { team: number, by: meName, note });
      setWatchNotes((cur) => [...cur.filter((x) => x.id !== saved.id), saved]);
    } catch (e) {
      if (outbox.isOffline(e)) throw new Error("You're offline — reconnect to add to the watchlist.");
      throw e;
    }
  };
  const removeWatchNote = async (id) => {
    try { await api.deleteWatchNote(id); setWatchNotes((cur) => cur.filter((x) => x.id !== id)); }
    catch (e) { if (outbox.isOffline(e)) { alert("You're offline — reconnect to remove this note."); return; } throw e; }
  };

  // Photo cache hygiene: after a successful sync, drop cached robot photos for THIS event that no
  // team references anymore (replaced, deleted, or reset on another device). Skipped offline.
  useEffect(() => {
    if (!syncedAt || (typeof navigator !== "undefined" && navigator.onLine === false)) return;
    // League teams carry every session's photos in allPhotoKeys; only this session's are shown.
    photoCache.pruneEventRobotPhotos(eventId, teams.flatMap((team) => team.allPhotoKeys || team.photoKeys || []));
  }, [syncedAt, eventId]);
  // Robot photos: upload reference images and manage pending or removed pictures.
  const addRobotPhoto = async (number, dataUrl, angle) => {
    const generation = await api.getRobotPhotoGeneration(eventId, true);
    const id = api.uid();
    const pendingPhoto = { id, angle, dataUrl };
    setTeams((cur) => cur.map((team) => team.number === number ? { ...team, _pendingRobotPhotos: [...(team._pendingRobotPhotos || []), pendingPhoto] } : team));
    await outbox.enqueue(eventId, { id, kind: "robot_photo", eventId, number, angle, dataUrl, generation, createdAt: Date.now(), ...(leagueSessionId ? { sessionId: leagueSessionId } : {}) });
    await refreshQueueHealth();
    doFlush();
    const uploadedPath = api.robotPhotoPath(eventId, number, angle, id, (String(dataUrl).match(/^data:([^;,]+)/) || [])[1]);
    offerUndo(`${angle.charAt(0).toUpperCase() + angle.slice(1)} inspection picture saved`, async () => {
      await outbox.removeOp(eventId, id);
      setTeams((cur) => cur.map((team) => team.number === number ? { ...team, _pendingRobotPhotos: (team._pendingRobotPhotos || []).filter((photo) => photo.id !== id), photoKeys: (team.photoKeys || []).filter((path) => path !== uploadedPath) } : team));
      try { await api.removeTeamPhoto(eventId, number, uploadedPath); }
      catch (error) { if (!outbox.isOffline(error)) throw error; }
      refreshQueueHealth();
    });
  };
  const removeRobotPhoto = async (number, path) => {
    try {
      const paths = await api.removeTeamPhoto(eventId, number, path);
      setTeams((cur) => cur.map((t) => (t.number === number ? { ...t, photoKeys: paths } : t)));
    } catch (e) {
      if (outbox.isOffline(e)) { alert("You're offline — reconnect to delete this photo."); return; }
      throw e;
    }
  };
  const removePendingRobotPhoto = async (number, id) => {
    await outbox.removeOp(eventId, id);
    setTeams((cur) => cur.map((team) => team.number === number ? { ...team, _pendingRobotPhotos: (team._pendingRobotPhotos || []).filter((photo) => photo.id !== id) } : team));
    refreshQueueHealth();
  };
  // Event observations: nominations, field logs, radios, and contact information.
  const addNomination = async (form) => {
    try {
      const saved = await api.addNomination(eventId, { ...form, by: meName, byFullName: meFullName, byRole: myRole });
      setNoms((cur) => [saved, ...cur.filter((x) => x.id !== saved.id)]);
    } catch (e) {
      if (outbox.isOffline(e)) throw new Error("You're offline — reconnect to nominate.");
      throw e;
    }
  };
  const removeNomination = async (id) => {
    try { await api.deleteNomination(id); setNoms((cur) => cur.filter((x) => x.id !== id)); }
    catch (e) { if (outbox.isOffline(e)) { alert("You're offline — reconnect to remove this nomination."); return; } throw e; }
  };
  const removeRef = async (name) => {
    try { await api.deleteRefRoster(eventId, name); setRefRoster((cur) => cur.filter((r) => r.name !== name)); }
    catch (e) { if (outbox.isOffline(e)) { alert("You're offline — reconnect to remove a ref."); return; } throw e; }
  };
  const addFieldLog = async (entry) => {
    try {
      const saved = await api.addFieldLog(eventId, { ...entry, by: meName });
      setFieldLog((cur) => [saved, ...cur.filter((x) => x.id !== saved.id)]);
      return saved;
    } catch (e) {
      if (outbox.isOffline(e)) throw new Error("You're offline — reconnect to log this.");
      throw e;
    }
  };
  const removeFieldLog = async (id) => {
    try { await api.deleteFieldLog(id); setFieldLog((cur) => cur.filter((x) => x.id !== id)); }
    catch (e) { if (outbox.isOffline(e)) { alert("You're offline — reconnect to remove this."); return; } throw e; }
  };
  const saveRadios = async (update) => {
    if (!adminUnlocked) throw new Error("Only an Admin can manage event radios.");
    const latest = await eventApi.getEventSetting(eventId, "event_radios");
    const value = update(latest?.value || { channels: [], radios: [] });
    const saved = await eventApi.upsertEventSetting(eventId, "event_radios", value, meName);
    rememberSettingWrite(saved);
    setEventSettings(cur => ({ ...cur, event_radios: saved }));
  };
  const saveEventContacts = async (contacts, {removedVolunteerIds=[]}={}) => {
    try {
      const saved = await api.upsertEventSetting(eventId, "contact_directory", saveContactDirectory(eventSettings?.contact_directory?.value,contacts,removedVolunteerIds), meName);
      rememberSettingWrite(saved);
      setEventSettings((cur) => ({ ...cur, contact_directory: saved }));
    } catch (e) {
      if (outbox.isOffline(e)) throw new Error("Reconnect to update the contact directory.");
      throw new Error("Could not save contact directory: " + (e.message || e));
    }
  };
  // Phase 6: Event Settings. Writes ONLY this event's row (eventId) in:
  //   event metadata and shared setup, branding, field and inspection settings.
  // Only the parts the Admin changed are written. Teams, matches, rankings, violations,
  // alliances, nominations, and access credentials are never touched.
  // Event setup: persist program, location, timezone, branding, and field preferences.
  const saveEventSettings = async ({ scheduleAccess, signatureEvent, divisions: nextDivisions, setup, timezone, location, name, branding, fieldNames: nextFieldNames, requiredRobotPhotos: nextPhotoRequirements, fieldCount: nextFieldCount }) => {
    if (!adminUnlocked) throw new Error("Only this event's Admin can change event settings.");
    if(setup?.competitionProgram&&eventSettings?.vex_event?.value?.code)assertEventCodeProgram(eventSettings.vex_event.value.code,setup.competitionProgram);
    if (signatureEvent != null && !isDeveloper) throw new Error("Developer access required.");
    try {
      if (typeof scheduleAccess === "boolean") {
        const saved=await eventApi.upsertEventSetting(eventId,"public_schedule_access",{enabled:scheduleAccess},meName);
        rememberSettingWrite(saved);
        setEventSettings(current=>({...current,public_schedule_access:saved}));
      }
      if (signatureEvent != null) {
        const saved=await api.upsertEventSetting(eventId,"signature_event",{enabled:signatureEvent},meName);
        rememberSettingWrite(saved);
        setEventSettings(current=>({...current,signature_event:saved}));
      }
      if (location) {
        const saved=await api.upsertEventSetting(eventId,"event_location",location,meName);
        rememberSettingWrite(saved);
        setEventSettings(current=>({...current,event_location:saved}));
      }
      if (timezone) {
        new Intl.DateTimeFormat('en-US',{timeZone:timezone}).format();
        const savedTimezone=await eventApi.upsertEventSetting(eventId,'event_timezone',{zone:timezone},meName);
        rememberSettingWrite(savedTimezone);
        setEventSettings(cur=>({...cur,event_timezone:savedTimezone}));
      }
      if (branding) {
        const { removeLegacyLogo, ...changes } = branding;
        const next = { ...(eventSettings?.event_branding?.value || {}), ...changes, updatedAt: Date.now() };
        if (removeLegacyLogo) delete next.logoData;
        if ("logoUrl" in next && !String(next.logoUrl || "").trim()) delete next.logoUrl; // blank = use the event profile / Ref OS logo
        const savedBranding = await api.upsertEventSetting(eventId, "event_branding", next, meName);
        rememberSettingWrite(savedBranding);
        setEventSettings((cur) => ({ ...cur, event_branding: savedBranding }));
      }
      if (nextPhotoRequirements !== null && nextPhotoRequirements !== undefined) {
        const savedPhotos = await api.upsertEventSetting(eventId, "robot_photo_requirements", {required:normalizeRequiredRobotPhotos(nextPhotoRequirements)}, meName);
        rememberSettingWrite(savedPhotos);
        setEventSettings(cur=>({...cur,robot_photo_requirements:savedPhotos}));
      }
      if (nextFieldCount) { const saved = await api.upsertEventSetting(eventId, 'field_configuration', {count:Number(nextFieldCount)}, meName); rememberSettingWrite(saved); setEventSettings(prev=>({...prev,field_configuration:saved})); }
      if (nextFieldNames) {
        const savedFields = await api.upsertEventSetting(eventId, "field_names", nextFieldNames, meName);
        rememberSettingWrite(savedFields);
        setEventSettings((cur) => ({ ...cur, field_names: savedFields }));
      }
      if (setup?.competitionProgram) {
        const saved=await api.upsertEventSetting(eventId,"competition_program",{program:setup.competitionProgram,label:programLabel(setup.competitionProgram),manual:setup.competitionProgram==="air"?"pick-and-drop-1.2":setup.competitionProgram==="iq"?"levelup-2.1":null},meName);
        rememberSettingWrite(saved);
        setEventSettings(current=>({...current,competition_program:saved}));
      }
      if (name || setup) {
        const renamed = await api.updateEvent(eventId, { ...event, ...(setup?{quals:setup.quals,practice:setup.practice,bracket:setup.bracket,finalsBestOf:setup.finalsBestOf}:{}), ...(name?{name}:{}) });
        if (!renamed || renamed.id !== eventId) throw new Error("The event setup could not be saved. Confirm this device still has Admin access.");
        setEvent(renamed);
      }
    } catch (error) {
      if (outbox.isOffline(error)) throw new Error("Reconnect before changing event settings.");
      throw error;
    }
    if (nextDivisions) await onSaveDivisions(nextDivisions);
    if (commandCenterChildOpen) returnToCommandCenter();
    else setShowEventSettings(false);
  };
  // Phase 7: Event Management. Archive changes only this event's lifecycle state (server enforces
  // Admin-of-this-event and Highlander protection). Afterwards this device leaves the event.
  const eventProtected = isHighlander || eventSettings?.system_protection?.value?.protected === true;
  const archiveCurrentEvent = async () => {
    if (!adminUnlocked) throw new Error("Only this event's Admin can archive it.");
    if (eventProtected) throw new Error("This event is protected and cannot be archived.");
    try {
      await api.archiveEvent(eventId);
    } catch (error) {
      if (outbox.isOffline(error)) throw new Error("Reconnect before archiving this event.");
      throw error;
    }
    setShowEventManagement(false);
    setCommandCenterChildOpen(false);
    await onArchivedBySelf?.();
  };
  // Staff access: configure role codes and process replacement requests.
  const saveRoleAccessConfig = async (config) => {
    try {
      const changedRoles = ["ref", "judge", "emcee", "division_manager", "skills_display"].filter((key) => {
        const next = config?.codes?.[key];
        const previous = baseRoleCodeConfig?.codes?.[key];
        return !!next?.enabled && !!next?.code && (next.code !== previous?.code || next.updatedAt !== previous?.updatedAt);
      });
      const saved = await api.upsertEventSetting(eventId, "role_access_codes", config, meName);
      const roleMap = { ref: "ref", judge: "judge", emcee: "emcee", division_manager: "division_manager", skills_display: "skills_display" };
      await Promise.all(Object.entries(roleMap).map(async ([key, serverRole]) => {
        const entry = config?.codes?.[key];
        const credentialName = `${key}_code`;
        if (entry?.hash) {
          await api.setEventAccessCredentialHash(eventId, credentialName, serverRole, entry.hash, !!entry.enabled);
        } else {
          await api.disableEventAccessCredential(eventId, credentialName).catch(() => {});
        }
      }));
      setEventSettings((cur) => ({ ...cur, role_access_codes: saved }));
      for (const changedRole of changedRoles) {
        await addFieldLog({ kind: "role_code_update", note: JSON.stringify({ role: changedRole, code: config.codes[changedRole].code }) });
      }
      return saved;
    } catch (e) {
      if (outbox.isOffline(e)) throw new Error("Reconnect before changing event access codes.");
      throw e;
    }
  };
  const requestRoleCodeRegeneration = async (requestRole) => {
    const saved = await addFieldLog({ kind: "role_code_request", note: JSON.stringify({ role: requestRole, requester: meName }) });
    api.sendRoleCodeRequestPush(saved?.id).catch((error) => console.warn("Push alert could not be sent", error));
    return saved;
  };

  const sendHelpRequest = async ({ category, location, details }) => {
    const saved = await addFieldLog({ kind: "help_request", note: JSON.stringify({ category, location, details, requester: meName, role: myRole }) });
    api.sendRoleCodeRequestPush(saved?.id).catch((error) => console.warn("Help push alert could not be sent", error));
    return saved;
  };

  const acknowledgeHelpRequest = async (request) => {
    await addFieldLog({ kind: "help_ack", note: JSON.stringify({ requestId: request.id, admin: meName }) });
  };

  const addElimMatch = async (m) => {
    if (highlanderDemoLocked) { explainDemoLock(); return; }
    try {
      await api.addMatch(eventId, m);
      const list = await api.listMatches(eventId);
      const map = {}; for (const x of list) map[x.id] = x; setMatches(map);
    } catch (e) {
      if (outbox.isOffline(e)) { alert("You're offline — reconnect to add this match."); return; }
      throw e;
    }
    setAddMatchOpen(false);
  };
  // Manual TM imports: validate roster, alliance, ranking, rule, and score files before applying them.
  const importTeamsFile = async (file) => {
    if (!file) return;
    try {
      const text = await file.text();
      const { rows, warnings } = parseTeamsFile(text, file.name);
      if (!rows.length) { alert("No teams found in that file.\n" + warnings.join("\n")); return; }
      const existingTeamsT = new Map(teams.map((t) => [t.number, t]));
      let newCount = 0, renamedCount = 0, unchangedCount = 0;
      for (const r of rows) {
        const current = existingTeamsT.get(r.number);
        if (!current) newCount++;
        else if (tmClean(current.name) !== tmClean(r.name)) renamedCount++;
        else unchangedCount++;
      }
      const chipsT = [
        { label: `${newCount} team${newCount === 1 ? "" : "s"} added` },
        { label: `${renamedCount} name${renamedCount === 1 ? "" : "s"} changed` },
        { label: `${unchangedCount} unchanged` },
        { label: `${Math.max(0, teams.length - rows.filter((r) => existingTeamsT.has(r.number)).length)} existing teams not in file remain untouched` },
      ];
      if (!(await confirmImport({ title: "Team list — change preview", chips: chipsT, warnings, noChanges: newCount === 0 && renamedCount === 0 }))) return;
      setImporting({ label: "Importing teams…", done: 0, total: 0 });
      await api.bulkUpsertTeams(eventId, rows);
      const t = await api.listTeams(eventId);
      setTeams((cur) => {
      const pending = cur.filter((x) => x._pending && !t.some((s) => s.number === x.number));
      return [...t, ...pending];
    });
      markTMSync("teams");
      alert(`Imported ${rows.length} teams.` + (warnings.length ? "\n\nNote:\n" + warnings.join("\n") : ""));
    } catch (e) {
      alert("Could not read that file: " + (e.message || e) + "\n\nExport the team list from Tournament Manager as CSV and try again.");
    } finally { setImporting(null); }
  };

  const importAlliancesFile = async (file) => {
    if (isIQ) { alert((isAIR?"AIR finals use official alliance selection. Import the confirmed finals schedule.":"IQ uses ranked partner finals. Use the IQ Finals tab or import its schedule.")); return; }
    if (!file) return;
    if (highlanderDemoLocked) { explainDemoLock(); return; }
    try {
      const text = await file.text();
      const lines = text.replace(/\r/g, "").split("\n").filter((line) => line.trim());
      if (lines.length < 2) {
        alert("That CSV does not contain any match rows.");
        return;
      }

      const parseCsvLine = (line) => {
        const cells = [];
        let cur = "", quoted = false;
        for (let i = 0; i < line.length; i++) {
          const ch = line[i];
          if (ch === '"') {
            if (quoted && line[i + 1] === '"') { cur += '"'; i++; }
            else quoted = !quoted;
          } else if (ch === "," && !quoted) {
            cells.push(cur.trim());
            cur = "";
          } else cur += ch;
        }
        cells.push(cur.trim());
        return cells;
      };

      const header = parseCsvLine(lines[0]).map((h) => h.trim().toLowerCase());
      const col = (name) => header.indexOf(name.toLowerCase());

      const roundCol = col("Round");
      const instanceCol = col("Instance");
      const red1Col = col("Red1");
      const red2Col = col("Red2");
      const blue1Col = col("Blue1");
      const blue2Col = col("Blue2");
      const fieldCol = col("Field");
      const redScoreCol = col("RedScore");
      const blueScoreCol = col("BlueScore");
      const scoredCol = col("Scored");
      const winnerCol = col("Winner");

      const required = [
        ["Round", roundCol], ["Instance", instanceCol],
        ["Red1", red1Col], ["Red2", red2Col],
        ["Blue1", blue1Col], ["Blue2", blue2Col],
      ];
      const missing = required.filter(([, i]) => i < 0).map(([name]) => name);
      if (missing.length) {
        alert("Missing required Tournament Manager columns: " + missing.join(", "));
        return;
      }

      const cleanTeam = (v) => String(v || "").trim();
      const r16 = [];

      for (let i = 1; i < lines.length; i++) {
        const cells = parseCsvLine(lines[i]);
        if (Number(cells[roundCol]) !== 6) continue;

        const instance = Number(cells[instanceCol]);
        if (!Number.isInteger(instance) || instance < 1 || instance > 8) continue;

        const red = [cleanTeam(cells[red1Col]), cleanTeam(cells[red2Col])].filter(Boolean);
        const blue = [cleanTeam(cells[blue1Col]), cleanTeam(cells[blue2Col])].filter(Boolean);

        r16.push({
          instance,
          red,
          blue,
          field: fieldCol >= 0 ? String(cells[fieldCol] || "").trim() : "",
          redScore: redScoreCol >= 0 && cells[redScoreCol] !== "" ? Number(cells[redScoreCol]) : null,
          blueScore: blueScoreCol >= 0 && cells[blueScoreCol] !== "" ? Number(cells[blueScoreCol]) : null,
          scored: scoredCol >= 0 ? String(cells[scoredCol] || "").toLowerCase() === "true" : false,
          winner: winnerCol >= 0 ? String(cells[winnerCol] || "").trim().toLowerCase() : "",
        });
      }

      r16.sort((a, b) => a.instance - b.instance);

      const instances = r16.map((m) => m.instance);
      const expected = [1,2,3,4,5,6,7,8];
      const validInstances = instances.length === 8 && expected.every((n, i) => instances[i] === n);

      if (!validInstances) {
        alert(
          "Expected exactly one Round 6 row for each Instance 1 through 8.\n\n" +
          "Found instances: " + (instances.join(", ") || "none") +
          "\n\nNo changes were made."
        );
        return;
      }

      // Tournament Manager R16 instance to alliance seed mapping.
      const seedPairs = {
        1: [1,16],
        2: [8,9],
        3: [4,13],
        4: [5,12],
        5: [2,15],
        6: [7,10],
        7: [3,14],
        8: [6,11],
      };

      const candidateAlliances = {};
      for (const m of r16) {
        const [redSeed, blueSeed] = seedPairs[m.instance];
        candidateAlliances[redSeed] = [...m.red];
        candidateAlliances[blueSeed] = [...m.blue];
      }
      let allianceChanged = 0, allianceUnchanged = 0, r16Added = 0, r16Changed = 0, r16Unchanged = 0;
      for (let seed = 1; seed <= 16; seed++) {
        if (tmSameTeams(alliances[seed] || [], candidateAlliances[seed] || [])) allianceUnchanged++;
        else allianceChanged++;
      }
      for (const m of r16) {
        const existing = matches[tmMatchKey("r16", m.instance)];
        if (!existing) r16Added++;
        else if (tmScheduleChanged(existing, m)) r16Changed++;
        else r16Unchanged++;
      }
      const allianceChips = [
        { label: `${allianceChanged} alliance${allianceChanged === 1 ? "" : "s"} changed` },
        { label: `${allianceUnchanged} alliances unchanged` },
        { label: `${r16Added} R16 match${r16Added === 1 ? "" : "es"} added` },
        { label: `${r16Changed} R16 match${r16Changed === 1 ? "" : "es"} changed` },
        { label: `${r16Unchanged} R16 unchanged` },
      ];
      if (!(await confirmImport({
        title: "Alliances & R16 — change preview",
        chips: allianceChips,
        warnings: ["Applying this import replaces the current R16 and all 16 alliance assignments with the Tournament Manager file."],
        noChanges: allianceChanged === 0 && r16Added === 0 && r16Changed === 0,
      }))) return;

      // Remove all previous R16 matches and alliance assignments first.
      for (let n = 1; n <= 64; n++) {
        try {
          await api.deleteMatch(eventId, "r16", n);
        } catch (e) {
          if (!outbox.isOffline(e)) throw e;
        }
      }
      await api.clearAlliances(eventId);

      const nextAlliances = {};

      for (let i = 0; i < r16.length; i++) {
        const m = r16[i];
        setImporting({ label: "Importing alliances…", done: i + 1, total: r16.length });
        await api.addMatch(eventId, {
          phase: "r16",
          num: m.instance,
          red: m.red,
          blue: m.blue,
          field: m.field,
          redScore: m.redScore,
          blueScore: m.blueScore,
          winner: m.winner === "red" || m.winner === "blue" ? m.winner : null,
          label: `R16 ${m.instance}`,
        });

        const [redSeed, blueSeed] = seedPairs[m.instance];
        nextAlliances[redSeed] = [...m.red];
        nextAlliances[blueSeed] = [...m.blue];

        await api.upsertAlliance(eventId, redSeed, m.red);
        await api.upsertAlliance(eventId, blueSeed, m.blue);
      }

      const savedAlliances = await api.listAlliances(eventId);
      const savedAllianceMap = {};
      for (const a of savedAlliances) savedAllianceMap[a.seed] = a.teams;
      setAlliances(savedAllianceMap);
      setAlliancesLoaded(true);
      await reloadMatches();

      markTMSync("alliances");
      alert("Imported exactly 8 Round of 16 matches and rebuilt all 16 alliances from the Tournament Manager CSV.");
    } catch (e) {
      alert("Could not import alliances: " + (e.message || e));
    } finally { setImporting(null); }
  };

  const importRankingsFile = async (file) => {
    if (!file) return;
    try {
      const text = await file.text();
      const { rows, warnings } = parseRankingsFile(text, file.name);
      if (!rows.length) { alert("No rankings found in that file.\n" + warnings.join("\n")); return; }
      const teamMapR = new Map(teams.map((t) => [t.number, t]));
      const importedRecords = Object.fromEntries(rows.filter((r) => r.record).map((r) => [r.number, r.record]));
      const previousRecords = eventSettings?.qualification_records?.value?.records || {};
      const recordsChanged = JSON.stringify(importedRecords) !== JSON.stringify(previousRecords);
      const recordUpdates = Object.entries(importedRecords).filter(([number, rec]) => JSON.stringify(rec) !== JSON.stringify(previousRecords[number])).length;
      let changedR = 0, unchangedR = 0, newRankR = 0, unknownR = 0;
      for (const r of rows) {
        const current = teamMapR.get(r.number);
        if (!current) { unknownR++; continue; }
        if (current.rank == null) newRankR++;
        else if (Number(current.rank) !== Number(r.rank)) changedR++;
        else unchangedR++;
      }
      const chipsR = [
        { label: `${newRankR} new ranking${newRankR === 1 ? "" : "s"}` },
        { label: `${changedR} ranking${changedR === 1 ? "" : "s"} changed` },
        { label: `${unchangedR} unchanged` },
        { label: `${recordUpdates} record${recordUpdates === 1 ? "" : "s"} / stat${recordUpdates === 1 ? "" : "s"} updated` },
        { label: `${unknownR} unknown team${unknownR === 1 ? "" : "s"}`, warn: unknownR > 0 },
      ];
      if (!(await confirmImport({ title: "Qualification rankings — change preview", chips: chipsR, warnings, noChanges: newRankR === 0 && changedR === 0 && unknownR === 0 && !recordsChanged }))) return;
      setImporting({ label: "Importing rankings…", done: 0, total: 0 });
      // Teams missing from the roster are added once, with the name from the rankings export.
      // Rankings then update each team's single row (event_id + number), never a new entry.
      const missingTeams = rows.filter((r) => !teamMapR.has(r.number)).map((r) => ({ number: r.number, name: r.name || "" }));
      if (missingTeams.length) await api.bulkUpsertTeams(eventId, missingTeams);
      await api.bulkUpsertRankings(eventId, rows);
      const savedRecords = await api.upsertEventSetting(eventId, "qualification_records", { records: importedRecords, importedAt: Date.now() }, meName);
      setEventSettings((current) => ({ ...current, qualification_records: savedRecords }));
      const t = await api.listTeams(eventId);
      setTeams((cur) => { const pending = cur.filter((x) => x._pending && !t.some((serverTeam) => serverTeam.number === x.number)); return [...t, ...pending]; });
      markTMSync("rankings");
      alert(`Uploaded rankings for ${rows.length} teams.` + (warnings.length ? "\n\nNote:\n" + warnings.join("\n") : ""));
    } catch (e) {
      alert("Could not read that rankings file: " + (e.message || e) + "\n\nExport the rankings from Tournament Manager as CSV and try again.");
    } finally { setImporting(null); }
  };
  const importSkillsFile = async (file) => {
    if (!file || !adminUnlocked) return;
    try {
      const { rows, warnings, empty } = parseSkillsRankingsFile(await file.text(), file.name);
      const previous = eventSettings?.skills_rankings?.value?.rows || [];
      if (empty) {
        // Valid Robot Skills export with no attempts yet. Nothing to write, not an error.
        await confirmImport({ title: "Robot Skills — change preview", chips: [{ label: "0 skills rows detected" }],
          warnings: previous.length ? [`Ref OS keeps the ${previous.length} skills score${previous.length === 1 ? "" : "s"} already imported. An empty export does not clear them.`] : ["No Robot Skills attempts have been recorded in Tournament Manager yet."],
          noChanges: true });
        if (!previous.length) markTMSync("skills");
        return;
      }
      if (!rows.length) { alert(warnings.join("\n")); return; }
      const known = new Set(teams.map((team) => team.number));
      const unknown = rows.filter((row) => !known.has(row.number)).length;
      const same = JSON.stringify(rows) === JSON.stringify(previous);
      if (!(await confirmImport({ title: "Skills Challenge — change preview", chips: [
        { label: `${rows.length} teams with scores` },
        { label: `${unknown} unknown teams`, warn: unknown > 0 },
      ], warnings, noChanges: same }))) return;
      setImporting({ label: "Importing skills rankings…", done: 0, total: 0 });
      const saved = await api.upsertEventSetting(eventId, "skills_rankings", { rows, importedAt: Date.now() }, meName);
      setEventSettings((current) => ({ ...current, skills_rankings: saved }));
      markTMSync("skills");
      alert(`Imported Skills Challenge scores for ${rows.length} teams.`);
    } catch (e) {
      alert("Could not import Skills Challenge rankings: " + (e.message || e));
    } finally { setImporting(null); }
  };
  const importRulesFile = async (file) => {
    if (!file || !adminUnlocked) return;
    try {
      const table = parseCSV(await file.text());
      const header = (table[0] || []).map((name) => String(name).toLowerCase().replace(/[^a-z]/g, ""));
      const codeCol = header.findIndex((name) => ["code", "rule", "rulecode"].includes(name));
      const descCol = header.findIndex((name) => ["description", "desc", "text", "rulename"].includes(name));
      const catCol = header.findIndex((name) => ["category", "section", "group"].includes(name));
      if (codeCol < 0 || descCol < 0) throw new Error("CSV needs code and description columns. Category is optional.");
      const rows = table.slice(1).map((line) => ({ code: String(line[codeCol] || "").trim().toUpperCase(), desc: String(line[descCol] || "").trim(), category: catCol < 0 ? "General" : String(line[catCol] || "General").trim() })).filter((row) => row.code && row.desc);
      if (!rows.length) throw new Error("No rules found in the CSV.");
      if (!confirm(`Import ${rows.length} rules into ${event.name}? Existing rules with the same code will be updated.`)) return;
      setRules(await api.importEventRules(eventId, rows));
      alert(`Imported ${rows.length} rules.`);
    } catch (error) { alert(error.message || "Could not import rules."); }
  };
  const importScoresFile = async (file) => {
    if (isIQ && file) return importIQFile(file);
    if (!file) return;
    if (highlanderDemoLocked) { explainDemoLock(); return; }
    try {
      const text = await file.text();

      // Read TM CSV directly for elimination score updates so Round 6 +
      // Instance maps to the existing R16 match without replacing its teams.
      const lines = text.replace(/\r/g, "").split("\n").filter((line) => line.trim());
      const parseCsvLine = (line) => {
        const cells = [];
        let cur = "", quoted = false;
        for (let i = 0; i < line.length; i++) {
          const ch = line[i];
          if (ch === '"') {
            if (quoted && line[i + 1] === '"') { cur += '"'; i++; }
            else quoted = !quoted;
          } else if (ch === "," && !quoted) {
            cells.push(cur.trim());
            cur = "";
          } else cur += ch;
        }
        cells.push(cur.trim());
        return cells;
      };

      const header = lines.length ? parseCsvLine(lines[0]).map((h) => h.trim().toLowerCase()) : [];
      const col = (name) => header.indexOf(name.toLowerCase());
      const roundCol = col("Round");
      const instanceCol = col("Instance");
      const redScoreCol = col("RedScore");
      const blueScoreCol = col("BlueScore");
      const scoredCol = col("Scored");

      const elimScoreRows = [];
      if (roundCol >= 0 && instanceCol >= 0 && redScoreCol >= 0 && blueScoreCol >= 0) {
        for (let i = 1; i < lines.length; i++) {
          const cells = parseCsvLine(lines[i]);
          const round = Number(cells[roundCol]);
          const instance = Number(cells[instanceCol]);
          const scoredFlag = scoredCol < 0 || String(cells[scoredCol] || "").trim().toLowerCase() === "true";

          if (round !== 6 || !Number.isInteger(instance) || instance < 1 || instance > 8 || !scoredFlag) continue;

          const redScore = Number(cells[redScoreCol]);
          const blueScore = Number(cells[blueScoreCol]);
          if (!Number.isFinite(redScore) || !Number.isFinite(blueScore)) continue;

          elimScoreRows.push({ instance, redScore, blueScore });
        }
      }

      if (elimScoreRows.length) {
        let scoreChangesE = 0, scoreUnchangedE = 0, scoreMissingE = 0;
        for (const r of elimScoreRows) {
          const current = matches[tmMatchKey("r16", r.instance)];
          const winner = tmScoreWinner(r.redScore, r.blueScore);
          if (!current) scoreMissingE++;
          else if (tmScoreChanged(current, r.redScore, r.blueScore, winner)) scoreChangesE++;
          else scoreUnchangedE++;
        }
        const scoreChipsE = [
          { label: `${scoreChangesE} score${scoreChangesE === 1 ? "" : "s"} updated` },
          { label: `${scoreUnchangedE} unchanged` },
          { label: `${scoreMissingE} missing R16 match${scoreMissingE === 1 ? "" : "es"}`, warn: scoreMissingE > 0 },
          { label: "alliance teams unchanged" },
        ];
        if (!(await confirmImport({ title: "Match results — change preview", chips: scoreChipsE, warnings: [], noChanges: scoreChangesE === 0 && scoreMissingE === 0 }))) return;

        for (let i = 0; i < elimScoreRows.length; i++) {
          const r = elimScoreRows[i];
          setImporting({ label: "Importing scores…", done: i + 1, total: elimScoreRows.length });
          const winner = r.redScore > r.blueScore ? "red" : r.blueScore > r.redScore ? "blue" : "tie";
          await api.updateMatchScore(eventId, "r16", r.instance, r.redScore, r.blueScore, winner);
        }

        await reloadMatches();
        markTMSync("scores");
        alert(`Updated scores for ${elimScoreRows.length} R16 matches. Alliance teams were left unchanged.`);
        return;
      }

      // No scored R16 rows were found, so use the normal qualification score import.
      const { rows } = parseMatchesFile(text, file.name);
      const scored = rows.filter((r) =>
        r.phase === "qual" &&
        r.scored &&
        r.redScore != null &&
        r.blueScore != null
      );

      if (!scored.length) {
        alert("No scored qualification or Round of 16 matches found in that file.");
        return;
      }

      const rosterS = new Set(teams.map((t) => t.number));
      const inFileS = new Set(); scored.forEach((r) => { (r.red || []).forEach((x) => inFileS.add(x)); (r.blue || []).forEach((x) => inFileS.add(x)); });
      let unknownS = 0; inFileS.forEach((x) => { if (!rosterS.has(x)) unknownS++; });
      let scoreChangesS = 0, scoreUnchangedS = 0, scoreNewMatchS = 0;
      for (const r of scored) {
        const current = matches[tmMatchKey(r.phase, r.num)];
        const winner = tmScoreWinner(r.redScore, r.blueScore);
        if (!current) scoreNewMatchS++;
        else if (tmScoreChanged(current, r.redScore, r.blueScore, winner)) scoreChangesS++;
        else scoreUnchangedS++;
      }
      const chipsS = [
        { label: `${scoreChangesS} score${scoreChangesS === 1 ? "" : "s"} updated` },
        { label: `${scoreNewMatchS} scored match${scoreNewMatchS === 1 ? "" : "es"} added` },
        { label: `${scoreUnchangedS} unchanged` },
        { label: `${unknownS} unknown team${unknownS === 1 ? "" : "s"}`, warn: unknownS > 0 },
      ];
      if (!(await confirmImport({ title: "Match results — change preview", chips: chipsS, warnings: [], noChanges: scoreChangesS === 0 && scoreNewMatchS === 0 && unknownS === 0 }))) return;

      for (let i = 0; i < scored.length; i++) {
        const r = scored[i];
        setImporting({ label: "Importing scores…", done: i + 1, total: scored.length });
        const winner = r.redScore > r.blueScore ? "red" : r.blueScore > r.redScore ? "blue" : "tie";
        await api.addMatch(eventId, {
          phase: r.phase,
          num: r.num,
          red: r.red,
          blue: r.blue,
          field: r.field,
          redScore: r.redScore,
          blueScore: r.blueScore,
          winner
        });
      }

      await reloadMatches();
      const newFromScores = [...inFileS].filter((x) => !rosterS.has(x)).map((number) => ({ number, name: "" }));
      if (newFromScores.length) { await api.bulkUpsertTeams(eventId, newFromScores); const t = await api.listTeams(eventId); setTeams((cur) => { const pending = cur.filter((x) => x._pending && !t.some((s) => s.number === x.number)); return [...t, ...pending]; }); }
      markTMSync("scores");
      alert(`Updated scores for ${scored.length} qualification matches. Team records refreshed.`);
    } catch (e) {
      alert("Could not read that file: " + (e.message || e) + "\n\nExport match results from Tournament Manager as CSV and try again.");
    } finally { setImporting(null); }
  };
  // IQ finals: scope recorded tiebreak details to the working division and league session.
  const iqTiebreakPrefix = `division:${divisionId}:iq_tiebreak:${leagueSessionId || "tournament"}:`;
  const iqTiebreaks = Object.fromEntries(Object.entries(eventSettings)
    .filter(([key]) => key.startsWith(iqTiebreakPrefix))
    .map(([key, row]) => [key.slice(iqTiebreakPrefix.length), row.value]));
  const saveIqTiebreak = async (match, round, stopTime) => {
    if (isAIR) throw new Error("AIR finals tiebreakers must be imported from the official controller.");
    if (!adminUnlocked || !isIQ || match.phase !== "final") throw new Error("Event admin access is required.");
    if (![0, 1, 2].includes(round) || stopTime != null && (!Number.isInteger(stopTime) || stopTime < 0 || stopTime > 60)) {
      throw new Error("Enter a Match Stop Time from 0 to 60 seconds.");
    }
    const key = iqTiebreakPrefix + match.num;
    const saved = await api.upsertEventSetting(eventId, key, { round, stopTime: round ? stopTime : null, teams: iqTeams(match).sort() }, meName);
    rememberSettingWrite(saved);
    setEventSettings(current => ({ ...current, [key]: saved }));
  };
  // IQ imports: preserve shared scores and validate changes to scored partnerships.
  const importIQRows = async (rows) => {
    if (!adminUnlocked || !isIQ || highlanderDemoLocked) throw new Error("Teamwork match imports require Admin access to this event.");
    const targetSession = api.leagueSessionFor(eventId);
    for (const row of rows) {
      const old = matches[tmMatchKey(row.phase, row.num)];
      if (row.redScore == null && old?.blueScore != null) throw new Error("The saved match has opposing scores. Include the reviewed IQ shared score to replace it.");
      if (old?.redScore != null && row.redScore == null && iqTeams(old).join("|") !== iqTeams(row).join("|")) throw new Error("A scored match's partners changed without an updated score. Include the reviewed shared score.");
    }
    for (const row of rows) {
      if (api.leagueSessionFor(eventId) !== targetSession) throw new Error("Working session changed. Reopen the import in the intended session.");
      await api.addMatch(eventId, row);
      if (row.redScore != null) await api.updateMatchScore(eventId, row.phase, row.num, row.redScore, null, null);
    }
    const unknown = [...new Set(rows.flatMap(iqTeams))].filter(number => !teams.some(team => team.number === number));
    if (unknown.length) { await api.bulkUpsertTeams(eventId, unknown.map(number => ({number,name:""}))); setTeams(await api.listTeams(eventId)); }
    await reloadMatches();
    markTMSync("matches");
  };
  const importIQFile = async (file) => {
    try {
      const rows = parseIQMatches(await file.text(), file.name, parseCSV);
      if (!await confirmImport({title:`${isAIR?"AIR":"IQ"} teamwork matches — change preview`, chips:[{label:`${rows.length} matches in the current event/session`},{label:"Partner teams; one shared score"}], warnings:rows.map(row=>`${row.phase} ${row.num}: ${iqTeams(row).join(" + ")}${row.redScore == null ? " · score unchanged" : " · score " + row.redScore}`)})) return;
      await importIQRows(rows);
    } catch (error) { alert("IQ import failed: " + error.message + " Review and retry; some writes may have saved."); }
  };
  const importMatchesFile = async (file) => {
    if (!file) return;
    if (isIQ) return importIQFile(file);
    if (highlanderDemoLocked) { explainDemoLock(); return; }
    try {
      const text = await file.text();
      const timeTable=parseCSV(text);
      if(isTmTimesOnlyTable(timeTable)){
        let zone=eventSettings?.event_timezone?.value?.zone;let saveZone=false;
        if(!zone){const answer=prompt('Enter the event timezone for displaying imported match times (e.g. America/New_York).',Intl.DateTimeFormat().resolvedOptions().timeZone);if(answer===null)return;zone=answer.trim();new Intl.DateTimeFormat('en-US',{timeZone:zone});saveZone=true;}
        const result=parseTmTimesOnly(timeTable,Object.values(matches),{zone});
        if(!result.rows.length){alert('No times matched existing matches. Import the TM match list first, select the correct division/session, then import MatchStartTimes.csv.\n'+result.warnings.join('\n'));return;}
        const prior=(await api.getEventSetting(eventId,'tm_match_times'))?.value?.rows||[];const next=mergeManualMatchTimes(prior,result.rows);const changed=JSON.stringify(prior)!==JSON.stringify(next);
        if(!(await confirmImport({title:'Match scheduled times — change preview',chips:[{label:`${result.rows.length} scheduled times matched`},{label:`${result.unmatched} unmatched labels`,warn:result.unmatched>0},{label:'Teams, matches and scores stay unchanged'}],warnings:[...result.warnings,'Display timezone: '+zone+'. Scheduled timestamps are used; Time Started/Resumed columns are not imported as scheduled times.'],noChanges:!changed&&!saveZone})))return;
        if(saveZone){const saved=await api.upsertEventSetting(eventId,'event_timezone',{zone},meName);setEventSettings(cur=>({...cur,event_timezone:saved}));}
        if(changed){const saved=await api.upsertEventSetting(eventId,'tm_match_times',{rows:next,importedAt:Date.now(),source:'TM MatchStartTimes export'},meName);setEventSettings(cur=>({...cur,tm_match_times:saved}));}
        markTMSync('matches');alert(`Imported scheduled times for ${result.rows.length} existing matches.`);return;
      }
      const timeContext={zone:eventSettings?.event_timezone?.value?.zone||'UTC'};
      let parsed=parseMatchesFile(text,file.name,timeContext);
      let timezoneToSave=null;if(!eventSettings?.event_timezone?.value?.zone&&(parsed.needsDate||parsed.rows.some(r=>r.scheduledAt))){const zone=prompt('Enter the event timezone for this schedule (for example America/New_York or America/Denver).',Intl.DateTimeFormat().resolvedOptions().timeZone);if(zone===null)return;new Intl.DateTimeFormat('en-US',{timeZone:zone.trim()});timeContext.zone=zone.trim();timezoneToSave=zone.trim();parsed=parseMatchesFile(text,file.name,timeContext);}
      if(parsed.needsDate){const date=prompt('This file has scheduled times without a date. Enter the schedule date as YYYY-MM-DD. Times use '+timeContext.zone+'.');if(date===null)return;timeContext.date=date.trim();if(!/^\d{4}-\d{2}-\d{2}$/.test(timeContext.date))throw Error('Enter the schedule date as YYYY-MM-DD.');parseManualScheduledTime('12:00 AM',timeContext);parsed=parseMatchesFile(text,file.name,timeContext);if(parsed.needsDate)throw Error('A schedule date is required to import these times.');}
      const {rows,warnings}=parsed;
      const priorTimes=(await api.getEventSetting(eventId,'tm_match_times'))?.value?.rows||[];
      const nextTimes=mergeManualMatchTimes(priorTimes,rows);
      const timeChanges=JSON.stringify(priorTimes)!==JSON.stringify(nextTimes);
      if(rows.some(r=>r.scheduledAt))warnings.push('Scheduled times use '+timeContext.zone+'.');
      if (!rows.length) { alert("No matches found in that file.\n" + warnings.join("\n")); return; }
      const counts = rows.reduce((a, r) => { a[r.phase] = (a[r.phase] || 0) + 1; return a; }, {});
      const summary = Object.entries(counts).map(([p, n]) => `${n} ${p}`).join(", ");
      const roster = new Set(teams.map((t) => t.number));
      const inFile = new Set(); for (const r of rows) { (r.red || []).forEach((x) => inFile.add(x)); (r.blue || []).forEach((x) => inFile.add(x)); }
      let unknown = 0; inFile.forEach((x) => { if (!roster.has(x)) unknown++; });
      let addedMatches = 0, changedMatches = 0, unchangedMatches = 0, scoreUpdates = 0;
      // Matches are identified per event by (phase, number): TM Round + MatchNum, or Round +
      // Instance for R16/QF/SF. A later export updates the same match instead of adding one.
      // In a League, identity also includes the session (api.addMatch), so this import only
      // adds or updates matches in the session this device is working in.
      const hasScore = (r) => r.scored && r.redScore != null && r.blueScore != null;
      for (const r of rows) {
        const current = matches[tmMatchKey(r.phase, r.num)];
        if (!current) addedMatches++;
        else if (tmScheduleChanged(current, r)) changedMatches++;
        else unchangedMatches++;
        if (hasScore(r) && tmScoreChanged(current, r.redScore, r.blueScore, r.winner)) scoreUpdates++;
      }
      const inFileKeys = new Set(rows.map((r) => tmMatchKey(r.phase, r.num)));
      const existingNotInFile = Object.values(matches).filter((m) => !inFileKeys.has(tmMatchKey(m.phase || "qual", m.num))).length;
      const chips = [
        { label: `${rows.filter(r=>r.scheduledAt).length} scheduled times imported${timeChanges?' / updated':''}` },
        { label: `${addedMatches} match${addedMatches === 1 ? "" : "es"} added` },
        { label: `${changedMatches} match${changedMatches === 1 ? "" : "es"} changed` },
        { label: `${unchangedMatches} unchanged` },
        { label: `${scoreUpdates} score${scoreUpdates === 1 ? "" : "s"} updated` },
        { label: `${existingNotInFile} existing match${existingNotInFile === 1 ? "" : "es"} not in file remain untouched` },
        { label: `${unknown} unknown team${unknown === 1 ? "" : "s"}`, warn: unknown > 0 },
      ];
      if (!(await confirmImport({ title: "Match schedule — change preview", chips, warnings, noChanges: !timeChanges && !timezoneToSave && addedMatches === 0 && changedMatches === 0 && scoreUpdates === 0 && unknown === 0 }))) return;
      const elimLabel = { r16: "R16", qf: "QF", sf: "SF", final: "Final" };
      for (let i = 0; i < rows.length; i++) {
        const r = rows[i];
        setImporting({ label: "Importing matches…", done: i + 1, total: rows.length });
        const match = { phase: r.phase, num: r.num, red: r.red, blue: r.blue, field: r.field };
        if (elimLabel[r.phase]) match.label = `${elimLabel[r.phase]} ${r.num}`;
        // Scores are written only for matches TM marks as scored; unscored rows never clear
        // an existing result.
        if (hasScore(r)) Object.assign(match, { redScore: r.redScore, blueScore: r.blueScore, winner: r.winner || tmScoreWinner(r.redScore, r.blueScore) });
        await api.addMatch(eventId, match);
      }
      const newTeams = [...inFile].filter((x) => !roster.has(x)).map((number) => ({ number, name: "" }));
      if (newTeams.length) { await api.bulkUpsertTeams(eventId, newTeams); const t = await api.listTeams(eventId); setTeams((cur) => { const pending = cur.filter((x) => x._pending && !t.some((s) => s.number === x.number)); return [...t, ...pending]; }); }
      await reloadMatches();
      if(timezoneToSave){const setting=await api.upsertEventSetting(eventId,'event_timezone',{zone:timezoneToSave},meName);setEventSettings(cur=>({...cur,event_timezone:setting}));}
      if(timeChanges){const saved=await api.upsertEventSetting(eventId,'tm_match_times',{rows:nextTimes,importedAt:Date.now(),source:'Manual TM import'},meName);setEventSettings(cur=>({...cur,tm_match_times:saved}));}
      markTMSync("matches");
      alert(`Imported ${rows.length} matches (${summary}).` + (warnings.length ? "\n\nNote:\n" + warnings.join("\n") : ""));
    } catch (e) {
      alert("Could not read that file: " + (e.message || e) + "\n\nExport the match list from Tournament Manager as CSV and try again.");
    } finally { setImporting(null); }
  };

  // Phase 5: TM Driven Event Setup.
  // The importers below close over this render's teams/matches/settings, so the
  // package calls them through a ref that is refreshed every render and waits for a
  // re-render between steps. Each step is still the EXISTING importer with its own
  // change preview, Highlander demo lock, and writes scoped to this event's eventId.
  tmImportersRef.current = {
    teams: importTeamsFile,
    matches: importMatchesFile,
    rankings: importRankingsFile,
    skills: importSkillsFile,
    alliances: importAlliancesFile,
    scores: importScoresFile,
  };
  tmSyncStatusRef.current = tmSyncStatus;
  const waitForTMStateRefresh = () => new Promise((resolve) => setTimeout(resolve, 80));
  // Combined exports: classify Tournament Manager files and apply supported imports.
  const importTMSyncPackage = async (fileList) => {
    const files = Array.from(fileList || []);
    if (!files.length || tmPackageRunning) return;
    if (!adminUnlocked) { alert("Only this event's Admin can import a TM Event Package."); return; }
    const eventName = event?.name || "this event";
    setTmPackageRunning(true);
    try {
      const results = [];
      for (const file of files) results.push(await classifyTMExport(file));
      const byCategory = {};
      const rowCounts = new Map();
      const skipped = [];
      for (const r of results) {
        if (!r.category) { skipped.push(r); continue; }
        (byCategory[r.category] = byCategory[r.category] || []).push(r.file);
        rowCounts.set(r.file, r.rows || 0);
      }
      const skippedText = skipped.length
        ? "\n\nSkipped (not recognized):\n" + skipped.map((r) => `${r.file?.name || "unnamed file"} (${r.reason})`).join("\n")
        : "";

      const duplicates = TM_PACKAGE_ORDER.filter((c) => (byCategory[c] || []).length > 1);
      if (duplicates.length) {
        alert(
          `TM Event Package found multiple files for: ${duplicates.join(", ")}.\n\n` +
          duplicates.map((c) => `${c}: ${byCategory[c].map((f) => f.name).join(", ")}`).join("\n") +
          "\n\nChoose one export per category and try again."
        );
        return;
      }

      const detected = TM_PACKAGE_ORDER.filter((c) => (byCategory[c] || []).length === 1);
      if (!detected.length) {
        alert("Ref OS could not identify any Tournament Manager exports in that selection." + skippedText);
        return;
      }

      const lockedNote = highlanderDemoLocked && detected.some((c) => ["matches", "alliances", "scores"].includes(c))
        ? "\n\nHighlander Summit demo lock is on: matches, alliances, and scores will stay read only."
        : "";
      const summary =
        "Tournament Manager Event Package\n\n" +
        detected.map((c) => {
          const file = byCategory[c][0];
          const count = rowCounts.get(file) || 0;
          return `${TM_CATEGORY_LABELS[c] || c}\n${count} detected (${file.name})`;
        }).join("\n\n") +
        skippedText +
        `\n\nTarget event: ${eventName}\n` +
        "Each section opens the normal change preview before anything is written." +
        lockedNote +
        "\n\nContinue?";
      if (!confirm(summary)) return;

      const applied = [];
      const notApplied = [];
      for (const category of detected) {
        if (!tmPackageMountedRef.current) return; // event switched or screen closed; stop without touching another event
        const before = tmSyncStatusRef.current?.[category] || 0;
        await tmImportersRef.current[category](byCategory[category][0]);
        await waitForTMStateRefresh();
        const after = tmSyncStatusRef.current?.[category] || 0;
        (after > before ? applied : notApplied).push(category);
      }
      if (!tmPackageMountedRef.current) return;
      alert(
        `TM Event Package finished for ${eventName}.\n\n` +
        `Applied: ${applied.length ? applied.join(", ") : "none"}` +
        (notApplied.length ? `\nNot applied (cancelled, no changes, or blocked): ${notApplied.join(", ")}` : "")
      );
    } catch (e) {
      alert("Could not import the TM Event Package: " + (e?.message || e));
    } finally {
      if (tmPackageMountedRef.current) setTmPackageRunning(false);
    }
  };
  const setAllianceTeam = async (seed, idx, team) => {
    if (highlanderDemoLocked) { explainDemoLock(); return; }
    const cur = alliances[seed] ? [...alliances[seed]] : ["", ""];
    cur[idx] = team;
    const teams = cur;
    setAlliances((a) => ({ ...a, [seed]: teams }));
    try { await api.upsertAlliance(eventId, seed, teams.filter(Boolean).length ? teams : []); }
    catch (e) { if (!outbox.isOffline(e)) throw e; }
  };
  const clearAlliances = async () => {
    if (highlanderDemoLocked) { explainDemoLock(); return; }
    await api.clearAlliances(eventId); setAlliances({});
  };
  const reloadMatches = async () => {
    const list = await api.listMatches(eventId);
    const map = {}; for (const x of list) map[x.id] = x; setMatches(map); return map;
  };
  // VEX Events sync: reconcile published schedules, scores, rankings, and Skills results.
  const applyVexSnapshot = async (data, kind) => {
    assertEventCodeProgram(data.code,competitionProgram);
    if (!adminUnlocked || highlanderDemoLocked || isVenueMode()) throw new Error("Cloud administrator access is required.");
    const targetApi = data.division && data.divisions?.length>1 ? createDivisionApi(eventApi,eventId,Number(data.division),undefined,divisionCatalog.length>1) : api;
    if (kind === "scores") {
      const targetSession=leagueSessionId;
      const assertSession=()=>{if(eventApi.leagueSessionFor(eventId)!==targetSession)throw Error('League session changed. Reopen sync in the intended session.');};
      assertSession();
      const history=targetSession?await targetApi.listOtherSessionMatches(eventId):[];
      assertSession();
      const inputRows=data.matches||data.scores||[];
      const scheduleRows=excludeHistoricalLeagueMatches(inputRows,history);
      const scoreRows=excludeHistoricalLeagueMatches(data.scores||[],history);
      const historicalSkipped=inputRows.length-scheduleRows.length;
      let rosterUpdated=0;
      if(Array.isArray(data.teams)&&data.teams.length){
        const existing=await api.listTeams(eventId);
        const changes=planVexRosterUpdates(existing,data.teams);
        if(changes.length){await api.bulkUpsertTeams(eventId,changes);rosterUpdated=changes.length;setTeams(await api.listTeams(eventId));}
      }
      assertSession();
      if(targetApi.claimMatchingSchedule)await targetApi.claimMatchingSchedule(scoreRows);
      let fresh=await targetApi.listMatches(eventId, {strict:true});
      const changedPairings=changedSchedulePairings(fresh,scheduleRows);
      const warningScope=JSON.stringify([eventId,targetSession,data.division||divisionId]);
      const warningFingerprint=JSON.stringify(changedPairings.map(({phase,num,red,blue})=>({phase,num,red:[...red].sort(),blue:[...blue].sort()})).sort((a,b)=>`${a.phase}:${a.num}`.localeCompare(`${b.phase}:${b.num}`)));
      if(changedPairings.length && vexScheduleWarnings.current.get(warningScope)!==warningFingerprint){
        vexScheduleWarnings.current.set(warningScope,warningFingerprint);
        alert("The match schedule was regenerated. Check for mistakes.");
      } else if(!changedPairings.length) vexScheduleWarnings.current.delete(warningScope);
      const missing=planMissingVexMatches(fresh,scheduleRows,competitionProgram);
      const numbers=[...new Set(missing.flatMap(m=>[...m.red,...m.blue]))];
      if(numbers.length){const known=await api.listTeams(eventId);const absent=numbers.filter(number=>!known.some(t=>t.number===number));if(absent.length)await api.bulkUpsertTeams(eventId,absent.map(number=>({number,name:""})));}
      let added=0;
      for(const row of missing){assertSession();if(await targetApi.insertTmMatch(eventId,row))added++;}
      if(missing.length)fresh=await targetApi.listMatches(eventId,{strict:true});
      for(const row of planMatchFieldUpdates(fresh,scheduleRows)){assertSession();await targetApi.updateSyncedMatchField(eventId,row);}
      const plan=planScoreUpdates(fresh,scoreRows);
      let updated=0;for(const row of plan.updates){assertSession();updated+=await targetApi.updateExistingVexScore(eventId,row);}
      const isCurrentDivision=!data.division || Number(data.division)===divisionId || !divisionId;
      if ((data.matches||data.scores||[]).length && fresh.length) {
        const prior=await targetApi.getEventSetting(eventId,"vex_schedule_team_filter");
        if(!prior?.value?.enabled){
          const saved=await targetApi.upsertEventSetting(eventId,"vex_schedule_team_filter",{enabled:true,source:"VEX sync"},meName);
          if(isCurrentDivision)setEventSettings(prev=>({...prev,vex_schedule_team_filter:saved}));
        }
      }
      if(isCurrentDivision){await reloadMatches();if(numbers.length)setTeams(await api.listTeams(eventId));}
      return {message:`${rosterUpdated} teams added or updated · ${added} matches added · ${updated} match scores updated · ${plan.skipped + plan.updates.length-updated} unmatched or changed matches skipped.${historicalSkipped ? ` ${historicalSkipped} matches from other league sessions ignored; use a session-specific TM import if a new session repeats the same pairing.` : ""}`};
    }
    if (!["rankings","skills"].includes(kind)) throw new Error("Unsupported VEX sync category.");
    const rows = data[kind] || [];
    if (!rows.length) return;
    const numbers = [...new Set(rows.map(r => r.number))];
    const missing = numbers.filter(number => !teams.some(t => t.number === number));
    if (missing.length) await api.bulkUpsertTeams(eventId, missing.map(number => ({ number, name: "" })));
    if (kind === "rankings") {
      await targetApi.bulkUpsertRankings(eventId, rows.map(r => ({ number:r.number, rank:r.rank })));
      const saved = await targetApi.upsertEventSetting(eventId, "qualification_records", { records:Object.fromEntries(rows.map(r => [r.number, { w:r.w, l:r.l, t:r.t, wp:r.wp, ap:r.ap, sp:r.sp, avgPoints:r.avgPoints, played:r.played }])), importedAt:Date.now() });
      if(!divisionId || Number(data.division)===divisionId)setEventSettings(prev => ({ ...prev, qualification_records:saved }));

    }
    if (kind === "skills") {
      const saved = await api.upsertEventSetting(eventId, "skills_rankings", {rows,importedAt:Date.now(),source:"VEX API"},meName);
      setEventSettings(prev=>({...prev,skills_rankings:saved}));
    }
    if ((missing.length || kind === "rankings") && (!divisionId || Number(data.division)===divisionId)) setTeams(await api.listTeams(eventId));
  };
  // Live TM sync: apply snapshots to the mapped division and refresh its records.
  const applyTmApiSnapshot = async (snapshot, options) => {
    if(snapshot.program&&snapshot.program!==competitionProgram)throw Error('TM event program changed. Stop and review the matching event.');
    if(competitionProgram==='vexu')assertEventCodeProgram(snapshot.event?.code,competitionProgram);
    if (!adminUnlocked || highlanderDemoLocked || isVenueMode()) throw Error('Cloud administrator access is required.');
    const targetDivision=options.refosDivisionId ?? divisionId;
    if(targetDivision && !divisionCatalog.some(d=>Number(d.id)===targetDivision))throw Error('Choose a valid Ref OS division.');
    const targetApi=targetDivision===divisionId?api:createDivisionApi(eventApi,eventId,targetDivision,undefined,divisionCatalog.length>1);
    const message = await applyTmSnapshot(snapshot, { ...options, api:targetApi, eventId, by: meName, onScheduleRegenerated:()=>alert("The match schedule was regenerated. Check for mistakes.") });
    if(!options.checkInOnly&&options.current()){const prior=await eventApi.getEventSetting(eventId,'tm_team_divisions');await eventApi.upsertEventSetting(eventId,'tm_team_divisions',{...(prior?.value||{}),[targetDivision]:snapshot.teams.map(t=>t.number)},meName);}
    if(targetDivision!==divisionId)return message;
    if (!options.current()) return;
    if (options.checkInOnly) {
      const settings = await api.listEventSettings(eventId);
      if (options.current()) setEventSettings(settings);
      return message;
    }
    const [freshTeams, freshMatches, settings] = await Promise.all([api.listTeams(eventId), api.listMatches(eventId, { strict: true }), api.listEventSettings(eventId)]);
    if (!options.current()) return;
    setTeams(freshTeams); setMatches(Object.fromEntries(freshMatches.map(m => [m.id, m]))); setEventSettings(settings);
    return message;
  };
  const [bracketSaving, setBracketSaving] = useState(false);
  const bracketSaveLock = useRef(false);
  // Bracket corrections: invalidate dependent results when a recorded winner changes.
  const setMatchWinner = async (m, winner) => {
    if (bracketSaveLock.current) return;
    const next = m.winner === winner ? "" : winner;
    const plan = planBracketCorrection(matches, m, next, event?.finalsBestOf);
    if (plan.invalidated && !confirm(`This correction invalidates ${plan.invalidated} later match result(s). Clear those results and rebuild the affected bracket?`)) return;
    bracketSaveLock.current = true; setBracketSaving(true);
    try {
      await api.applyBracketCorrection(eventId, plan);
      await reloadMatches();
    } catch (error) {
      alert(outbox.isOffline(error) ? "You're offline — the bracket correction was not confirmed. Reconnect and refresh the bracket before trying again." : (error.message || "Bracket correction failed. Refresh before trying again."));
    } finally { bracketSaveLock.current = false; setBracketSaving(false); }
  };
  // 16-alliance single-elimination Round of 16 seeding (higher seed = red)
  const ELIM16 = [[1, 16], [8, 9], [5, 12], [4, 13], [3, 14], [6, 11], [7, 10], [2, 15]];
  const finalizeAlliances = async () => {
    if (highlanderDemoLocked) { explainDemoLock(); return; }
    const complete = ELIM16.every(([a, b]) => (alliances[a] || []).filter(Boolean).length && (alliances[b] || []).filter(Boolean).length);
    if (!complete) { alert("Every alliance (seeds 1–16) needs at least one team before finalizing."); return; }
    const existingElims = Object.values(matches).some((m) => m.phase === "r16");
    if (existingElims && !confirm("Round-of-16 matches already exist. Re-create them from the current alliances? (Existing R16 matches will be overwritten.)")) return;
    if (!confirm("Generate the Round of 16 from these 16 alliances?")) return;
    try {
      for (let i = 0; i < ELIM16.length; i++) {
        const [hi, lo] = ELIM16[i];
        await api.addMatch(eventId, {
          phase: "r16", num: i + 1,
          red: (alliances[hi] || []).filter(Boolean),
          blue: (alliances[lo] || []).filter(Boolean),
          label: `R16 ${i + 1} — A${hi} vs A${lo}`,
        });
      }
      const list = await api.listMatches(eventId);
      const map = {}; for (const x of list) map[x.id] = x; setMatches(map);
    } catch (e) {
      if (outbox.isOffline(e)) { alert("You're offline — the Round of 16 wasn't fully created. Reconnect and tap Finalize again to rebuild it."); return; }
      throw e;
    }
    setView("matches");
    alert("Round of 16 created. Open the Matches tab → Eliminations to see them. Add QF/SF/Final as each round's winners are known.");
  };
  const toggleFinalist = async (award, team) => {
    const key = `${award}::${team}`;
    const on = !finalists.has(key);
    setFinalists((cur) => { const n = new Set(cur); on ? n.add(key) : n.delete(key); return n; });
    try { await api.setShortlist(eventId, award, team, on); }
    catch (e) {
      setFinalists((cur) => { const n = new Set(cur); on ? n.delete(key) : n.add(key); return n; });
      if (outbox.isOffline(e)) alert("You're offline — reconnect to change finalists."); else throw e;
    }
  };
  const moveJudgingRank = async (award, team, direction) => {
    const forAward = noms.filter((nom) => nom.award === award);
    const counts = {};
    for (const nom of forAward) counts[nom.team] = (counts[nom.team] || 0) + 1;
    const previous = eventSettings?.judging_rank_order?.value || {};
    const preferred = Array.isArray(previous[award]) ? previous[award] : [];
    const teams = Object.keys(counts).sort((a, b) => counts[b] - counts[a] ||
      (preferred.includes(a) ? preferred.indexOf(a) : Infinity) - (preferred.includes(b) ? preferred.indexOf(b) : Infinity) ||
      a.localeCompare(b, undefined, { numeric: true }));
    const from = teams.indexOf(team);
    const to = from + direction;
    if (from < 0 || to < 0 || to >= teams.length || counts[team] !== counts[teams[to]]) return;
    [teams[from], teams[to]] = [teams[to], teams[from]];
    const next = { ...previous, [award]: teams };
    const priorSetting = eventSettings?.judging_rank_order;
    setEventSettings((cur) => ({ ...cur, judging_rank_order: { key: "judging_rank_order", value: next } }));
    try {
      const saved = await api.upsertEventSetting(eventId, "judging_rank_order", next, meName);
      setEventSettings((cur) => ({ ...cur, judging_rank_order: saved }));
    } catch (error) {
      setEventSettings((cur) => ({ ...cur, judging_rank_order: priorSetting }));
      alert(`Could not save the ranking order: ${error?.message || error}`);
    }
  };
  // Award export: fill nomination forms from the current event evidence.
  const exportNominations = async () => {
    if (!noms.length) { alert("There are no nominations to export."); return; }

    const sorted = [...noms].sort((a, b) =>
      a.award.localeCompare(b.award) ||
      a.team.localeCompare(b.team, undefined, { numeric: true }) ||
      a.createdAt - b.createdAt
    );

    try {
      const [energyBytes, sportsmanshipBytes] = await Promise.all([
        fetch("/forms/energy-award-nomination.pdf").then((r) => {
          if (!r.ok) throw new Error("Energy Award PDF template could not be loaded.");
          return r.arrayBuffer();
        }),
        fetch("/forms/sportsmanship-award-nomination.pdf").then((r) => {
          if (!r.ok) throw new Error("Sportsmanship Award PDF template could not be loaded.");
          return r.arrayBuffer();
        }),
      ]);

      const output = await PDFDocument.create();
      const font = await output.embedFont(StandardFonts.Helvetica);
      const bold = await output.embedFont(StandardFonts.HelveticaBold);

      const wrap = (text, maxWidth, size, useFont = font) => {
        const words = String(text || "").replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
        const lines = [];
        let line = "";
        for (const word of words) {
          const test = line ? `${line} ${word}` : word;
          if (useFont.widthOfTextAtSize(test, size) <= maxWidth) line = test;
          else {
            if (line) lines.push(line);
            line = word;
          }
        }
        if (line) lines.push(line);
        return lines;
      };

      const drawWrapped = (page, text, x, y, width, size = 9, lineHeight = 13, maxLines = 4) => {
        const lines = wrap(text, width, size).slice(0, maxLines);
        lines.forEach((line, i) => page.drawText(line, { x, y: y - i * lineHeight, size, font, color: rgb(0, 0, 0) }));
      };

      const fmtDate = (value) => {
        const d = new Date(value || Date.now());
        return d.toLocaleDateString([], { month: "numeric", day: "numeric", year: "numeric" });
      };

      for (let i = 0; i < sorted.length; i++) {
        const n = sorted[i];
        const isEnergy = n.award === "energy";
        const templateBytes = isEnergy ? energyBytes : sportsmanshipBytes;
        const template = await PDFDocument.load(templateBytes);
        const [page] = await output.copyPages(template, [0]);
        output.addPage(page);

        // Header fields (measured coordinates; energy/sports differ by ~1pt, negligible).
        page.drawText(String(event.name || "The Highlander Summit Signature Event"), { x: 116, y: 650, size: 9, font });
        page.drawText(fmtDate(n.createdAt), { x: 434, y: 650, size: 9, font });
        page.drawText(String(n.byFullName || n.by || ""), { x: 188, y: 625, size: 9, font });
        page.drawText(String(n.team || ""), { x: 472, y: 625, size: 9.5, font: bold });

        // Check the same observed criteria selected in Ref OS.
        const selected = new Set(n.criteria || []);
        const criteria = (AWARDS.find((a) => a.key === n.award)?.criteria || []);
        const checkYs = isEnergy
          ? [562.8, 541.7, 520.6, 499.5, 478.4, 457.3]
          : [564.2, 543.1, 522.0, 500.8];
        criteria.forEach((criterion, idx) => {
          if (!selected.has(criterion) || checkYs[idx] == null) return;
          page.drawText("X", { x: 56, y: checkYs[idx], size: 9, font: bold, color: rgb(0, 0, 0) });
        });

        // The app's reason maps to "Specific Example Observed" (answer lines are ~21pt apart).
        drawWrapped(page, n.reason || "", 42, isEnergy ? 413.5 : 457.5, 531, 9, 21, 4);

        // The app already stores a separate where/when field.
        const where = n.whereWhen || (fmtMatch(n.match) ? fmtMatch(n.match) : "");
        drawWrapped(page, where, 42, isEnergy ? 305.5 : 348.5, 531, 9, 21, 3);
      }

      const bytes = await output.save();
      const blob = new Blob([bytes], { type: "application/pdf" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `${(event.name || "vex").replace(/\W+/g, "-").toLowerCase()}-award-nominations.pdf`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      setMenu(false);
    } catch (e) {
      console.error(e);
      alert("Could not export nomination PDF: " + (e.message || e));
    }
  };
  const verifyFieldResetQuadrant = async (matchId, matchRef, quadrant) => {
    const saved = await api.verifyFieldResetQuadrant(eventId, matchId, matchRef, quadrant, meName || "Ref");
    setFieldResetChecks((cur) => [saved, ...cur.filter((x) => !(x.matchId === saved.matchId && Number(x.quadrant) === Number(saved.quadrant)))]);
    return saved;
  };

  const resetFieldResetMatch = async (matchId) => {
    await api.clearFieldResetMatch(eventId, matchId);
    setFieldResetChecks((cur) => cur.filter((x) => x.matchId !== matchId));
  };

  // Event cleanup: clear the record categories selected by the administrator.
  const clearSelected = async (sel) => {
    if (highlanderDemoLocked && (sel.violations || sel.teams || sel.schedule || sel.alliances)) { explainDemoLock(); return; }
    try {
      if (sel.violations) { await api.clearViolations(eventId); setViols(await api.listViolations(eventId)); }
      if (sel.robotPhotos || sel.teams) {
        const pending = (await outbox.loadQueue(eventId)).filter((op) => op.kind === "robot_photo");
        for (const op of pending) await outbox.cancelOp(eventId, op.id);
        const failed = (await outbox.loadFailed(eventId)).filter((item) => item.op?.kind === "robot_photo");
        for (const item of failed) await outbox.discardFailed(eventId, item.failedId);
        // League: Robot pictures alone clears only this session's pictures; clearing Teams (league-wide)
        // also clears every session's pictures, since the team records holding them are removed.
        const reset = await api.resetTeamPhotos(eventId, { allSessions: !!league && !!sel.teams });
        setTeams((cur) => cur.map((team) => ({ ...team, photoKeys: [], _pendingRobotPhotos: [] })));
        setFailedSyncItems((cur) => cur.filter((item) => item.op?.kind !== "robot_photo"));
        await refreshQueueHealth();
        await api.finishTeamPhotoCleanup(eventId, reset);
      }
      if (sel.replays) {
        const ids = fieldLog.filter((e) => e.kind === "replay").map((e) => e.id);
        for (const id of ids) await api.deleteFieldLog(id);
        setFieldLog((cur) => cur.filter((e) => e.kind !== "replay"));
      }
      if (sel.teams) { await api.clearTeams(eventId); setTeams([]); }
      if (sel.schedule) { await api.clearMatches(eventId); setMatches({}); await api.clearRankings(eventId); await api.deleteEventSetting(eventId, "qualification_records"); setEventSettings((cur) => { const next = { ...cur }; delete next.qualification_records; return next; }); setTeams((cur) => cur.map((t) => ({ ...t, rank: null }))); }
      if (sel.judging) { await api.clearJudging(eventId); await api.deleteEventSetting(eventId, "judging_rank_order"); setNoms(await api.listNominations(eventId)); setFinalists(new Set()); setEventSettings((cur) => { const next = { ...cur }; delete next.judging_rank_order; return next; }); }
      if (sel.alliances) { await api.clearAlliances(eventId); setAlliances({}); setAlliancesLoaded(true); }
      if (sel.watchlist) { await api.clearWatchNotes(eventId); setWatchNotes([]); }
      if (sel.quadrants) { await api.clearFieldResetChecks(eventId); setFieldResetChecks([]); }
    } catch (e) {
      if (outbox.isOffline(e)) { alert("You're offline — reconnect to clear."); return; }
      alert(`Could not finish clearing event data: ${e?.message || e}. Reopen Clear Data and try again. Robot picture cleanup is retried on the next reset.`);
      refresh().catch(() => {});
      return;
    }
    if (sel.teams) setOpenTeam(null);
    if (sel.schedule) setOpenMatch(null);
    if (commandCenterChildOpen) returnToCommandCenter();
    else setShowClear(false);
    setMenu(false);
  };

  // Derived views: compute counts, rule references, team records, and shared watch notes.
  const countsByTeam = useMemo(() => {
    const m = {};
    for (const v of viols) { m[v.team] = m[v.team] || { total: 0, minor: 0, major: 0, inspection: 0 }; m[v.team].total++; m[v.team][v.type]++; }
    return m;
  }, [viols]);
  const workflowRules = isAIR ? AIR_RULES : isIQ ? IQ_RULES : rules;
  const knownRules = useMemo(() => {
    const m = {};
    for (const v of viols) {
      for (const entry of ruleEntries(v)) if (entry.code && !m[entry.code]) m[entry.code] = entry.desc || "";
    }
    return m;
  }, [viols]);
  const configurationWarnings = useMemo(()=>multiConfigurationTeams(teams,robotStartRows,leagueSessionId),[teams,robotStartRows,leagueSessionId]);
  const zipTiePhotos = useMemo(()=>zipTiePhotoTeams(teams,robotStartRows,leagueSessionId),[teams,robotStartRows,leagueSessionId]);
  const teamNameMap = useMemo(() => Object.fromEntries(teams.map((t) => [t.number, t.name])), [teams]);
  const teamRankMap = useMemo(() => Object.fromEntries(teams.filter((t) => t.rank != null).map((t) => [t.number, t.rank])), [teams]);
  const rankedTeamsForAlliance = useMemo(() =>
    [...teams]
      .filter((t) => t.rank != null && Number(t.rank) > 0)
      .sort((a, b) => Number(a.rank) - Number(b.rank))
      .map((t) => t.number),
    [teams]
  );

  // VEX alliance selection behavior:
  // A higher seeded alliance may select a lower ranked team that is currently
  // listed as a future captain. Once selected, that team leaves the captain
  // pool and the remaining ranked teams shift upward automatically.
  useEffect(() => {
    if (!eventId || highlanderDemoLocked || !alliancesLoaded || !rankedTeamsForAlliance.length) return;

    // Once an R16 bracket exists, Tournament Manager is the source of truth
    // for alliance membership. Never let ranking-based captain logic rewrite
    // uploaded alliance captains or first picks.
    const hasR16Bracket = Object.values(matches).some((m) => m.phase === "r16");
    if (hasR16Bracket) return;

    const completeAllianceCount = Array.from({ length: 16 }, (_, i) => i + 1)
      .filter((seed) => (alliances[seed] || []).filter(Boolean).length >= 2).length;
    if (completeAllianceCount === 16) return;

    const selectedFirstPicks = new Set(
      Object.values(alliances)
        .map((a) => (a || [])[1])
        .filter(Boolean)
    );

    const captainPool = rankedTeamsForAlliance.filter((team) => !selectedFirstPicks.has(team));
    const next = { ...alliances };
    let changed = false;
    const updates = [];

    for (let seed = 1; seed <= 16; seed++) {
      const captain = captainPool[seed - 1] || "";
      const cur = next[seed] ? [...next[seed]] : ["", ""];
      const firstPick = cur[1] || "";
      const desired = [captain, firstPick];

      if ((cur[0] || "") !== desired[0] || (cur[1] || "") !== desired[1]) {
        next[seed] = desired;
        changed = true;
        updates.push([seed, desired]);
      }
    }

    if (!changed) return;
    setAlliances(next);

    for (const [seed, teamsForSeed] of updates) {
      api.upsertAlliance(eventId, seed, teamsForSeed.filter(Boolean)).catch((e) => {
        if (!outbox.isOffline(e)) console.error("Could not sync ranked alliance captain", e);
      });
    }
  }, [eventId, alliancesLoaded, rankedTeamsForAlliance.join("|"), Object.values(matches).map((m) => `${m.phase}:${m.num}`).join("|"), Object.values(alliances).map((a) => (a || [])[1] || "").join("|")]);

  const teamRecords = useMemo(() => {
    const rec = {};
    if (isIQ) return rec;
    const bump = (team, k) => { const x = rec[team] = rec[team] || { w: 0, l: 0, t: 0 }; x[k]++; };
    for (const m of latestTmAttempts(matches)) {
      if (m.phase !== "qual") continue; // W-L-T is the qualification record
      let result = null;
      if (m.winner === "red" || m.winner === "blue" || m.winner === "tie") result = m.winner;
      else if (m.redScore != null && m.blueScore != null) result = m.redScore > m.blueScore ? "red" : m.blueScore > m.redScore ? "blue" : "tie";
      if (!result) continue;
      for (const t of (m.red || [])) bump(t, result === "red" ? "w" : result === "blue" ? "l" : "t");
      for (const t of (m.blue || [])) bump(t, result === "blue" ? "w" : result === "red" ? "l" : "t");
    }
    return rec;
  }, [matches, isIQ]);
  const teamWatch = useMemo(() => {
    const m = {};
    for (const w of watchNotes) { (m[w.team] = m[w.team] || []).push(w); }
    for (const k in m) m[k].sort((a, b) => a.createdAt - b.createdAt);
    return m;
  }, [watchNotes]);
  const matchNums = useMemo(() => Object.keys(matches), [matches]);

  // Reports and communication: backups, announcements, countdowns, and event diagnostics.
  const backupAll = async () => {
    try { const snapshot=await collectArchive(eventId,event?.name||'Event');downloadFile(JSON.stringify(snapshot,null,2),'ref-os-event-archive.json');setMenu(false); }
    catch(error){alert(error.message||'Could not export a complete backup.');}
  };

  const sendAnnouncement = async (value) => {
    if (!adminUnlocked) throw new Error('Admin access is required.');
    const entry = await api.addFieldLog(eventId, { kind: "announcement", note: announcementPayload(value), by: meName });
    setFieldLog((prev) => [entry, ...prev.filter((e) => e.id !== entry.id)]);
  };

  const deleteAnnouncementForAll = async (id) => {
    await api.deleteFieldLog(id);
    setFieldLog((prev) => prev.filter((e) => e.id !== id));
  };

  const clearAnnouncementsForAll = async () => {
    const entries = fieldLog.filter((e) => e.kind === "announcement");
    await Promise.all(entries.map((e) => api.deleteFieldLog(e.id)));
    setFieldLog((prev) => prev.filter((e) => e.kind !== "announcement"));
  };

  const saveSharedCountdown = async (value) => {
    const saved = await api.upsertEventSetting(eventId, "event_countdown", value, meName);
    setEventSettings((cur) => ({ ...cur, event_countdown: saved }));
    if (commandCenterChildOpen) returnToCommandCenter();
    else setShowCountdownSetup(false);
  };

  const clearSharedCountdown = async () => {
    await api.deleteEventSetting(eventId, "event_countdown");
    setEventSettings((cur) => {
      const next = { ...cur };
      delete next.event_countdown;
      return next;
    });
    if (commandCenterChildOpen) returnToCommandCenter();
    else setShowCountdownSetup(false);
  };

  const exportEventReport = async () => {
    try {
      const pdf = await PDFDocument.create();
      const font = await pdf.embedFont(StandardFonts.Helvetica);
      const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
      const pageSize = [612, 792];
      let page = pdf.addPage(pageSize);
      let y = 744;

      const newPage = () => { page = pdf.addPage(pageSize); y = 744; };
      const ensure = (need = 28) => { if (y < 48 + need) newPage(); };
      const line = (text, size = 10, isBold = false, indent = 0) => {
        ensure(size + 8);
        const clean = String(text ?? "").replace(/\s+/g, " ").trim();
        const maxWidth = 530 - indent;
        const f = isBold ? bold : font;
        let s = size;
        while (s > 7 && f.widthOfTextAtSize(clean, s) > maxWidth) s -= 0.5;
        let shown = clean;
        while (shown.length > 1 && f.widthOfTextAtSize(shown, s) > maxWidth) shown = shown.slice(0, -1);
        if (shown !== clean) shown = shown.slice(0, -3) + "...";
        page.drawText(shown, { x: 41 + indent, y, size: s, font: f, color: rgb(0,0,0) });
        y -= size + 7;
      };
      const section = (title) => { ensure(36); y -= 5; line(title, 14, true); };

      line(event.name || "Ref OS Event Report", 20, true);
      line(`Generated ${new Date().toLocaleString()}`, 9);
      y -= 8;

      const matchList = Object.values(matches);
      const quals = matchList.filter((m) => (m.phase || "qual") === "qual");
      const elims = matchList.filter((m) => m.phase && m.phase !== "qual");
      const majors = viols.filter((v) => v.type === "major").length;
      const minors = viols.filter((v) => v.type === "minor").length;
      const inspections = viols.filter((v) => v.type === "inspection").length;
      const replays = fieldLog.filter((e) => e.kind === "replay").length;
      const faults = fieldLog.filter((e) => e.kind === "field_fault").length;
      const awpEntries = fieldLog.filter((e) => e.kind === "awp");
      const awpSides = awpEntries.flatMap((e) => [parseAwpSide(e.note, "Red"), parseAwpSide(e.note, "Blue")]).filter(Boolean);
      const awpMet = awpSides.filter((a) => a.met).length;
      const awpRate = awpSides.length ? Math.round(awpMet / awpSides.length * 100) : 0;

      section("Event overview");
      line(`Teams: ${teams.length}`);
      line(`Matches loaded: ${matchList.length} (${quals.length} qualifications, ${elims.length} eliminations)`);
      line(`Violations logged: ${viols.length} (${majors} major, ${minors} minor, ${inspections} inspection)`);
      line(`AWP checks saved: ${awpEntries.length} (${awpRate}% alliance success)`);
      line(`Replays: ${replays}   Field faults: ${faults}`);
      line(`Judging nominations: ${noms.length}   Finalists: ${finalists.size}`);
      line(`Alliance selections entered: ${Object.values(alliances).filter((a) => (a || []).filter(Boolean).length).length}`);

      section("AWP analytics");
      line(`Overall alliance AWP success: ${awpMet}/${awpSides.length} (${awpRate}%)`);
      for (const [label, key] of [["Pin Halves","pinsMet"],["Goals","goalsMet"],["Off perimeter","perimeterMet"],["No auton violations","noViolationsMet"]]) {
        const met = awpSides.filter((a) => a[key]).length;
        line(`${label}: ${met}/${awpSides.length} met (${awpSides.length ? Math.round(met/awpSides.length*100) : 0}%)`, 10, false, 10);
      }

      section("Field comparison");
      const fields = [...new Set(matchList.map((m) => m.field).filter(Boolean))].sort();
      if (!fields.length) line("No field assignments are loaded.");
      for (const field of fields) {
        const fm = matchList.filter((m) => m.field === field);
        const ids = new Set(fm.map((m) => m.id));
        const refs = new Set(fm.map((m) => m.phase === "qual" ? `Q${m.num}` : fmtMatch({phase:m.phase,num:m.num})));
        const vc = viols.filter((v) => (!league || (v.sessionId || league.legacySessionId) === leagueSessionId) && v.match && v.match.num != null && refs.has(v.match.phase === "qual" ? `Q${v.match.num}` : fmtMatch(v.match))).length;
        const rp = fieldLog.filter((e) => e.kind === "replay" && ((e.matchId && ids.has(e.matchId)) || (e.matchRef && refs.has(e.matchRef)))).length;
        const ff = fieldLog.filter((e) => e.kind === "field_fault" && ((e.matchId && ids.has(e.matchId)) || (e.matchRef && refs.has(e.matchRef)))).length;
        line(`${fieldDisplayName(field, fieldNames)}: ${fm.length} matches, ${vc} violations, ${rp} replays, ${ff} field faults`);
      }

      section("Violation summary");
      const ruleCounts = {};
      viols.forEach((v) => { const entries = ruleEntries(v); entries.forEach((entry) => { const k = entry.code ? fmtRule(entry.code) : "No rule"; ruleCounts[k] = (ruleCounts[k] || 0) + 1; }); });
      const rulesTop = Object.entries(ruleCounts).sort((a,b) => b[1]-a[1]);
      if (!rulesTop.length) line("No violations logged.");
      rulesTop.forEach(([rule,count]) => line(`${rule}: ${count}`, 10, false, 10));

      section("Alliance selections");
      const allianceRows = Object.entries(alliances).sort((a,b) => Number(a[0])-Number(b[0]));
      if (!allianceRows.length) line("No alliances entered.");
      allianceRows.forEach(([seed, arr]) => line(`A${seed}: ${(arr || []).filter(Boolean).join(" + ") || "Not set"}`, 10, false, 10));

      section("Judging");
      line(`Nominations recorded: ${noms.length}`);
      line(`Finalist selections: ${finalists.size}`);
      const awardCounts = {};
      noms.forEach((n) => { const k = n.award || "Unspecified"; awardCounts[k] = (awardCounts[k] || 0) + 1; });
      Object.entries(awardCounts).sort((a,b)=>b[1]-a[1]).forEach(([award,count]) => line(`${award}: ${count} nominations`, 10, false, 10));

      const bytes = await pdf.save();
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
      a.download = `${(event.name || "ref-os").replace(/\W+/g, "-").toLowerCase()}-event-report.pdf`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      setMenu(false);
    } catch (e) {
      console.error(e);
      alert("Could not generate event report: " + (e.message || e));
    }
  };

  // Violation PDF: fill the Match Anomaly Log and append rule descriptions and team summaries.
  const exportViolations = async () => {
    if (!viols.length) {
      alert("There are no violations to export.");
      return;
    }

    try {
      const response = await fetch("/forms/match-anomaly-log-blank.pdf");
      if (!response.ok) throw new Error("Match Anomaly Log template could not be loaded.");
      const rows = [...viols].sort((a, b) => a.createdAt - b.createdAt).map(violation => ({
        team: String(violation.team || "Unknown team"),
        match: fmtMatch(violation.match) || "No match recorded",
        rules: splitRuleCodes(violation.code),
        type: violation.type,
        result: TYPES[violation.type]?.label || violation.type,
        notes: violation.notes || violation.desc,
        by: violation.byFullName || violation.by || "Unknown",
      }));
      const eventName = event.name || "Current event";
      const ruleDescriptions = new Map();
      for (const violation of viols) {
        for (const { code, desc } of ruleEntries(violation)) {
          if (code && desc && !ruleDescriptions.has(code)) ruleDescriptions.set(code, desc);
        }
      }
      for (const rule of workflowRules) {
        const code = splitRuleCodes(rule.code)[0];
        if (code && rule.desc?.trim()) ruleDescriptions.set(code, rule.desc.trim());
      }
      const bytes = await buildMatchAnomalyLog({
        template: await response.arrayBuffer(),
        eventName: league?.session ? `${eventName} - ${league.session.name}` : eventName,
        rows,
        ruleDescriptions,
      });
      downloadFile(bytes, `${eventName.replace(/[^a-z0-9]+/gi, "-")}-match-anomaly-log.pdf`, "application/pdf");
      setMenu(false);
    } catch (e) {
      console.error(e);
      alert("Could not export Match Anomaly Log PDF: " + (e.message || e));
    }
  };


  const connectionHealth = !online
    ? { label: queuedWrites > 0 ? `Offline • ${queuedWrites} saved locally` : "Offline • local mode", tone: "amber", icon: "offline" }
    : syncing
      ? { label: "Ref OS Cloud • Syncing", tone: "blue", icon: "sync" }
      : cloudReachable === false
        ? { label: "Ref OS Cloud • Unavailable", tone: "red", icon: "offline" }
        : cloudReachable === null
          ? { label: "Ref OS Cloud • Checking", tone: "slate", icon: "sync" }
          : queuedWrites > 0
            ? { label: `Ref OS Cloud • ${queuedWrites} queued`, tone: "amber", icon: "sync" }
            : { label: "Ref OS Cloud • Connected", tone: "green", icon: "cloud" };

  if (!ready) return <FullPage>Loading event…</FullPage>;

  const scheduleTeams = partitionScheduledTeams(teams, matches, eventSettings?.vex_schedule_team_filter?.value?.enabled === true);
  const filteredTeams = scheduleTeams.scheduled
    .filter((t) => { const q = query.trim().toLowerCase(); return !q || t.number.toLowerCase().includes(q) || (t.name || "").toLowerCase().includes(q); })
    .sort((a, b) => a.number.localeCompare(b.number, undefined, { numeric: true, sensitivity: "base" }));

  return (
    <div data-settings-open={menu ? "true" : "false"} data-program={competitionProgram} className="refos-shell min-h-screen font-sans antialiased">
      <a className="refos-skip" href="#workspace">Skip to workspace</a>
      <header className="refos-header sticky top-0 z-20" style={brand.accentSource === "saved" ? {"--ref-header-accent":brand.accent} : undefined}>
        <div className="refos-header-inner mx-auto px-4 py-3 flex items-center gap-3">
          {(openTeam || openMatch || openRobot) ? (
            <button onClick={closeDetail} aria-label={`Back to ${openTeam ? (openMatch ? "Match" : "Teams") : openRobot ? "Robots" : "Matches"}`} className="refos-back-button refos-back-button-on-dark">
              <ChevronLeft size={22} /><span>Back</span>
            </button>
          ) : (
            <div className="refos-header-brand flex items-center gap-2 shrink-0">
              <EventLogo src={brand.logo} fallback={brand.highlander ? "/logo.svg" : "/refos-logo.svg"} alt={brand.shortName} className="h-9 w-9 object-contain" />
              <div className="leading-tight hidden sm:block">
                <div className="flex items-center gap-1.5">
                  <div className="font-bold text-[13px] text-slate-900 dark:text-slate-100">Ref-OS</div>
                  <span className="rounded-full border border-slate-200 dark:border-slate-600 bg-slate-100 dark:bg-slate-700 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">Official Release</span>
                </div>
                <div className="text-[9px] text-slate-400">Referee Operating System</div>
              </div>
            </div>
          )}
          <div className="refos-header-event flex-1 min-w-0">
            <div className="flex items-start gap-1.5 flex-wrap">
              <h1 className="font-bold tracking-tight leading-tight text-[15px] sm:text-base line-clamp-1 sm:line-clamp-2">
                {brand.hasSavedShortName
                  ? <><span className="sm:hidden">{brand.shortName}</span><span className="hidden sm:inline">{event?.name || brand.name}</span></>
                  : (event?.name || "Violation Log")}
              </h1>
              <button
                onClick={() => adminUnlocked && setShowDiagnosticReport(true)}
                title={adminUnlocked ? "Open Admin Diagnostics" : connectionHealth.label}
                className={`inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded-full shrink-0 mt-0.5 ${
                  connectionHealth.tone === "green" ? "text-emerald-700 bg-emerald-50 dark:text-emerald-300 dark:bg-emerald-900/40" :
                  connectionHealth.tone === "blue" ? "text-sky-700 bg-sky-50 dark:text-sky-300 dark:bg-sky-900/40" :
                  connectionHealth.tone === "red" ? "text-red-700 bg-red-50 dark:text-red-300 dark:bg-red-900/40" :
                  connectionHealth.tone === "amber" ? "text-amber-700 bg-amber-50 dark:text-amber-300 dark:bg-amber-900/40" :
                  "text-slate-600 bg-slate-100 dark:text-slate-300 dark:bg-slate-700/60"
                } ${adminUnlocked ? "hover:ring-1 hover:ring-white/30" : "cursor-default"}`}
              >
                {connectionHealth.icon === "cloud" ? <Cloud size={10} /> : connectionHealth.icon === "sync" ? <RefreshCw size={10} className={syncing ? "animate-spin" : ""} /> : <CloudOff size={10} />}
                <span className="hidden sm:inline">{connectionHealth.label}</span>
                <span className="sm:hidden">
                  {connectionHealth.tone === "green" ? "Online" :
                    connectionHealth.tone === "blue" ? "Syncing" :
                    connectionHealth.tone === "red" ? "Offline" :
                    connectionHealth.tone === "amber" ? `${queuedWrites} queued` : "Checking"}
                </span>
              </button>
              {venueMode && (
                <button
                  onClick={() => adminUnlocked && setShowSyncStatus(true)}
                  title={venueStatus.connected === false ? "Venue server disconnected — changes are saved on this device and will sync when it returns" : `Local Venue Server${venueStatus.pending ? ` · ${venueStatus.pending} pending` : ""}`}
                  className={`inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded-full shrink-0 mt-0.5 ${venueStatus.connected === false || venueStatus.state === "error" ? "text-red-700 bg-red-50 dark:text-red-200 dark:bg-red-900/40" : venueStatus.connected ? "text-emerald-700 bg-emerald-50 dark:text-emerald-300 dark:bg-emerald-900/40" : "text-slate-600 bg-slate-100 dark:text-slate-300 dark:bg-slate-700/60"} ${adminUnlocked ? "hover:ring-1 hover:ring-white/30" : "cursor-default"}`}>
                  <Server size={10} />
                  <span>{venueStatus.connected === false ? "Venue offline" : venueStatus.state === "error" ? "Venue error" : "Venue"}{venueStatus.pending ? ` · ${venueStatus.pending}` : ""}</span>
                </button>
              )}
            </div>
            {league && (
              <button type="button" onClick={() => league.openOverview(adminUnlocked)} title="League Overview"
                className="mt-0.5 inline-flex max-w-full items-center gap-1.5 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 px-2 py-0.5 text-[12px] font-semibold text-slate-700 dark:text-slate-200">
                <CalendarDays size={12} className="shrink-0" />
                <span className="truncate">{league.session.name}</span>
                {!league.isActiveSession && <span className="shrink-0 rounded bg-amber-400/90 px-1 text-[9px] font-bold uppercase text-slate-900">{SESSION_STATUS_LABELS[league.session.status]}</span>}
              </button>
            )}
            {isEmcee&&<EmceeStatsPreloader eventId={eventId} code={eventSettings?.vex_event?.value?.code||''} teams={teams} matches={matches} refreshSignal={emceeStatsRefresh} onRefresh={()=>setEmceeStatsRefresh(n=>n+1)}/>}
            <EventLocalClock timeZone={eventSettings?.event_timezone?.value?.zone} />
            <button onClick={() => { refresh(); doFlush(); if(isEmcee)setEmceeStatsRefresh(n=>n+1); }} className="text-[11px] text-slate-400 leading-tight mt-0.5 flex items-center gap-1 hover:text-slate-200">
              <RefreshCw size={10} className={syncing ? "animate-spin" : ""} />
              {isInspection ? `${teams.length} teams · inspection access` : `${teams.length} teams · ${viols.length} violations`} · synced {ago(syncedAt)}
            </button>
          </div>
          {!isInspection && <OnlineCluster presence={presence} onClick={openVolunteerStatus} />}
          {!isInspection && !isJudge && !isEmcee && <button onClick={() => setShowByRule(true)} title="By rule" className="p-1.5 rounded hover:bg-white/10"><BarChart3 size={18} /></button>}
          <button onClick={() => openIdentityEditor()} title="Your full name"
            className="refos-user-chip flex items-center gap-1.5 bg-white/10 hover:bg-white/20 rounded-full pl-1 pr-2.5 py-1">
            <span className="w-6 h-6 rounded-full bg-[#D7212B] text-white text-[11px] font-bold grid place-items-center">{meName ? initials(meName) : "?"}</span>
            <span className="refos-user-name text-xs font-medium max-w-[70px] truncate">{meName || "Set name"}</span>
          </button>
          <div className="relative">
            <button aria-label="Settings" onClick={() => setMenu((m) => !m)} className="p-1.5 rounded hover:bg-white/10"><Settings size={19} /></button>
            {menu && (
              <div ref={menuRef} role="region" aria-label="Event settings menu" className="refos-menu-pop absolute right-0 mt-2 w-56 overflow-y-auto overscroll-contain touch-pan-y [-webkit-overflow-scrolling:touch] bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 py-1 text-sm">
                <div className="border-b border-slate-200 p-2 dark:border-slate-700">
                  <button type="button" onClick={() => { setMenu(false); setShowLockChoice(true); }}
                    className="flex min-h-11 w-full items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 font-bold text-red-800 hover:bg-red-100 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200">
                    <LogOut size={18} aria-hidden="true" /> LOGOUT
                  </button>
                </div>
                <fieldset className="border-b border-slate-200 dark:border-slate-700 px-3 py-3">
                  <legend className="px-1 font-semibold">View mode</legend>
                  <div className="grid grid-cols-2 gap-2">{['simple','advanced'].map(mode=><label key={mode} className={`flex items-center justify-center gap-1.5 min-h-11 rounded-lg border cursor-pointer ${viewMode===mode?'bg-indigo-50 border-indigo-500 text-indigo-900 dark:bg-indigo-950 dark:text-indigo-100':'border-slate-300 dark:border-slate-600'}`}><input type="radio" name="view-mode" value={mode} checked={viewMode===mode} onChange={()=>changeViewMode(mode)}/>{mode==='simple'?'Simple':'Advanced'}</label>)}</div>
                </fieldset>
                {isInspection ? (
                  <>
                    <div className="px-4 py-2 text-[11px] uppercase tracking-wide text-slate-400 flex items-center gap-1.5"><ClipboardCheck size={12} /> Inspection</div>
                    <button onClick={() => { setMenu(false); openIdentityEditor(); }} className="w-full text-left px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-700 dark:bg-slate-900 flex items-center gap-2"><UserCircle2 size={16} /> Change name</button>
                    <button onClick={onToggleTheme} className="w-full text-left px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-700 dark:bg-slate-900 flex items-center gap-2">{theme === "dark" ? <Sun size={16} /> : <Moon size={16} />} {theme === "dark" ? "Light Mode" : "Dark Mode"}</button>
                    <button onClick={onCycleTextSize} className="w-full text-left px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-700 dark:bg-slate-900 flex items-center gap-2"><Type size={16} /> Text Size: {textScale === "large" ? "Large" : textScale === "xl" ? "Extra large" : "Normal"}</button>
                  </>
                ) : isJudge ? (
                  <>
                    <div className="px-4 py-2 text-[11px] uppercase tracking-wide text-slate-400 flex items-center gap-1.5"><Trophy size={12} /> Judge Advisor</div>
                    <button onClick={() => { setMenu(false); exportNominations(); }} className="w-full text-left px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-700 dark:bg-slate-900 flex items-center gap-2"><Download size={16} /> Export nominations</button>
                    <button onClick={() => { setMenu(false); openIdentityEditor(); }} className="w-full text-left px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-700 dark:bg-slate-900 flex items-center gap-2"><UserCircle2 size={16} /> Change name</button>
<button onClick={onToggleTheme} className="w-full text-left px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-700 dark:bg-slate-900 flex items-center gap-2">{theme === "dark" ? <Sun size={16} /> : <Moon size={16} />} {theme === "dark" ? "Light Mode" : "Dark Mode"}</button>
<button onClick={onCycleTextSize} className="w-full text-left px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-700 dark:bg-slate-900 flex items-center gap-2"><Type size={16} /> Text Size: {textScale === "large" ? "Large" : textScale === "xl" ? "Extra large" : "Normal"}</button>
                    <div className="border-t border-slate-100 my-1" />
                    <button onClick={() => { setMenu(false); setShowFieldLog(true); }} className="w-full text-left px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-700 dark:bg-slate-900 flex items-center gap-2"><Flag size={16} /> Field Log</button>
                {isAndroid && !isInstalled && <button onClick={() => { setMenu(false); installRefOS(); }} className="w-full text-left px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-700 dark:bg-slate-900 flex items-center gap-2"><Download size={16} /> Install app</button>}
                    <div className="refos-menu-section">Help &amp; Display</div>
                <button onClick={() => { setMenu(false); setShowFeatures(true); }} className="w-full text-left px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-700 dark:bg-slate-900 flex items-center gap-2"><Info size={16} /> Features &amp; Help</button>
                <div className="refos-menu-section">Access</div>
                <button onClick={togglePushNotifications} className="w-full text-left px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-700 dark:bg-slate-900 flex items-center gap-2">{pushState === "enabled" ? <Bell size={16} /> : <BellOff size={16} />} {pushState === "enabled" ? "Push alerts on" : pushState === "blocked" ? "Push alerts blocked" : "Enable push alerts"}</button>
                
                <button onClick={() => { setMenu(false); setShowHelpRequest(true); }} className="w-full text-left px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-700 dark:bg-slate-900 flex items-center gap-2"><LifeBuoy size={16} /> Request Help</button>
                <button onClick={() => { setMenu(false); setShowShare(true); }} className="w-full text-left px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-700 dark:bg-slate-900 flex items-center gap-2"><Share2 size={16} /> Invite Other Key Volunteers</button>
                  </>
                ) : isEmcee ? (
                  <>
                    <div className="px-4 py-2 text-[11px] uppercase tracking-wide text-slate-400 flex items-center gap-1.5"><Trophy size={12} /> Emcee</div>
                    <button onClick={() => { setMenu(false); openIdentityEditor(); }} className="w-full text-left px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-700 dark:bg-slate-900 flex items-center gap-2"><UserCircle2 size={16} /> Change name</button>
                    <button onClick={onToggleTheme} className="w-full text-left px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-700 dark:bg-slate-900 flex items-center gap-2">{theme === "dark" ? <Sun size={16} /> : <Moon size={16} />} {theme === "dark" ? "Light Mode" : "Dark Mode"}</button>
                    <button onClick={onCycleTextSize} className="w-full text-left px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-700 dark:bg-slate-900 flex items-center gap-2"><Type size={16} /> Text Size: {textScale === "large" ? "Large" : textScale === "xl" ? "Extra large" : "Normal"}</button>
                    {isAndroid && !isInstalled && <button onClick={() => { setMenu(false); installRefOS(); }} className="w-full text-left px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-700 dark:bg-slate-900 flex items-center gap-2"><Download size={16} /> Install app</button>}
                    <button onClick={() => { setMenu(false); setShowFeatures(true); }} className="w-full text-left px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-700 dark:bg-slate-900 flex items-center gap-2"><Info size={16} /> Features &amp; help</button>
                    <div className="refos-menu-section">Access</div>
                    <button onClick={togglePushNotifications} className="w-full text-left px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-700 dark:bg-slate-900 flex items-center gap-2">{pushState === "enabled" ? <Bell size={16} /> : <BellOff size={16} />} {pushState === "enabled" ? "Push alerts on" : pushState === "blocked" ? "Push alerts blocked" : "Enable push alerts"}</button>
                    <button onClick={() => { setMenu(false); setShowHelpRequest(true); }} className="w-full text-left px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-700 dark:bg-slate-900 flex items-center gap-2"><LifeBuoy size={16} /> Request Help</button>
                    <button onClick={() => { setMenu(false); setShowShare(true); }} className="w-full text-left px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-700 dark:bg-slate-900 flex items-center gap-2"><Share2 size={16} /> Invite Other Key Volunteers</button>
                  </>
                ) : (
                <>
                <div className="refos-menu-section">Event</div>
                {adminUnlocked && <button onClick={() => { setMenu(false); loadEventMembers(); loadAlertStats(); setShowCommandCenter(true); }} className="w-full text-left px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-700 dark:bg-slate-900 flex items-center gap-2"><BarChart3 size={16} /> Event Command Center</button>}
                <button onClick={() => { setMenu(false); setShowContactDirectory(true); }} className="w-full text-left px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-700 dark:bg-slate-900 flex items-center gap-2"><Contact size={16} /> Event Contact Directory</button>
                <button onClick={() => { setMenu(false); openVolunteerStatus(); }} className="w-full text-left px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-700 dark:bg-slate-900 flex items-center gap-2"><Users size={16} /> Key Volunteer Status</button>
                <button onClick={() => { setMenu(false); setShowFieldLog(true); }} className="w-full text-left px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-700 dark:bg-slate-900 flex items-center gap-2"><Flag size={16} /> Field Log</button>
                <button onClick={() => { setMenu(false); setShowFeatures(true); }} className="w-full text-left px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-700 dark:bg-slate-900 flex items-center gap-2"><Info size={16} /> Features &amp; help</button>
                <button onClick={onCycleTextSize} className="w-full text-left px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-700 dark:bg-slate-900 flex items-center gap-2"><Type size={16} /> Text Size: {textScale === "large" ? "Large" : textScale === "xl" ? "Extra large" : "Normal"}</button>
                <button onClick={onToggleTheme} className="w-full text-left px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-700 dark:bg-slate-900 flex items-center gap-2">{theme === "dark" ? <Sun size={16} /> : <Moon size={16} />} {theme === "dark" ? "Light Mode" : "Dark Mode"}</button>
                <div className="refos-menu-section">Access</div>
                <button onClick={togglePushNotifications} className="w-full text-left px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-700 dark:bg-slate-900 flex items-center gap-2">{pushState === "enabled" ? <Bell size={16} /> : <BellOff size={16} />} {pushState === "enabled" ? "Push alerts on" : pushState === "blocked" ? "Push alerts blocked" : "Enable push alerts"}</button>
                
                <button onClick={() => { setMenu(false); setShowHelpRequest(true); }} className="w-full text-left px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-700 dark:bg-slate-900 flex items-center gap-2"><LifeBuoy size={16} /> Request Help</button>
                <button onClick={() => { setMenu(false); setShowShare(true); }} className="w-full text-left px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-700 dark:bg-slate-900 flex items-center gap-2"><Share2 size={16} /> Invite Other Key Volunteers</button>
                <div className="border-t border-slate-100 my-1" />
                {!adminUnlocked ? (
                  <button onClick={() => { setMenu(false); pendingAdminAction.current = null; setShowAdminPassword(true); }} className="w-full text-left px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-700 dark:bg-slate-900 flex items-center gap-2"><KeyRound size={16} /> Admin Login</button>
                ) : (
                  <>
                    <div className="w-full px-4 py-2.5 flex items-center gap-2 text-emerald-700 bg-emerald-50/60"><KeyRound size={16} /> Admin mode <span className="ml-auto text-[10px] font-semibold">ACTIVE</span></div>
                    <button onClick={lockAdmin} className="w-full text-left px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-700 dark:bg-slate-900 flex items-center gap-2 text-amber-700"><KeyRound size={16} /> Lock Admin Access</button>
                  </>
                )}
                </>
                )}
              </div>
            )}
          </div>
        </div>
        {!openTeam && !openMatch && !openRobot && (() => {
          let navItems = isInspection ? [
            { k: "robots", label: isAIR ? "Drones" : "Robots", Icon: Camera },
            { k: "judging", label: "Nominations", Icon: Trophy },
            ...((isIQ || rules.length > 0) ? [{ k: "rulebook", label: "Rules", Icon: BookOpen }] : [])
          ] : isJudge ? [
            { k: "judging", label: "Nominations", Icon: Trophy },
            { k: "alliances", label: isIQ ? "Finals" : "Alliances", Icon: EliminationBracketIcon }
          ] : [
            { k: "matches", label: "Matches", Icon: ListOrdered },
            { k: "teams", label: "Teams", Icon: Users },
            ...((isIQ || rules.length > 0) ? [{ k: "rulebook", label: "Rules", Icon: BookOpen }] : []),
            { k: "robots", label: isAIR ? "Drones" : "Robots", Icon: Camera },
            ...(!isIQ ? [{ k: "alliances", label: "Alliances", Icon: EliminationBracketIcon }] : []),
            { k: "judging", label: "Nominations", Icon: Trophy },
            ...(adminUnlocked ? [{ k: "rankings", label: "Rankings", Icon: BarChart3 }] : [])
          ];
          navItems.push({ k: "lost-found", label: "Lost & Found", Icon: Flag });
          if (!isInspection && !isJudge && !isEmcee) navItems.push({k:"skills-queue",label:"Skills Queue",Icon:ListOrdered});
          navItems = visibleViewItems(navItems);
          const active = navItems.find((item) => item.k === view) || navItems[0];
          const ActiveIcon = active?.Icon || Menu;
          return (
            <>
              <nav aria-label="Main navigation" onMouseEnter={()=>setNavDismissed(false)} onFocusCapture={()=>setNavDismissed(false)} className={`refos-desktop-nav hidden sm:flex ${navDismissed ? "refos-nav-dismissed" : ""}`}>
                <div className="refos-sidebar-subtitle" aria-hidden="true">Referee Operating System</div>
                <div className="refos-sidebar-section-label" aria-hidden="true">Event Navigation</div>
                {navItems.map(({ k, label, Icon }) => (
                  <button key={k} title={label} aria-label={label} aria-current={view === k ? "page" : undefined} onClick={(event) => { setView(k); setQuery(""); window.scrollTo({top:0,left:0,behavior:"instant"}); setNavDismissed(true); if(event.detail > 0)event.currentTarget.blur(); }}
                    className={`flex items-center gap-1.5 px-3 py-2 text-sm font-medium border-b-2 -mb-px transition-colors whitespace-nowrap ${view === k ? "border-[#D7212B] text-white" : "border-transparent text-slate-400 hover:text-slate-200"}`}>
                    <Icon size={15} aria-hidden="true" /><span className="refos-nav-label">{label}</span>
                  </button>
                ))}
                <div className="refos-desktop-utilities">
                  <div className="refos-sidebar-section-label refos-sidebar-tools-label" aria-hidden="true">Event Tools</div>
                  {adminUnlocked && <button onClick={() => { loadEventMembers(); loadAlertStats(); setShowCommandCenter(true); }} title="Command Center" aria-label="Command Center" className="refos-sidebar-tool"><BarChart3 size={16} aria-hidden="true" /><span className="refos-nav-label">Command Center</span></button>}
                  {!isInspection && <button onClick={() => setShowFieldLog(true)} title="Field Log" aria-label="Field Log" className="refos-sidebar-tool"><Flag size={16} aria-hidden="true" /><span className="refos-nav-label">Field Log</span></button>}
                  {!isInspection && <button onClick={() => setShowContactDirectory(true)} title="Contacts" aria-label="Contacts" className="refos-sidebar-tool"><Contact size={16} aria-hidden="true" /><span className="refos-nav-label">Contacts</span></button>}
                </div>
                <div className="refos-sidebar-footer">
                  <span>{adminUnlocked ? (isDeveloper ? "Developer" : "Admin") : isInspection ? "Inspection" : isJudge ? "Judge Advisor" : isEmcee ? "Emcee" : role === "division_manager" ? "Division Manager" : "Referee"}</span>
                  <span>v{APP_VERSION} · Official Release</span>
                </div>
              </nav>
              <div className="sm:hidden refos-mobile-context">
                <ActiveIcon size={16} />
                <span>{active?.label || "Workspace"}</span>
              </div>
            </>
          );
        })()}
      </header>

      {pairedEventSelector}
      {divisionSelector}

      {!openTeam && !openMatch && !openRobot && !showIdentity && !logFor && !editing && (() => {
        let primary = isInspection ? [
          { k: "robots", label: isAIR ? "Drones" : "Robots", Icon: Camera },
          { k: "judging", label: "Nominations", Icon: Trophy },
          ...((isIQ || rules.length > 0) ? [{ k: "rulebook", label: "Rules", Icon: BookOpen }] : [])
        ] : isJudge ? [
          { k: "judging", label: "Nominations", Icon: Trophy },
          { k: "alliances", label: isIQ ? "Finals" : "Alliances", Icon: EliminationBracketIcon }
        ] : [
          { k: "matches", label: "Matches", Icon: ListOrdered },
          { k: "teams", label: "Teams", Icon: Users },
          ...((isIQ || rules.length > 0) ? [{ k: "rulebook", label: "Rules", Icon: BookOpen }] : []),
          { k: "robots", label: isAIR ? "Drones" : "Robots", Icon: Camera }
        ];
        primary = visibleViewItems(primary);
        return (
          <nav className="refos-mobile-bottom sm:hidden" aria-label="Mobile navigation">
            {primary.map(({ k, label, Icon }) => (
              <button key={k} aria-current={view === k ? "page" : undefined} onClick={() => { setView(k); setQuery(""); window.scrollTo({top:0,left:0,behavior:"instant"}); }}>
                <Icon size={19}/><span>{label}</span>
              </button>
            ))}
            <button aria-expanded={mobileNavOpen} onClick={() => setMobileNavOpen(true)}><Menu size={19}/><span>More</span></button>
          </nav>
        );
      })()}

      {mobileNavOpen && !openTeam && !openMatch && !openRobot && (() => {
        let navItems = isInspection ? [
          { k: "robots", label: isAIR ? "Drones" : "Robots", Icon: Camera },
          { k: "judging", label: "Nominations", Icon: Trophy },
          ...((isIQ || rules.length > 0) ? [{ k: "rulebook", label: "Rules", Icon: BookOpen }] : [])
        ] : isJudge ? [
          { k: "judging", label: "Nominations", Icon: Trophy },
          { k: "alliances", label: isIQ ? "Finals" : "Alliances", Icon: EliminationBracketIcon }
        ] : [
          { k: "teams", label: "Teams", Icon: Users },
          { k: "matches", label: "Matches", Icon: ListOrdered },
          ...((isIQ || rules.length > 0) ? [{ k: "rulebook", label: "Rules", Icon: BookOpen }] : []),
          { k: "robots", label: isAIR ? "Drones" : "Robots", Icon: Camera },
          ...(!isIQ ? [{ k: "alliances", label: "Alliances", Icon: EliminationBracketIcon }] : []),
          { k: "judging", label: "Nominations", Icon: Trophy },
          ...(adminUnlocked ? [{ k: "rankings", label: "Rankings", Icon: BarChart3 }] : [])
        ];
        return (
          <div className="fixed inset-0 z-[60] bg-black/50 sm:hidden refos-mobile-sheet-backdrop" onClick={() => setMobileNavOpen(false)}>
            <div className="absolute left-0 right-0 bottom-0 rounded-t-2xl bg-white dark:bg-slate-800 shadow-2xl overflow-hidden refos-mobile-sheet" onClick={(e) => e.stopPropagation()}>
              <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-700 flex items-center">
                <div><div className="font-bold text-slate-900 dark:text-slate-100">More sections</div><div className="text-xs text-slate-500 mt-0.5">Jump anywhere in Ref-OS</div></div>
                <button onClick={() => setMobileNavOpen(false)} className="ml-auto p-1 text-slate-500"><X size={20}/></button>
              </div>
              <div className="p-2">
                {visibleViewItems([...navItems, ...(!isInspection && !isJudge && !isEmcee ? [{k:"skills-queue",label:"Skills Queue",Icon:ListOrdered}] : []), { k: "lost-found", label: "Lost & Found", Icon: Flag }]).map(({ k, label, Icon }) => (
                  <button key={k} onClick={() => { setView(k); setQuery(""); window.scrollTo({top:0,left:0,behavior:"instant"}); setMobileNavOpen(false); }}
                    className={`w-full px-3 py-3 rounded-xl flex items-center gap-3 text-left font-semibold ${view === k ? "bg-[#0D0F32] text-white" : "text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700"}`}>
                    <Icon size={20}/>
                    <span>{label}</span>
                    {view === k && <Check size={18} className="ml-auto"/>}
                  </button>
                ))}
              </div>
            </div>
          </div>
        );
      })()}

      {adminUnlocked && pendingRoleCodeRequests.length > 0 && (
        <div className="refos-desktop-strip max-w-2xl mx-auto px-4 pt-3">
          <div className="rounded-xl border-2 border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/35 px-4 py-3 flex flex-col sm:flex-row sm:items-center gap-3">
            <KeyRound size={20} className="text-[#D7212B] shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="text-xs font-bold uppercase tracking-wide text-red-700 dark:text-red-300">Code regeneration requested</div>
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">{pendingRoleCodeRequests.map((request) => `${roleCodeLabels[request.role]} · ${request.requester}`).join("  •  ")}</div>
            </div>
            <button onClick={() => { setRequestedRoleForManager(pendingRoleCodeRequests[0].role); setShowRoleCodeManager(true); }} className="px-4 py-2 rounded-lg bg-[#D7212B] text-white text-sm font-bold shrink-0">Regenerate code</button>
          </div>
        </div>
      )}
      {myAssignment && !openTeam && !openMatch && !openRobot && (
        <div className="refos-desktop-strip max-w-2xl mx-auto px-4 pt-3">
          <button onClick={openVolunteerStatus} className="w-full rounded-xl border border-sky-300 dark:border-sky-700 bg-sky-50 dark:bg-sky-950/35 px-4 py-3 flex items-center gap-3 text-left">
            <MapPin size={20} className="text-sky-700 dark:text-sky-300 shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="text-[11px] uppercase tracking-wide font-bold text-sky-700 dark:text-sky-300">Your assignment</div>
              <div className="font-bold text-slate-900 dark:text-slate-100">{fieldDisplayName(myAssignment, fieldNames)}</div>
            </div>
            <span className="text-xs font-semibold text-sky-700 dark:text-sky-300">View crew</span>
          </button>
        </div>
      )}

      {visibleHelpRequest && (
        <div className="refos-desktop-strip max-w-2xl mx-auto px-4 pt-3">
          <div className={`rounded-xl border-2 px-4 py-3 flex flex-col sm:flex-row sm:items-center gap-3 ${visibleHelpRequest.acknowledgment ? "border-emerald-300 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/35" : "border-red-300 bg-red-50 dark:border-red-800 dark:bg-red-950/35"}`}>
            {visibleHelpRequest.acknowledgment ? <Check size={21} className="text-emerald-700 shrink-0" /> : <LifeBuoy size={21} className="text-[#D7212B] shrink-0" />}
            <div className="flex-1 min-w-0">
              <div className={`text-xs font-bold uppercase tracking-wide ${visibleHelpRequest.acknowledgment ? "text-emerald-700 dark:text-emerald-300" : "text-red-700 dark:text-red-300"}`}>{visibleHelpRequest.acknowledgment ? `Acknowledged by ${visibleHelpRequest.acknowledgment.admin}` : "Help requested"}</div>
              <div className="text-sm font-bold text-slate-900 dark:text-slate-100">{visibleHelpRequest.category || "Need an Admin"} · {fieldDisplayName(visibleHelpRequest.location, fieldNames) || "Location not provided"}</div>
              <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">Requested by {visibleHelpRequest.requester || visibleHelpRequest.by || "Volunteer"}</div>
              {visibleHelpRequest.details && <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{visibleHelpRequest.details}</div>}
            </div>
            {adminUnlocked && !visibleHelpRequest.acknowledgment && <button onClick={() => acknowledgeHelpRequest(visibleHelpRequest)} className="px-4 py-2 rounded-lg bg-[#D7212B] text-white text-sm font-bold shrink-0">Acknowledge</button>}
            {!adminUnlocked && !visibleHelpRequest.acknowledgment && <span className="text-xs font-semibold text-red-700 dark:text-red-300">Waiting for Admin</span>}
          </div>
        </div>
      )}

      {(pendingCount > 0 || !online) && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-800 text-xs">
          <div className="refos-desktop-strip max-w-2xl mx-auto px-4 py-2 flex items-center gap-2">
            {online ? <RefreshCw size={13} className="animate-spin shrink-0" /> : <CloudOff size={13} className="shrink-0" />}
            {pendingCount > 0
              ? <span>{pendingCount} {pendingCount === 1 ? "entry" : "entries"} saved on this device{online ? " — syncing now…" : " — will sync when you're back online."}</span>
              : <span>You're offline. New entries are saved here and will sync automatically when you reconnect.</span>}
          </div>
        </div>
      )}

      {eventCountdown && countdownRemaining > 0 && (
        <div className="refos-desktop-strip max-w-2xl mx-auto px-4 pt-3">
          <div className="rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950/30 px-4 py-3 flex items-center gap-3">
            <Clock size={20} className="text-indigo-700 dark:text-indigo-300 shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="text-[11px] uppercase tracking-wide font-bold text-indigo-600 dark:text-indigo-300">Event countdown</div>
              <div className="font-bold text-slate-900 dark:text-slate-100">{eventCountdown.label || "Next event milestone"}</div>
            </div>
            <div className="font-mono text-lg font-bold text-indigo-800 dark:text-indigo-200 whitespace-nowrap">{countdownText}</div>
          </div>
        </div>
      )}
      <AnnouncementInbox eventName={event?.name} entries={announcements.filter(entry => announcementForDevice(entry, api.getAnnouncementDeviceId(deviceId))).map(readAnnouncement)} isRead={isAnnouncementRead} onDismiss={acknowledgeAnnouncement}/>
      {!league && initialEvent.format !== "league" && event?.format === "league" && (() => {
        // Another device converted this Tournament into a League. Stop working in Tournament mode;
        // records saved meanwhile are placed in the League's first session by the server.
        const entryOpen = !!(logFor || editing || nominating);
        const proceed = () => onEventFormatChanged?.(event);
        if (convertNoticeDeferred && entryOpen) {
          return (
            <div role="status" className="refos-desktop-strip max-w-2xl mx-auto px-4 pt-3">
              <div className="rounded-xl border-2 border-sky-300 bg-sky-50 dark:border-sky-800 dark:bg-sky-950/40 p-3 flex flex-wrap items-center gap-2 text-sm text-sky-900 dark:text-sky-100">
                <span className="flex-1 min-w-[12rem]">This event has been converted to a League. Finish your entry, then continue.</span>
                <button type="button" onClick={proceed} className="rounded-lg bg-sky-700 px-3 py-1.5 text-xs font-bold text-white">Continue to Session 1</button>
              </div>
            </div>
          );
        }
        return (
          <div className="fixed inset-0 z-[120] bg-black/60 flex items-center justify-center p-4">
            <div role="alertdialog" aria-modal="true" aria-labelledby="converted-league-title" className="w-full max-w-sm rounded-2xl bg-white dark:bg-slate-800 p-5 shadow-2xl">
              <h2 id="converted-league-title" className="text-lg font-bold text-slate-900 dark:text-white">This event has been converted to a League.</h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Its existing matches, violations, and other records are now the first league session. Continue to keep working there.</p>
              {entryOpen && <p className="mt-2 text-sm font-semibold text-amber-700 dark:text-amber-300">You have an unsaved entry open. Finish it first, or continuing now will discard it.</p>}
              <div className="mt-4 flex flex-col gap-2">
                <button type="button" onClick={proceed} className="w-full rounded-lg bg-[#0D0F32] text-white px-4 py-2.5 font-semibold">Continue to Session 1</button>
                {entryOpen && <button type="button" onClick={() => setConvertNoticeDeferred(true)} className="w-full rounded-lg border border-slate-300 dark:border-slate-600 px-4 py-2.5 font-semibold">Finish my entry first</button>}
              </div>
            </div>
          </div>
        );
      })()}
      <main id="workspace" tabIndex={-1} className="refos-workspace mx-auto px-4 pb-28 pt-4">

        {league && !league.isActiveSession && (
          <div role="status" className="mb-4 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-100 flex flex-wrap items-center gap-2">
            <span className="flex-1 min-w-[12rem]"><b>{league.session.name}</b> is {SESSION_STATUS_LABELS[league.session.status].toLowerCase()}, not the Active session. Anything recorded here belongs to {league.session.name}.</span>
            {league.activeSession && <button type="button" onClick={league.switchToActive} className="rounded-lg bg-amber-700 px-3 py-1.5 text-xs font-bold text-white">Go to {league.activeSession.name}</button>}
          </div>
        )}
        {isDemoEvent(eventId) && <div role="status" className="mb-4 rounded-xl border border-indigo-300 bg-indigo-50 p-3 text-sm text-indigo-950 dark:border-indigo-700 dark:bg-indigo-950 dark:text-indigo-100"><b>DEMO · {isIQ?"VEX IQ Level Up":"V5 Override"}</b> · Fictional teams and sample data. Shared playground: changes are visible to other visitors. Use sample information only.</div>}
        {highlanderDemoLocked && <div role="status" className="mb-4 rounded-xl border border-indigo-300 bg-indigo-50 px-4 py-3 text-sm font-semibold text-indigo-900 dark:border-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-100">Highlander Summit demo archive: matches, alliances, and violations are read only.</div>}
        {highlanderDemoLocked && !isInspection && !isEmcee && <HighlanderPractice key={eventId} by={meName || "Demo Ref"}
          renderForm={({onSave,onClose}) => <LogModal requiredRobotPhotos={requiredRobotPhotos} practice teams={teams} viols={[]} presetTeam={openTeam || null} knownRules={knownRules} me={{name:meName || "Demo Ref"}} event={event} matches={matches} presetMatch={openMatch && matches[openMatch] ? {phase:matches[openMatch].phase,num:String(matches[openMatch].num)} : null} rules={rules} onOpenPhoto={setLightbox} fieldNames={fieldNames} onSetName={()=>{}} onSave={onSave} onClose={onClose} />}
          renderEntry={(entry,remove) => <ViolationCard key={entry.id} v={entry} showTeam canManage onDelete={remove} onOpenPhoto={setLightbox} />} />}
        {isInspection && photoRequirementsError && <p role="alert" className="mb-3 rounded-lg border border-amber-300 p-3 text-sm">{photoRequirementsError}</p>}
        {isInspection && programLookupError && <p role="alert" className="mb-3 rounded-lg border border-amber-300 p-3 text-sm">{programLookupError}</p>}
        {view==='matches' && robotStartError && <p role="status" className="mb-3 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950 dark:bg-amber-950 dark:text-amber-100">{robotStartError}</p>}
        {!openTeam && !openMatch && !openRobot && <section className="refos-page-heading" aria-label="Workspace overview">
          <div>
          {view === "awp" && <button onClick={() => { if (commandCenterChildOpen) return returnToCommandCenter(); setView("matches"); setQuery(""); }} className="refos-back-button mb-3" aria-label={commandCenterChildOpen ? "Back to Command Center" : "Back to Matches"}>
            <ChevronLeft size={18} /> Back
          </button>}
          <p className="refos-eyebrow">EVENT WORKSPACE</p><h2>{{teams: "Team overview", matches: "Match center", robots: "Robot inspection", judging: "Nominations", interviews: "Judging", rulebook: "Rule library", awp: "Autonomous history", alliances: isIQ ? "IQ Teamwork Finals" : "Alliances & bracket", rankings: "Rankings"}[view] || "Event workspace"}</h2>
          <p className="refos-description">{{teams: "Find a team. Review its history. Keep your crew informed.", matches: "Your schedule, field activity, and match details in one place.", robots: "A shared visual reference for every robot.", judging: "Capture the moments that deserve recognition.", rulebook: "Find the right rule when you need it.", awp: "Review autonomous observations across the event.", alliances: isIQ ? "Ranked partnerships, one shared score, and finals results." : "Import official alliances, then follow the bracket to the final.", rankings: "Qualification standings and Skills Challenge scores."}[view]}</p></div>
          <span className="refos-role">{adminUnlocked ? (isDeveloper ? "Developer" : "Admin") : isInspection ? "Inspection" : isJudge ? "Judge Advisor" : isEmcee ? "Emcee" : role === "division_manager" ? "Division Manager" : "Referee"}</span>
        </section>}
        {!openTeam && !openMatch && !openRobot && view === "teams" && <dl className="refos-stats">
          <div><dt>Event roster</dt><dd>{teams.length}<span> teams</span></dd></div>
          <div><dt>Match schedule</dt><dd>{Object.keys(matches).length}<span> matches</span></dd></div>
          {!isJudge && !isEmcee && <div><dt>Shared log</dt><dd>{viols.length}<span> entries</span></dd></div>}
        </dl>}
        {isDeveloper&&view==='robots'&&!openTeam&&!openMatch&&!openRobot&&<EventOperations key={`${divisionId}:${leagueSessionId||''}:${view}`} eventId={eventId} sessionId={leagueSessionId} division={divisionId} divisions={divisionCatalog} area="robots" onRows={setOperationRows} teams={teams} canManage={adminUnlocked&&!highlanderDemoLocked} canInspect={!isJudge&&!isEmcee&&!highlanderDemoLocked} canJudge={isJudge&&!highlanderDemoLocked}/> }
        {isDeveloper && view === 'matches' && <TmFieldActivity value={eventSettings?.tm_field_activity?.value} />}

        {openTeam ? (
          <TeamDetail statsEventCode={eventSettings?.vex_event?.value?.code||''} statsEventId={eventId} currentStanding={eventSettings?.qualification_records?.value?.records?.[openTeam]} team={teams.find((t) => t.number === openTeam)} viols={viols.filter((v) => v.team === openTeam)} record={isIQ ? undefined : teamRecords[openTeam]}
            onLog={highlanderDemoLocked ? undefined : () => {setLogFor(openTeam); const m=matches[openMatch];setLogMatch(m?{phase:m.phase,num:m.num}:null);}} onDeleteViolation={deleteViolation} onEditViolation={setEditing} canManageViolation={(v) => !highlanderDemoLocked && (adminUnlocked || !!currentUserId && v.byUserId === currentUserId)} onDeleteTeam={deleteTeam} canDeleteTeam={adminUnlocked && !highlanderDemoLocked} watch={teamWatch[openTeam] || []} meName={meName} onAddWatch={addWatchNote} onRemoveWatch={removeWatchNote} onOpenPhoto={setLightbox} emcee={isEmcee} />
        ) : openMatch ? (
          <MatchDetail statsEventCode={eventSettings?.vex_event?.value?.code||''} statsEventId={eventId} eventStandings={eventSettings?.qualification_records?.value?.records || {}} eventRecords={teamRecords} isAIR={isAIR} onViewTeamHistory={viewMatchTeamHistory} judgeNoteContext={!highlanderDemoLocked?{eventId,sessionId:leagueSessionId,divisionId,meName,meRole:myRole,userId:currentUserId,teams}:null} configurationWarnings={configurationWarnings} zipTiePhotos={zipTiePhotos} isIQ={isIQ} tmTimes={eventSettings?.tm_match_times?.value?.rows||[]} eventTimezone={eventSettings?.event_timezone?.value?.zone||'UTC'} tmActivity={eventSettings?.tm_field_activity?.value} match={matches[openMatch]} matches={matches} teamName={teamNameMap} teamRank={teamRankMap} teamWatch={teamWatch} viols={viols} onNav={setOpenMatch} fieldNames={fieldNames}
            fieldLog={fieldLog} fieldResetChecks={fieldResetChecks} onVerifyFieldReset={verifyFieldResetQuadrant} onResetFieldReset={resetFieldResetMatch}
            onAddField={addFieldLog} onRemoveField={removeFieldLog} meName={meName} canDelete={adminUnlocked}
            onLogTeam={highlanderDemoLocked ? undefined : (n) => { const m = matches[openMatch]; setLogFor(n); setLogMatch(m ? { phase: m.phase, num: m.num } : null); }} onOpenPhoto={setLightbox} onDeleteViolation={deleteViolation} onEditViolation={setEditing} canManageViolation={(v) => !highlanderDemoLocked && (adminUnlocked || !!currentUserId && v.byUserId === currentUserId)} emcee={isEmcee} />
        ) : openRobot ? (
          <RobotDetail isAIR={isAIR} key={`${eventId}:${leagueSessionId || ""}:${openRobot}`} eventId={eventId} sessionId={leagueSessionId} onReferenceSaved={row=>setRobotStartRows(current=>[...current.filter(item=>item.id!==row.id),row])} meName={meName} canEditAttendance={!isJudge&&!isEmcee&&!highlanderDemoLocked} requiredRobotPhotos={requiredRobotPhotos} isIQ={isIQ&&!isAIR} team={inspectionTeam(teams.find((t) => t.number === openRobot), robotStage, divisionId)} elimination={robotStage === "elimination"} onAddPhoto={(number,data,angle)=>addRobotPhoto(number,data,inspectionAngle(angle,robotStage,divisionId))} onRemovePhoto={removeRobotPhoto} onRemovePendingPhoto={removePendingRobotPhoto} onOpenPhoto={setLightbox} canTakePhotos={!isEmcee} canDeletePhotos={!isInspection && !isEmcee} />
        ) : view === "skills-queue" && !isInspection && !isJudge && !isEmcee ? (
          <SkillsQueue eventTimezone={eventSettings?.event_timezone?.value?.zone||Intl.DateTimeFormat().resolvedOptions().timeZone||"UTC"} displayOnly={new URLSearchParams(window.location.search).get("skillsDisplay")==="1"} members={eventMembers} onRefreshMembers={adminUnlocked?loadEventMembers:undefined} key={eventId} eventId={eventId} eventName={event?.name || "Current event"} meName={meName} canManage={adminUnlocked}/>
        ) : view === "lost-found" ? (
          <LostFoundBoard embedded key={eventId} eventId={eventId} eventName={event?.name || "Current event"} meName={meName} canManage={adminUnlocked}/>
        ) : view === "matches" ? (
          isIQ ? <>
            <div className="flex flex-wrap gap-2 mb-4" aria-label="IQ match categories">
              {[["qual", "Qualifications"], ["practice", "Practice"], ["final", "Finals"]].map(([phase, label]) => <button key={phase} type="button" aria-pressed={iqPhase === phase} onClick={() => setIqPhase(phase)} className={`min-h-11 flex-1 rounded-lg border px-2 text-sm font-semibold ${iqPhase === phase ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900" : "bg-white dark:bg-slate-800"}`}>{label}</button>)}
            </div>
            <IQMatches program={competitionProgram} key={`iq-matches-${eventId}-${leagueSessionId || ""}`} target={`${event?.name || "Event"}${league ? " · " + league.sessionName(leagueSessionId) : ""}`} finals={iqPhase === "final"} tiebreaks={iqTiebreaks} onSaveTiebreak={saveIqTiebreak} matches={matches} teams={teams} query={query} setQuery={setQuery} onOpen={openMatchFromList} canEdit={adminUnlocked} onImport={importIQRows} onCreateFinals={importIQRows} renderMatches={rows=><MatchList isAIR={isAIR} zipTiePhotos={zipTiePhotos} isIQ fixedTab={iqPhase} remembered={matchListState} matches={Object.fromEntries(rows.map(row=>[row.id,row]))} teamName={teamNameMap} teamRank={teamRankMap} viols={viols.filter(v => !league || (v.sessionId || league.legacySessionId) === leagueSessionId)} fieldLog={fieldLog} query={query} setQuery={setQuery} onOpen={openMatchFromList} canAdd={false} emcee={isEmcee} fieldNames={fieldNames} />} parseCSV={parseCSV} />
          </> : <MatchList isAIR={isAIR} zipTiePhotos={zipTiePhotos} remembered={matchListState} tmTimes={eventSettings?.tm_match_times?.value?.rows||[]} eventTimezone={eventSettings?.event_timezone?.value?.zone||'UTC'} tmActivity={eventSettings?.tm_field_activity?.value} matches={matches} teamName={teamNameMap} teamRank={teamRankMap} viols={viols.filter(v => !league || (v.sessionId || league.legacySessionId) === leagueSessionId)} fieldLog={fieldLog} query={query} setQuery={setQuery} onOpen={openMatchFromList} canAdd={adminUnlocked && !highlanderDemoLocked} onAddMatch={() => requireAdmin(() => setAddMatchOpen(true))} emcee={isEmcee} fieldNames={fieldNames} />
        ) : view === "robots" ? (
          <>
            <a href={`https://www.ref-os.fyi/?event=${eventId}&qrInspection=1`} target="_blank" rel="noopener noreferrer" className="mb-4 inline-flex min-h-11 items-center rounded-lg border px-4 font-semibold">Simplified Inspection</a>
            <div className="mb-4 flex gap-2" role="tablist" aria-label="Robot inspection stages">
              {[["regular","Robots"],["elimination","Elimination Inspection"]].map(([key,label])=><button key={key} role="tab" aria-selected={robotStage===key} onClick={()=>{setRobotStage(key);setQuery("");}} className={`min-h-11 rounded-lg border px-4 font-semibold ${robotStage===key?"bg-slate-900 text-white":"bg-white dark:bg-slate-800"}`}>{label}</button>)}
            </div>
            {robotStage==="elimination" && <p className="mb-4 text-sm">Take a fresh set of robot pictures for teams in the saved alliance selection. Original inspection pictures are kept separately.</p>}
            {isDeveloper && <RobotCheckIn teams={scheduleTeams.scheduled} checkIn={eventSettings?.tm_check_in?.value} onOpen={openRobotFromList} />}
            {robotStage==="elimination" && !eliminationTeams(teams,alliances).length ? <Empty title="Awaiting alliance selection" sub="Confirmed alliance teams will appear after the official alliances are saved or synced."/> : <RobotList isAIR={isAIR} followups={isDeveloper ? operationRows.filter(r=>r.kind==='inspection-followup'&&r.payload.status==='open'&&(r.session_id||null)===(leagueSessionId||null)&&(r.division_id===0||r.division_id===divisionId)) : []} requiredRobotPhotos={requiredRobotPhotos} isIQ={isIQ&&!isAIR} teams={(robotStage==="elimination"?eliminationTeams(teams,alliances):scheduleTeams.scheduled).map(team=>inspectionTeam(team,robotStage,divisionId))} query={query} setQuery={setQuery} onOpen={openRobotFromList} />}
            {robotStage==="regular" && <UnscheduledTeams teams={scheduleTeams.unscheduled} query={query} onOpen={openRobotFromList} robots />}
          </>
        ) : view === "judging" ? (
          <>
          {!isAIR && <ExcellenceEligibility teams={teams} skills={eventSettings?.skills_rankings?.value?.rows||[]}/>}
          <JudgingView judgeNoteSubmit={!highlanderDemoLocked?<><JudgeFieldNoteButton eventId={eventId} sessionId={leagueSessionId} divisionId={divisionId} meName={meName} meRole={myRole} userId={currentUserId} teams={teams} defaultContext="non_match"/><MyJudgeFieldNotes key={`${eventId}:${leagueSessionId||""}`} eventId={eventId} sessionId={leagueSessionId} userId={currentUserId} teams={teams} meName={meName} meRole={myRole}/></>:null} judgeNotes={(adminUnlocked||isJudge)?<JudgeFieldNotes contacts={eventContacts} eventName={event?.name || "Event"} sessionName={league?.sessionName(leagueSessionId) || ""} divisions={divisionCatalog} key={`${eventId}:${leagueSessionId||""}:${divisionId}`} eventId={eventId} sessionId={leagueSessionId} divisionId={divisionId}/>:null} noms={noms} viols={viols} teamName={teamNameMap} finalists={finalists} rankOrder={eventSettings?.judging_rank_order?.value || {}} canReorder={adminUnlocked} onMoveRank={moveJudgingRank} emcee={isEmcee}
            onToggleFinalist={(award, team) => (isJudge ? toggleFinalist(award, team) : requireAdmin(() => toggleFinalist(award, team)))}
            onNominate={(award) => setNominating(award || "sportsmanship")} onDeleteNom={removeNomination}
            onExport={isEmcee ? undefined : () => (isJudge ? exportNominations() : requireAdmin(exportNominations))} />
          </>
        ) : view === "rulebook" ? (
          (eventSettings?.competition_program?.value?.program || initialEvent.competitionProgram) === "air" ? <AirRules /> : (eventSettings?.competition_program?.value?.program || initialEvent.competitionProgram) === "iq" ? <IQRules /> : <RuleBook rules={rules} online={online} accent={brand.accent}
            qaUrl={officialResourcesFor(eventSettings?.rules_template?.value?.ruleset).qaUrl} />
        ) : view === "rankings" && adminUnlocked ? (
          league ? (() => {
            // League: rankings and skills are the IMPORTED snapshot of one session. Ref OS never
            // combines sessions into league standings; earlier snapshots are shown as imported.
            const snapshotId = rankingsSessionId && rankingsSessionId !== leagueSessionId && league.sessions.some((s) => s.id === rankingsSessionId) ? rankingsSessionId : leagueSessionId;
            const isCurrent = snapshotId === leagueSessionId;
            const snapshot = (key) => eventSettings?.[isCurrent ? key : api.leagueSettingKey(key, snapshotId)]?.value;
            const ranks = snapshot("rank_snapshot")?.ranks || {};
            const snapshotTeams = isCurrent ? teams : teams.map((team) => ({ ...team, rank: ranks[team.number] == null ? null : Number(ranks[team.number]) }));
            const importedAt = snapshot("rank_snapshot")?.importedAt || snapshot("skills_rankings")?.importedAt || 0;
            return (
              <>
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <label htmlFor="league-rankings-session" className="text-sm font-semibold text-slate-700 dark:text-slate-200">Session</label>
                  <select id="league-rankings-session" value={snapshotId} onChange={(e) => setRankingsSessionId(e.target.value)}
                    className="rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm">
                    {league.sessions.map((s) => <option key={s.id} value={s.id}>{s.name}{s.id === leagueSessionId ? " (current session)" : ""}</option>)}
                  </select>
                  <span className="text-xs text-slate-500 dark:text-slate-400">Imported Tournament Manager snapshot from {league.sessionName(snapshotId)}{importedAt ? ` · ${new Date(importedAt).toLocaleString()}` : " · not imported"}</span>
                </div>
                <EventRankings isAIR={isAIR} isIQ={isIQ} teams={snapshotTeams} records={isCurrent ? teamRecords : {}} importedRecords={snapshot("qualification_records")?.records || {}} skills={snapshot("skills_rankings")?.rows || []} onImportSkills={isCurrent ? () => skillsFileRef.current?.click() : null} onImportRankings={isCurrent ? () => rankingFileRef.current?.click() : null} />
              </>
            );
          })() : <EventRankings isAIR={isAIR} isIQ={isIQ} teams={teams} records={teamRecords} importedRecords={eventSettings?.qualification_records?.value?.records || {}} skills={eventSettings?.skills_rankings?.value?.rows || []} onImportSkills={() => skillsFileRef.current?.click()} onImportRankings={() => rankingFileRef.current?.click()} />
        ) : view === "awp" ? (
          isIQ ? <p>AWP is a V5 tool. IQ teamwork has no autonomous win point.</p> : <AWPHistory fieldLog={fieldLog} matches={matches} viols={viols} canSeeFieldComparison={adminUnlocked} fieldNames={fieldNames} />
        ) : view === "alliances" ? (
          isIQ ? <IQMatches program={competitionProgram} key={`iq-finals-${eventId}-${leagueSessionId || ""}`} target={`${event?.name || "Event"}${league ? " · " + league.sessionName(leagueSessionId) : ""}`} finals matches={matches} teams={teams} query={query} setQuery={setQuery} onOpen={openMatchFromList} canEdit={adminUnlocked} onImport={importIQRows} onCreateFinals={importIQRows} renderMatches={rows=><MatchList isAIR={isAIR} zipTiePhotos={zipTiePhotos} isIQ matches={Object.fromEntries(rows.map(row=>[row.id,row]))} teamName={teamNameMap} teamRank={teamRankMap} viols={viols.filter(v => !league || (v.sessionId || league.legacySessionId) === leagueSessionId)} fieldLog={fieldLog} query={query} setQuery={setQuery} onOpen={openMatchFromList} canAdd={false} emcee={isEmcee} fieldNames={fieldNames} />} parseCSV={parseCSV} /> : <AllianceSelection tmActivity={isDeveloper ? eventSettings?.tm_field_activity?.value : undefined} onOpenMatch={id => { setOpenMatch(id); setView("matches"); }} matches={matches} finalsBestOf={event?.finalsBestOf} onImport={() => allianceFileRef.current?.click()} canImport={adminUnlocked && !isJudge && !highlanderDemoLocked} canEditBracket={!bracketSaving && !isJudge && !isEmcee && !highlanderDemoLocked} onSetWinner={setMatchWinner} />
        ) : (
          <>
            {!!event?.quals && (
              <button onClick={() => requireAdmin(() => setShowEventSettings(true))} className="w-full mb-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 flex items-center gap-2 text-left hover:border-slate-300 dark:border-slate-600">
                <CalendarDays size={16} className="text-slate-400 shrink-0" />
                <span className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate flex-1">{event.name || "Event"}</span>
                <span className="text-xs text-slate-400">{event.quals} quals{event.bracket ? ` · top ${event.bracket}` : ""}</span>
                <ChevronRight size={16} className="text-slate-300" />
              </button>
            )}
            <div className="flex gap-2 mb-4">
              <div className="relative flex-1">
                <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search teams by number or name" placeholder="Search team #"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-slate-300" />
              </div>
              <button onClick={() => setShowTeamScanner(true)} className="px-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 dark:bg-slate-900 flex items-center gap-1 text-sm font-medium"><Camera size={17} /> Scan</button>
              {!isEmcee && <button onClick={() => setAddTeam(true)} className="px-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 dark:bg-slate-900 flex items-center gap-1 text-sm font-medium"><Plus size={17} /> Team</button>}
            </div>
            {filteredTeams.length === 0 ? (
              <Empty title={teams.length ? "No matches" : "No teams yet"} sub={teams.length ? "Try a different team number." : "Add a team, or just log a violation and the team is created for you."} />
            ) : (
              <ul className="refos-team-list space-y-2">
                {filteredTeams.map((t) => {
                  const c = countsByTeam[t.number] || { total: 0 };
                  return (
                    <li key={t.number}>
                      <button onClick={() => openTeamFromList(t.number)} className="w-full text-left bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-3 flex items-center gap-3 hover:border-slate-300 dark:border-slate-600 hover:shadow-sm transition">
                        <span className="font-mono font-bold text-lg text-slate-900 dark:text-slate-100">{t.number}</span>
                        {divisionCatalog.filter(d=>(eventSettings?.tm_team_divisions?.value?.[d.id]||[]).includes(t.number)).map(d=><span key={d.id} className="rounded border px-2 py-0.5 text-xs">{d.name}</span>)}
                        {t.rank != null && <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-200 dark:border-indigo-800 text-xs font-bold shrink-0">Rank {t.rank}</span>}
                        {!isEmcee && teamWatch[t.number]?.length > 0 && <span title={teamWatch[t.number].map((w) => `${w.by || "Ref"}: ${w.note}`).join("\n")} className="inline-flex items-center gap-1 text-amber-600 text-xs font-semibold shrink-0"><Star size={15} fill="currentColor" /> WATCH{teamWatch[t.number].length > 1 ? ` ${teamWatch[t.number].length}` : ""}</span>}
                        {t.name && <span className="text-sm text-slate-500 dark:text-slate-400 truncate flex-1">{t.name}</span>}
                        <div className="flex items-center gap-1.5 ml-auto">
                          {isEmcee ? (() => { const r = teamRecords[t.number]; return (r && (r.w || r.l || r.t)) ? <span className="font-mono text-xs font-semibold text-slate-600 dark:text-slate-300 tabular-nums">{r.w}-{r.l}-{r.t}</span> : <span className="text-xs text-slate-300">—</span>; })() : (<>
                          {ORDER.map((ty) => c[ty] ? (
                            <span key={ty} className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-xs font-semibold border ${TYPES[ty].badge}`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${TYPES[ty].dot}`} />{c[ty]}</span>) : null)}
                          {!c.total && <span className="text-xs text-slate-300">clean</span>}
                          </>)}
                          <ChevronRight size={16} className="text-slate-300" />
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </>
        )}
        {view === "teams" && !openTeam && !openMatch && !openRobot && <UnscheduledTeams teams={scheduleTeams.unscheduled} query={query} onOpen={openTeamFromList} />}
        <div ref={workspaceFooterRef} className="flex flex-col items-center gap-2 mt-10 pb-2">
          <img src={isHighlander ? "/logo.svg" : "/refos-logo.svg"} alt={isHighlander ? "Highlander Summit" : "Ref OS"} className="h-10 w-10 object-contain opacity-90" />
          <p className="text-center text-xs text-slate-400">
            Made by Maharshi Patel ·{" "}
            <a href="https://www.instagram.com/mpatel_ref/" target="_blank" rel="noopener noreferrer" className="text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:text-slate-200 underline">@mpatel_ref</a>{" · "}v{APP_VERSION} · Official Release
          </p>
        </div>
      </main>

      {!highlanderDemoLocked && !isInspection && !footerVisible && !openTeam && !openMatch && !openRobot && view !== "judging" && view !== "interviews" && view !== "matches" && !isEmcee && (
        <button onClick={() => setLogFor("")} className="refos-log-fab fixed bottom-[calc(76px+env(safe-area-inset-bottom))] sm:bottom-5 left-1/2 -translate-x-1/2 z-50 sm:z-20 bg-[#D7212B] text-white px-5 py-3.5 rounded-full shadow-xl flex items-center gap-2 font-semibold hover:bg-[#B42024] active:scale-95 transition">
          <Plus size={20} /> Log violation
        </button>
      )}

      {showTeamScanner && <TeamScanner
        teams={teams}
        onDetected={(number) => { setShowTeamScanner(false); openTeamFromList(number); }}
        onClose={() => setShowTeamScanner(false)}
      />}
      {logFor !== null && (
        <LogModal preferSkills={role === "ref" && !adminUnlocked && refereeAssignment === "skills"} requiredRobotPhotos={requiredRobotPhotos} isIQ={isIQ} teams={teams} viols={viols} presetTeam={logFor || null} knownRules={knownRules} me={{ name: meName }} lastMatch={lastMatch} event={{...event,competitionProgram}} matches={matches} presetMatch={logMatch} rules={workflowRules} onOpenPhoto={setLightbox} fieldNames={fieldNames}
          onSetName={() => openIdentityEditor()} onClose={() => { setLogFor(null); setLogMatch(null); }}
          onSave={async (form) => { const team = await upsertTeam(form.team || form.newNumber, form.newName); await saveViolation({ ...form, team }); resetViewport(); setLogFor(null); setLogMatch(null); }} />
      )}
      {editing && (
        <LogModal requiredRobotPhotos={requiredRobotPhotos} isIQ={isIQ} teams={teams} viols={viols} presetTeam={editing.team} knownRules={knownRules} me={{ name: meName }} lastMatch={lastMatch} event={{...event,competitionProgram}} matches={matches} rules={workflowRules} onOpenPhoto={setLightbox} edit={editing} fieldNames={fieldNames}
          onSetName={() => openIdentityEditor()} onClose={() => setEditing(null)}
          onSave={async (form) => {
            const team = await upsertTeam(form.team || form.newNumber, form.newName);
            const [first, ...additional] = form.ruleGroups?.length ? form.ruleGroups : [{ type: form.type, code: form.code, desc: form.desc }];
            await editViolation(editing, { ...form, ...first, team });
            if (additional.length) await saveViolation({ ...form, team, ruleGroups: additional, photos: form.photos || [] });
            resetViewport();setEditing(null);
          }} />
      )}
      {nominating && (
        <NominateModal teams={teams} presetAward={nominating} me={{ name: meName }} lastMatch={lastMatch} event={event} matches={matches}
          onSetName={() => openIdentityEditor()} onClose={() => setNominating(null)}
          onSave={async (form) => { const team = await upsertTeam(form.team || form.newNumber, form.newName); await addNomination({ ...form, team }); setNominating(null); }} />
      )}
      {addTeam && <AddTeamModal onClose={() => setAddTeam(false)} onSave={async (num, name) => { await upsertTeam(num, name); setAddTeam(false); }} />}
      {showIdentity && <IdentityModal refereeRequired={role === "ref" && !adminUnlocked} me={{ nickname: meName, fullName: meFullName, phone: mePhone, refereeAssignment }} onSave={async (identity) => { await onEditName(identity); setShowIdentity(false); }} onClose={() => setShowIdentity(false)} />}
      {showHelpRequest && <HelpRequestModal fieldLocations={fieldLocations} fieldNames={fieldNames} onSend={sendHelpRequest} onClose={() => setShowHelpRequest(false)} />}
      {showNotificationPreferences && createPortal(
        <div className="fixed inset-0 z-[90] bg-black/45 flex items-end sm:items-center justify-center" onClick={() => setShowNotificationPreferences(false)}>
          <div className="w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl bg-white dark:bg-slate-800 shadow-2xl overflow-hidden" onClick={(event) => event.stopPropagation()}>
            <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <div>
                <h2 className="font-bold text-slate-900 dark:text-slate-100">Alert delivery</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">How new help and access code requests notify Admins.</p>
              </div>
              <button onClick={() => setShowNotificationPreferences(false)} aria-label="Close" className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-100"><X size={22} /></button>
            </div>
            <div className="p-4 space-y-2" style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}>
              <div className="w-full rounded-xl border border-blue-500 bg-blue-50 dark:border-blue-400 dark:bg-blue-950/30 p-4 flex items-center gap-3">
                <Bell size={18} className="text-blue-600 shrink-0" />
                <span className="min-w-0 flex-1"><span className="block font-bold text-slate-900 dark:text-slate-100">Push notifications</span><span className="block text-xs text-slate-500 dark:text-slate-400 mt-0.5">Help and access code requests alert subscribed Admin devices and watches by push.</span></span>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
      {showClear && <ClearModal leagueSessionName={league?.session?.name || ""} protectedKeys={highlanderDemoLocked ? ["violations", "teams", "schedule", "alliances"] : []} counts={{ violations: viols.length, robotPhotos: teams.reduce((total, team) => total + (team.photoKeys || []).length + (team._pendingRobotPhotos || []).length, 0), teams: teams.length, schedule: Object.keys(matches).length, replays: fieldLog.filter((e) => e.kind === "replay").length, judging: noms.length, alliances: Object.values(alliances).filter((a) => (a || []).filter(Boolean).length).length, watchlist: watchNotes.length, quadrantChecks: fieldResetChecks.length }} onClear={clearSelected} onClose={() => commandCenterChildOpen ? returnToCommandCenter() : setShowClear(false)} />}
      {showOnline && (
        <div role="dialog" aria-modal="true" aria-labelledby="volunteer-status-title" className="fixed inset-0 z-[70] bg-black/40 flex items-end sm:items-center justify-center" style={{ paddingTop: "env(safe-area-inset-top)" }} onClick={() => setShowOnline(false)}>
          <div className="bg-white dark:bg-slate-800 w-full max-h-[calc(100dvh-env(safe-area-inset-top))] sm:max-w-md sm:max-h-[90vh] sm:rounded-2xl rounded-t-2xl flex flex-col overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="px-4 py-3 flex items-center justify-between border-b border-slate-200 dark:border-slate-700 shrink-0 bg-white dark:bg-slate-800">
              <h2 id="volunteer-status-title" className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2"><Users size={18} /> Key Volunteer Status</h2>
              <button type="button" aria-label="Close volunteer status" onClick={() => setShowOnline(false)} className="min-h-[44px] min-w-[44px] grid place-items-center rounded-lg text-slate-600 dark:text-slate-300"><X size={22} /></button>
            </div>
            <div className="p-4 flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y"><OnlineList isDeveloper={isDeveloper} fieldLocations={fieldLocations} presence={presence} roster={refRoster} meName={meName} onRemove={adminUnlocked ? removeRef : undefined} eventMembers={eventMembers} onSetAdmin={adminUnlocked ? setVolunteerAdmin : undefined} assignments={volunteerAssignments} onSetAssignment={adminUnlocked ? setVolunteerAssignment : undefined} fieldNames={fieldNames} /></div>
            <div className="shrink-0 border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-3" style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}>
              <button type="button" onClick={() => setShowOnline(false)} className="w-full min-h-[44px] rounded-xl bg-[#0D0F32] px-4 py-3 font-semibold text-white">Close</button>
            </div>
          </div>
        </div>
      )}
      {showByRule && (
        <div className="fixed inset-0 z-50 bg-slate-50 dark:bg-slate-900 flex flex-col font-sans">
          <div className="px-3 py-3 border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 flex items-center gap-2 shrink-0">
            <button onClick={() => setShowByRule(false)} className="refos-back-button"><ChevronLeft size={22} /> Back</button>
            <h2 className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2"><BarChart3 size={18} /> Violations by rule</h2>
            <button type="button" onClick={exportViolations} disabled={!viols.length}
              className="ml-auto inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-900 disabled:opacity-50 dark:border-slate-600 dark:text-slate-100">
              <Download size={16} aria-hidden="true" /> Export PDF
            </button>
          </div>
          <div className="flex-1 overflow-y-auto">
            <div className="max-w-4xl mx-auto px-4 py-5">
              <p className="mb-4 text-sm text-slate-600 dark:text-slate-300">{event.name}{league?.session ? ` · ${league.session.name}` : ""}</p>
              <ByRule viols={viols} rulebook={workflowRules} />
            </div>
          </div>
        </div>
      )}
      {showTMSync && (
        <TMSyncCenter isIQ={isIQ}
          protectedKeys={highlanderDemoLocked ? ["matches", "alliances", "scores"] : []}
          onClose={() => commandCenterChildOpen ? returnToCommandCenter() : setShowTMSync(false)}
          onConnectApi={adminUnlocked && !highlanderDemoLocked && !isVenueMode() ? () => { setShowTMSync(false); setShowTmApiSync(true); } : null}
          onImportTeams={() => teamFileRef.current?.click()}
          onImportMatches={() => matchFileRef.current?.click()}
          onImportRankings={() => rankingFileRef.current?.click()}
          onImportSkills={() => skillsFileRef.current?.click()}
          onImportAlliances={() => allianceFileRef.current?.click()}
          onImportScores={() => scoreFileRef.current?.click()}
          onImportPackage={isIQ ? null : () => tmPackageFileRef.current?.click()}
          packageRunning={tmPackageRunning}
          leagueImport={league ? {
            leagueName: league.eventName,
            sessions: league.sessions,
            currentId: leagueSessionId,
            activeId: league.activeSession?.id || "",
            canChoose: adminUnlocked,
            onChange: (id) => {
              if (id === leagueSessionId) return;
              const target = league.sessions.find((s) => s.id === id);
              if (!target || !confirm(`Import into ${target.name}?\n\nThis device will switch to ${target.name}, then reopen the Sync Center.`)) return;
              try { sessionStorage.setItem("refosOpenTMSync", "1"); } catch {}
              league.switchSession(id);
            },
          } : null}
          stats={{
            teams: teams.length,
            matches: Object.keys(matches).length,
            ranked: teams.filter((t) => t.rank != null).length,
            skills: eventSettings?.skills_rankings?.value?.rows?.length || 0,
            alliances: Object.values(alliances).filter((a) => (a || []).filter(Boolean).length >= 2).length,
            scored: Object.values(matches).filter((m) => m.redScore != null && m.blueScore != null).length,
          }}
          syncStatus={tmSyncStatus}
        />
      )}
      <AutoEventDates api={eventApi} eventId={eventId} details={eventSettings?.vex_event?.value} enabled={adminUnlocked&&!isVenueMode()} expectedProgram={competitionProgram} onSaved={row=>{rememberSettingWrite(row);setEventSettings(previous=>({...previous,vex_event:row}));}}/>
      <AutoEventTimezone expectedProgram={competitionProgram} api={eventApi} eventId={eventId} details={eventSettings?.vex_event?.value} saved={eventSettings?.event_timezone} enabled={adminUnlocked&&!isVenueMode()} by={meName} onSaved={row=>{rememberSettingWrite(row);setEventSettings(previous=>({...previous,event_timezone:row}));}}/>
      <EventTmSyncRegistration config={{program:competitionProgram,enabled:adminUnlocked && !highlanderDemoLocked && !isVenueMode(),
eventId,
target:`${event?.name || 'Current event'}${league ? ' · ' + league.sessionName(leagueSessionId) : ''}`,
robotsActive:view === 'robots',
expectedCode:eventSettings?.vex_event?.value?.code || '',
onDiscoverDivisions:onDiscoverTmDivisions,
refosDivisions:divisionCatalog,
refosDivisionId:divisionId,
savedDivisionMappings:eventSettings?.tm_division_mappings?.value || {},
onSaveDivisionMapping:async(id,name)=>{if(!divisionId||!name)return;if(Object.entries(eventSettings?.tm_division_mappings?.value||{}).some(([local,mapping])=>Number(local)!==divisionId&&Number(mapping.id)===id))throw Error('This TM division is already mapped to another Ref OS division.');const saved=await api.upsertEventSetting(eventId,'tm_division_mappings',{...(eventSettings?.tm_division_mappings?.value||{}),[divisionId]:{id,name}},meName);setEventSettings(prev=>({...prev,tm_division_mappings:saved}));},
onFetch:async settings => {const data=await api.getTmSnapshot(eventId, settings);if(competitionProgram==='vexu')assertEventCodeProgram(data.event?.code,competitionProgram);return data;},
onApply:applyTmApiSnapshot,
onActivity:api.getTmFieldActivity,
onDisconnect:(id, pairing) => api.getTmFieldActivity(id, pairing, true),
onPublishActivity:async (value, current, targetDivision=divisionId) => { if (!current()) return; if(targetDivision&&!divisionCatalog.some(d=>Number(d.id)===targetDivision))throw Error('Invalid Ref OS division.');const targetApi=targetDivision===divisionId?api:createDivisionApi(eventApi,eventId,targetDivision,undefined,divisionCatalog.length>1);const previous = await targetApi.getEventSetting(eventId,'tm_match_timing');
const capturedMatches = await targetApi.listMatches(eventId,{strict:true});
if(!current())return;
const timing = mergeTmTiming({timing:previous?.value?.rows || []},value,capturedMatches);
let timingRow=previous;
if(JSON.stringify(timing)!==JSON.stringify(previous?.value?.rows || []))timingRow=await targetApi.upsertEventSetting(eventId,'tm_match_timing',{rows:timing},meName);
if(!current())return;
const compact={...value,fieldSets:(value.fieldSets||[]).map(set=>({...set,fields:(set.fields||[]).map(({timingHistory,...field})=>field)}))};
const row = await targetApi.upsertEventSetting(eventId, 'tm_field_activity', compact, meName); if (current()&&targetDivision===divisionId) setEventSettings(prev => ({ ...prev, tm_field_activity: row, ...(timingRow?{tm_match_timing:timingRow}:{}) })); },
      }}/>

      <input ref={matchFileRef} type="file" accept=".csv,.json,text/csv,application/json" className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; importMatchesFile(f); }} />
      <input ref={teamFileRef} type="file" accept=".csv,.json,text/csv,application/json" className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; importTeamsFile(f); }} />
      <input ref={scoreFileRef} type="file" accept=".csv,.json,text/csv,application/json" className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; importScoresFile(f); }} />
      <input ref={rankingFileRef} type="file" accept=".csv,.json,text/csv,application/json" className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; importRankingsFile(f); }} />
      <input ref={ruleImportRef} type="file" accept=".csv,text/csv" className="hidden"
        onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ""; importRulesFile(file); }} />
      <input ref={skillsFileRef} type="file" accept=".csv,.json,text/csv,application/json" className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; importSkillsFile(f); }} />
      {showSyncStatus && adminUnlocked && <SyncStatusModal eventId={eventId} eventName={event?.name} onClose={() => setShowSyncStatus(false)} />}
      {showLockChoice && <LockDeviceModal eventName={event?.name} busy={lockBusy}
        onRefereePortal={REFEREE_PORTAL_ENABLED && canReturnToRefereePortal ? () => runLock(returnToRefereePortal) : undefined}
        onMainScreen={() => runLock(onLock)}
        onEventMainPage={() => runLock(onLockToEventLogin)}
        onCancel={() => { if (!lockBusy) setShowLockChoice(false); }} />}
      {importPreview && <ImportPreviewModal preview={importPreview}
        onImport={() => { const p = importPreview; setImportPreview(null); p.resolve(true); }}
        onCancel={() => { const p = importPreview; setImportPreview(null); p.resolve(false); }} />}
      {importing && (
        <div className="fixed inset-0 z-[60] bg-black/50 flex items-center justify-center p-6">
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 w-full max-w-xs shadow-xl">
            <div className="flex items-center gap-2 mb-3">
              <RefreshCw size={18} className="text-[#D7212B] animate-spin" />
              <span className="font-semibold text-slate-900 dark:text-slate-100">{importing.label}</span>
            </div>
            <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
              {importing.total > 0
                ? <div className="h-full bg-[#D7212B] transition-all duration-150" style={{ width: `${Math.round((importing.done / importing.total) * 100)}%` }} />
                : <div className="h-full w-full bg-[#D7212B] animate-pulse" />}
            </div>
            <div className="text-xs text-slate-400 mt-2">
              {importing.total > 0 ? `${importing.done} of ${importing.total}` : "Working… please keep this screen open."}
            </div>
          </div>
        </div>
      )}
      <input ref={allianceFileRef} type="file" accept=".csv,.json,text/csv,application/json" className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; importAlliancesFile(f); }} />
      <input ref={tmPackageFileRef} type="file" multiple accept=".csv,.json,text/csv,application/json" className="hidden"
        onChange={(e) => { const files = Array.from(e.target.files || []); e.target.value = ""; importTMSyncPackage(files); }} />
      {addMatchOpen && !highlanderDemoLocked && <AddMatchModal teams={teams} onSave={addElimMatch} onClose={() => setAddMatchOpen(false)} />}
      {showFieldLog && (
        <div className="fixed inset-0 z-50 bg-slate-50 dark:bg-slate-900 flex flex-col font-sans">
          <div className="px-3 py-3 border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 flex items-center gap-2 shrink-0">
            <button onClick={() => setShowFieldLog(false)} className="refos-back-button"><ChevronLeft size={22} /> Back</button>
            <h2 className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2"><Flag size={18} /> Field log</h2>
          </div>
          <div className="flex-1 overflow-y-auto"><div className="max-w-2xl mx-auto px-4 py-4">
            <FieldLogView entries={fieldLog.filter((e) => !["announcement","event_countdown","contact_directory","volunteer_contact","system_test","sync_probe","sync_ack","role_access_codes","role_code_request","role_code_update","help_request","help_ack","feedback"].includes(e.kind))} onAdd={addFieldLog} onRemove={removeFieldLog} meName={meName} canDelete={adminUnlocked} fieldNames={fieldNames} />
          </div></div>
        </div>
      )}
      {showPreEventTest && adminUnlocked && <PreEventSystemTest eventId={eventId} adminUnlocked={adminUnlocked}
        onClose={() => commandCenterChildOpen ? returnToCommandCenter() : setShowPreEventTest(false)} onComplete={setLastSystemTest} />}
      {showTwoDeviceSyncTest && adminUnlocked && <TwoDeviceSyncTest fieldLog={fieldLog} deviceId={deviceId} meName={meName}
        onAdd={addFieldLog} onRemove={removeFieldLog} onClose={() => commandCenterChildOpen ? returnToCommandCenter() : setShowTwoDeviceSyncTest(false)} />}
      {showDiagnosticReport && adminUnlocked && <EventDiagnosticReport event={event} eventId={eventId} teams={teams} matches={matches}
        viols={viols} rules={rules} fieldLog={fieldLog} presence={presence} roster={refRoster} contacts={eventContacts}
        countdown={eventCountdown} tmSyncStatus={tmSyncStatus} online={online} pendingCount={pendingCount}
        queuedWrites={queuedWrites} failedSyncCount={failedSyncItems.length} cloudReachable={cloudReachable}
        lastCloudError={lastCloudError} syncedAt={syncedAt} syncing={syncing}
        lastSystemTest={lastSystemTest} onClose={() => commandCenterChildOpen ? returnToCommandCenter() : setShowDiagnosticReport(false)} />}
      {showRoleCodeManager && adminUnlocked && <EventAccessManager eventId={eventId} onClose={() => { setRequestedRoleForManager(""); commandCenterChildOpen ? returnToCommandCenter() : setShowRoleCodeManager(false); }} />}
      {showContactDirectory && <EventContactDirectory contacts={eventContacts} canEdit={adminUnlocked}
        onSave={saveEventContacts} onClose={() => commandCenterChildOpen ? returnToCommandCenter() : setShowContactDirectory(false)} />}
      {showCountdownSetup && adminUnlocked && <CountdownSetupModal current={eventCountdown}
        onSave={saveSharedCountdown}
        onClear={clearSharedCountdown}
        onClose={() => commandCenterChildOpen ? returnToCommandCenter() : setShowCountdownSetup(false)} />}
      {showEventManagement && adminUnlocked && <EventManagementModal event={event} eventId={eventId} brand={brand} roleLabel={myRole} isProtected={eventProtected}
        onArchive={archiveCurrentEvent}
        onClose={() => commandCenterChildOpen ? returnToCommandCenter() : setShowEventManagement(false)} />}
      {showEventSettings && adminUnlocked && <EventSettingsModal scheduleAccess={eventSettings?.public_schedule_access?.value?.enabled !== false} isDeveloper={isDeveloper} signatureEvent={eventSettings?.signature_event?.value?.enabled === true} divisions={divisionCatalog} divisionId={divisionId} savedLocation={eventSettings?.event_location?.value} importedLocation={eventSettings?.vex_event?.value} competitionProgram={competitionProgram} eventTimezone={eventSettings?.event_timezone?.value?.zone||''} fieldCount={configuredFieldCount} scheduleFields={scheduleFields} event={event} brand={brand} fieldNames={fieldNames} requiredRobotPhotos={requiredRobotPhotos}
        eventFormat={league || event?.format === "league" ? "league" : "tournament"}
        canConvertToLeague={!league && !isHighlander && event?.format !== "league"}
        onConvertToLeague={() => setShowConvertLeague(true)}
        onSave={saveEventSettings}
        onClose={() => commandCenterChildOpen ? returnToCommandCenter() : setShowEventSettings(false)} />}
      {showConvertLeague && adminUnlocked && !league && !isHighlander && (
        <ConvertToLeagueModal eventId={eventId} eventName={event?.name || ""}
          onClose={() => setShowConvertLeague(false)}
          onConverted={() => {
            // Open the League Overview once the workspace reloads as a League.
            try { sessionStorage.setItem("refosOpenLeagueOverview", eventId); } catch {}
            setShowConvertLeague(false);
            setShowEventSettings(false);
            onEventFormatChanged?.({ ...event, format: "league" });
          }} />
      )}
      {showOfflineTest && adminUnlocked && <OfflineReadinessModal onClose={() => commandCenterChildOpen ? returnToCommandCenter() : setShowOfflineTest(false)} />}
      {showEventQr && adminUnlocked && <React.Suspense fallback={<p>Opening event QR...</p>}><EventOnboardingQr eventId={eventId} eventName={event?.name || "Event"} onClose={()=>{setShowEventQr(false);returnToCommandCenter();}}/></React.Suspense>}
      {showStaffForms && adminUnlocked && <React.Suspense fallback={<p>Opening staff QR tool…</p>}><StaffSubmissionQr eventId={eventId} sessionId={leagueSessionId||null} onClose={()=>{setShowStaffForms(false);returnToCommandCenter();}}/></React.Suspense>}
      {showCommandCenter && adminUnlocked && <CommandCenter vexEventCode={eventSettings?.vex_event?.value?.code || event?.vexEventCode} tmActivity={{...eventSettings?.tm_field_activity?.value,timing:eventSettings?.tm_match_timing?.value?.rows || []}} tmTimes={eventSettings?.tm_match_times?.value?.rows || []} eventTimezone={eventSettings?.event_timezone?.value?.zone || "UTC"} radioData={eventSettings.event_radios?.value} onSaveRadios={saveRadios} group={commandCenterGroup} onGroupChange={setCommandCenterGroup} extraTools={<EventArchiveTools eventId={eventId} eventName={event?.name||'Event'} divisions={divisionCatalog} isLeague={Boolean(league)}/>} readinessTools={<OfflineEventTools eventId={eventId} sessionId={leagueSessionId} division={divisionId} teams={teams} matches={matches} failed={failedSyncItems} onRetry={retryFailedSync}/>} matches={matches} viols={viols} fieldLog={fieldLog} presence={presence} roster={refRoster}
        eventMembers={eventMembers} meName={meName} onSetAdmin={setVolunteerAdmin}
        alertStats={alertStats} alertStatsLoading={alertStatsLoading} onRefreshAlertStats={loadAlertStats} onResetAlertStats={resetAlertStats}
        alertDeliveryLabel={notificationDeliveryLabel}
        onAlertDelivery={undefined}
        failedSyncItems={failedSyncItems} onRetryFailedSync={retryFailedSync} onDiscardFailedSync={discardFailedSync}
        countdown={eventCountdown} countdownText={countdownText}
        onCountdown={() => openCommandCenterTool(() => setShowCountdownSetup(true))}
        onClearCountdown={clearSharedCountdown}
        onOfflineTest={() => openCommandCenterTool(() => setShowOfflineTest(true))}
        onAnnouncement={() => openCommandCenterTool(() => setShowAnnouncement(true))}
        onDeleteAnnouncement={deleteAnnouncementForAll}
        onClearAnnouncements={clearAnnouncementsForAll}
        onContactDirectory={() => openCommandCenterTool(() => setShowContactDirectory(true))}
        onRoleCodes={() => openCommandCenterTool(() => setShowRoleCodeManager(true))}
        brand={brand}
        onEventQr={() => openCommandCenterTool(() => setShowEventQr(true))}
        onStaffForms={!venueMode ? () => openCommandCenterTool(() => setShowStaffForms(true)) : undefined}
        onEventSettings={() => openCommandCenterTool(() => setShowEventSettings(true))}
        onEventManagement={() => openCommandCenterTool(() => setShowEventManagement(true))}
        onSyncStatus={() => openCommandCenterTool(() => setShowSyncStatus(true))} syncModeLabel={venueMode ? "Local Venue Server" : "Cloud"}
        league={league ? { name: league.eventName, sessionName: league.session.name, sessionStatus: SESSION_STATUS_LABELS[league.session.status], activeName: league.activeSession?.name || "", isActive: league.isActiveSession, date: formatSessionDate(league.session.date) } : null}
        onLeagueSessions={league ? () => { setShowCommandCenter(false); league.openOverview(true); } : undefined}
        onPreEventTest={() => openCommandCenterTool(() => setShowPreEventTest(true))}
        onTwoDeviceSyncTest={() => openCommandCenterTool(() => setShowTwoDeviceSyncTest(true))}
        onDiagnosticReport={() => openCommandCenterTool(() => setShowDiagnosticReport(true))}
        onVexSync={!highlanderDemoLocked && !isVenueMode() ? () => openCommandCenterTool(() => setShowVexSyncSetup(true)) : undefined}
        onTMSync={() => openCommandCenterTool(() => setShowTMSync(true))}
        onExportViolations={exportViolations}
        onExportNominations={exportNominations}
        onExportEventReport={exportEventReport}
        onBackupAll={backupAll}
        onExportAll={isDeveloper ? async onProgress => {
          const { exportDeveloperEvent } = await import("./developerEventExport.js");
          const [queued, failed] = await Promise.all([outbox.loadQueue(eventId), outbox.loadFailed(eventId)]);
          await exportDeveloperEvent(eventId, [...queued, ...failed.map(item => item.op)], onProgress);
        } : undefined}
        onActivityFeed={() => openCommandCenterTool(() => setShowActivity(true))}
        onRankings={() => openCommandCenterTool(() => setShowRankings(true))}
        onAwpHistory={isIQ ? null : () => openCommandCenterTool(() => { setView("awp"); setQuery(""); })}
        onClearData={() => openCommandCenterTool(() => setShowClear(true))}
        onResetVolunteerSignIns={async () => {
          try {
            await api.resetVolunteerSignIns(eventId);
            await onLock();
          } catch (error) {
            alert(error?.message || "Could not reset volunteer sign ins.");
          }
        }}
        onClose={() => setShowCommandCenter(false)} />}
      {showAnnouncement && adminUnlocked && <AnnouncementModal onClose={() => commandCenterChildOpen ? returnToCommandCenter() : setShowAnnouncement(false)} onSend={sendAnnouncement} devices={Array.from(new Map(presence.filter(p => p.deviceId).map(p => [p.deviceId, {id:p.deviceId,name:p.name || "Staff"}])).values())} />}
      {showFeatures && (
        <div className="fixed inset-0 z-50 bg-slate-50 dark:bg-slate-900 flex flex-col font-sans">
          <div className="px-3 py-3 border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 flex items-center gap-2 shrink-0">
            <button onClick={() => setShowFeatures(false)} className="refos-back-button"><ChevronLeft size={22} /> Back</button>
            <h2 className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2"><Info size={18} /> Features &amp; help</h2>
          </div>
          <div className="flex-1 overflow-y-auto">
            <div className="max-w-2xl mx-auto px-4 py-4">
              <div className="mb-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-50 dark:bg-red-950/30 text-[#D7212B] flex items-center justify-center shrink-0"><Mail size={18} /></div>
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-slate-900 dark:text-slate-100">Help Improve Ref OS</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Report a bug, request a feature, or send general feedback.</div>
                </div>
                <button onClick={() => setShowFeedback(true)} className="px-3 py-2 rounded-lg bg-[#D7212B] text-white text-sm font-semibold shrink-0">Send Feedback</button>
              </div>
              {(eventSettings?.competition_program?.value?.program || initialEvent.competitionProgram) === "iq" && <IQManual />}
              {isDeveloper && !showFeedbackViewer && <button type="button" onClick={() => setShowFeedbackViewer(true)} className="w-full min-h-[44px] mb-4 rounded-xl border border-sky-300 dark:border-sky-700 bg-sky-50 dark:bg-sky-950/30 p-4 text-left font-bold">View Feedback <span className="font-normal text-sm">· Developer only · {fieldLog.filter(entry => entry.kind === "feedback").length} submissions</span></button>}
              {isDeveloper && showFeedbackViewer ? <FeedbackViewer key={`${eventId}:${leagueSessionId || ""}`} eventId={eventId} isDeveloper={isDeveloper} entries={fieldLog} eventName={event?.name || "Current event"} sessionName={league ? league.sessionName(leagueSessionId) : ""} onClose={() => setShowFeedbackViewer(false)} /> : <>
              <a href="/Ref-OS-Event-Instruction-Guide.pdf?v=2026-11-28" target="_blank" rel="noopener noreferrer" className="w-full min-h-[44px] mb-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4 flex items-center gap-3 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-600">
                <BookOpen size={24} aria-hidden="true" />
                <span className="flex-1"><span className="block font-bold">Open event instruction guide (PDF)</span><span className="block text-sm text-slate-600 dark:text-slate-300">Updated November 28, 2026. Event setup, sync, divisions, IQ finals, robot reminders, nominations and exports. Opens in a new tab.</span></span>
                <ChevronRight size={20} aria-hidden="true" />
              </a>
              {showUserGuide ? <UserGuide role={myRole} initialArticleId={guideArticleId} onClose={() => { setShowUserGuide(false); setGuideArticleId(null); }} /> : <>
                <button type="button" onClick={() => { setGuideArticleId(null); setShowUserGuide(true); }} className="w-full min-h-[44px] mb-4 rounded-xl border border-sky-300 dark:border-sky-700 bg-sky-50 dark:bg-sky-950/30 p-4 flex items-center gap-3 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-600">
                  <BookOpen size={24} aria-hidden="true" />
                  <span className="flex-1"><span className="block font-bold">User Guide</span><span className="block text-sm text-slate-600 dark:text-slate-300">Search step-by-step instructions for your role. Available offline after the app is cached.</span></span>
                  <ChevronRight size={20} aria-hidden="true" />
                </button>
                <AboutFounder />
                <div className="mt-4"><FeaturesGuide isHighlander={isHighlander} /></div>
              </>}
              </>}
              <div className="mt-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4 text-sm"><div className="font-bold text-slate-900 dark:text-slate-100">Ref OS support & release</div><div className="mt-1 text-slate-600 dark:text-slate-300">Version v{APP_VERSION} · Official Release</div><div className="mt-1 text-xs text-slate-500">Use Send Feedback above to report a bug or request a feature. Include the event name, device, and what you were doing when the issue occurred.</div></div>
            </div>
          </div>
        </div>
      )}
      {adminUnlocked && !highlanderDemoLocked && !isVenueMode() && <VexSyncManager program={competitionProgram} onDiscoverDivisions={onDiscoverTmDivisions} autoStart initialDivision={eventSettings?.vex_event?.value?.division} showLaunch={false} setupOpen={showVexSyncSetup} onSetupClose={()=>commandCenterChildOpen ? returnToCommandCenter() : setShowVexSyncSetup(false)} showStatus={showCommandCenter || showVexSyncSetup} visible={{rankings:showVexLiveSync,skills:showVexSkillsSync,scores:showVexScoresSync}} onOpen={category=>{setShowVexLiveSync(category==='rankings');setShowVexSkillsSync(category==='skills');setShowVexScoresSync(category==='scores');}} key={`${eventId}-${leagueSessionId || ""}`} initialCode={eventSettings?.vex_event?.value?.code || event?.code || ""} target={`${event?.name || "Current event"}${league ? " · " + league.sessionName(leagueSessionId) : ""}`} onSaveCode={async (code, division) => { assertEventCodeProgram(code,competitionProgram);if (eventSettings?.vex_event?.value?.code === code && (division == null || eventSettings?.vex_event?.value?.division === division)) return; const saved = await api.upsertEventSetting(eventId, "vex_event", { ...(eventSettings?.vex_event?.value || {}), code, ...(division != null ? {division} : {}) }); setEventSettings(prev => ({ ...prev, vex_event:saved })); }} onFetch={async(...args)=>{const data=await api.getVexStandings(...args,competitionProgram);if(data.program!==competitionProgram)throw Error('VEX event program does not match this Ref OS event.');return data;}} onApply={applyVexSnapshot} onClose={category=>{if(category==='rankings')setShowVexLiveSync(false);if(category==='skills')setShowVexSkillsSync(false);if(category==='scores')setShowVexScoresSync(false);}} />}
      {showFeedback && <FeedbackModal meName={meName} myRole={myRole} onSubmit={async (entry, screenshots) => { if (!screenshots?.length) return addFieldLog(entry); await submitFeedbackScreenshots({eventId, id:entry.id, note:entry.note, by:meName, sessionId:leagueSessionId || null, screenshots}); setFieldLog(await api.listFieldLog(eventId)); }} onClose={() => setShowFeedback(false)} />}
      {showOnboarding && <QuickStartModal step={onboardingStep} setStep={setOnboardingStep} onClose={closeOnboarding} />}
      {undoPrompt && (
        <div className="fixed left-3 right-3 bottom-[calc(78px+env(safe-area-inset-bottom))] sm:bottom-6 z-[100] max-w-md mx-auto rounded-xl bg-[#101d33] text-white shadow-2xl border border-white/15 px-4 py-3 flex items-center gap-3" role="status">
          <Check size={18} className="text-emerald-300 shrink-0" />
          <span className="flex-1 text-sm font-semibold">{undoPrompt.message}</span>
          <button onClick={runUndo} className="rounded-lg bg-white text-[#101d33] px-3 py-1.5 text-sm font-bold">Undo</button>
          <button onClick={() => { clearTimeout(undoTimerRef.current); setUndoPrompt(null); }} aria-label="Dismiss" className="text-white/70"><X size={17}/></button>
        </div>
      )}
      {showActivity && (
        <div className="fixed inset-0 z-50 bg-slate-50 dark:bg-slate-900 flex flex-col font-sans">
          <div className="px-3 py-3 border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 flex items-center gap-2 shrink-0">
            <button onClick={() => commandCenterChildOpen ? returnToCommandCenter() : setShowActivity(false)} className="refos-back-button"><ChevronLeft size={22} /> Back</button>
            <h2 className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2"><ListOrdered size={18} /> Activity feed</h2>
          </div>
          <div className="flex-1 overflow-y-auto"><div className="max-w-2xl mx-auto px-4 py-4"><ActivityFeed viols={viols} onOpenPhoto={setLightbox} onDeleteViolation={deleteViolation} onEditViolation={setEditing} canManage={!highlanderDemoLocked} /></div></div>
        </div>
      )}
      {showRankings && (
        <div className="fixed inset-0 z-50 bg-slate-50 dark:bg-slate-900 flex flex-col font-sans">
          <div className="px-3 py-3 border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 flex items-center gap-2 shrink-0">
            <button onClick={() => commandCenterChildOpen ? returnToCommandCenter() : setShowRankings(false)} className="refos-back-button"><ChevronLeft size={22} /> Back</button>
            <h2 className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2"><BarChart3 size={18} /> Team rankings</h2>
          </div>
          <div className="flex-1 overflow-y-auto"><div className="max-w-2xl mx-auto px-4 py-4"><Rankings viols={viols} teamName={teamNameMap} /></div></div>
        </div>
      )}
      {showShare && <ShareModal
        event={event}
        role={role}
        adminUnlocked={adminUnlocked}
        roleCodeConfig={sharedRoleCodeConfig}
        codeRequestPending={pendingRoleCodeRequests.some((request) => request.role === (isJudge ? "judge" : isEmcee ? "emcee" : "ref"))}
        onRequestCode={requestRoleCodeRegeneration}
        onManageCodes={() => { setShowShare(false); setShowRoleCodeManager(true); }}
        onClose={() => setShowShare(false)}
      />}
      {showAdminPassword && <AdminPasswordModal onUnlock={unlockAdmin} onClose={() => { pendingAdminAction.current = null; setShowAdminPassword(false); }} />}
      {showInstallHelp && (
        <Modal onClose={() => setShowInstallHelp(false)}>
          <h2 className="font-bold text-slate-900 dark:text-slate-100 text-lg">Install Ref-OS</h2>
          <div className="mt-3 space-y-3 text-sm text-slate-600 dark:text-slate-300">
            <p><b>Chrome:</b> Open the browser menu (⋮), then choose <b>Install app</b> or <b>Add to Home screen</b>.</p>
            <p><b>Samsung Internet:</b> Open the menu (☰), tap <b>Add page to</b>, then <b>Home screen</b>.</p>
            <p className="text-xs text-slate-500">If the install option is missing, make sure you are on the deployed HTTPS website rather than an in-app browser.</p>
          </div>
          <button onClick={() => setShowInstallHelp(false)} className="w-full mt-4 py-2.5 rounded-lg bg-[#0D0F32] text-white font-semibold">Got it</button>
        </Modal>
      )}
      {lightbox && createPortal(
        <div onClick={() => setLightbox(null)} role="dialog" aria-modal="true" aria-label="Robot photo" className="fixed inset-0 z-[200] bg-black/90 grid place-items-center p-4">
          <img src={lightbox} alt="Robot" className="max-h-full max-w-full object-contain rounded-lg" />
          <button type="button" onClick={() => setLightbox(null)} aria-label="Close photo" className="absolute top-4 right-4 text-white/80 p-2"><X size={26} /></button>
        </div>, document.body
      )}
    </div>
  );
}

/* ============================ TEAM DETAIL ============================ */
function TeamDetail({ statsEventCode, statsEventId, currentStanding, team, viols, record, onLog, onDeleteViolation, onEditViolation, canManageViolation, onDeleteTeam, canDeleteTeam, watch = [], meName, onAddWatch, onRemoveWatch, onOpenPhoto, emcee }) {
  const [wnote, setWnote] = useState("");
  const league = useContext(LeagueUiContext);
  const addWatch = () => { const n = wnote.trim(); if (!n) return; onAddWatch(team.number, n); setWnote(""); };
  if (!team) return null;
  const sorted = [...viols].sort((a, b) => b.createdAt - a.createdAt);
  const byRule = useMemo(() => {
    const m = {};
    for (const v of viols) {
      for (const entry of ruleEntries(v)) {
        const key = entry.code || "—";
        m[key] = m[key] || { code: entry.code, desc: entry.desc, count: 0, types: {} };
        m[key].count++; m[key].types[v.type] = (m[key].types[v.type] || 0) + 1;
        if (!m[key].desc && entry.desc) m[key].desc = entry.desc;
      }
    }
    return Object.values(m).sort((a, b) => b.count - a.count);
  }, [viols]);
  return (
    <>
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4 mb-4">
        <div className="flex items-start justify-between">
          <div>
            <div className="font-mono font-bold text-2xl text-slate-900 dark:text-slate-100 leading-none">{team.number}</div>
            {team.name && <div className="text-sm text-slate-500 dark:text-slate-400 mt-1">{team.name}</div>}
            {record && (record.w || record.l || record.t) ? <div className="mt-1 text-xs font-mono font-semibold text-slate-600 dark:text-slate-300">{record.w}-{record.l}-{record.t} <span className="font-sans font-normal text-slate-400">(W-L-T)</span></div> : null}
          </div>
          {canDeleteTeam && (
            <button
              onClick={() => { if (confirm(`Delete team ${team.number} and all its violations?`)) onDeleteTeam(team.number); }}
              className="refos-destructive-icon p-1"
              title="Delete team (admin only)"
            >
              <Trash2 size={18} />
            </button>
          )}
        </div>
        {!emcee && <button onClick={onLog} className="mt-4 w-full bg-[#D7212B] text-white py-2.5 rounded-lg font-semibold flex items-center justify-center gap-2 hover:bg-[#B42024]"><Plus size={18} /> Log violation for {team.number}</button>}
        {!emcee && <div className="mt-3 rounded-lg border border-amber-300 bg-amber-50 dark:bg-amber-950/40 dark:border-amber-800 p-3">
          <div className="flex items-center gap-2 mb-2">
            <Star size={16} className="text-amber-500 fill-amber-500" />
            <span className="font-semibold text-amber-700 dark:text-amber-300 text-sm">Watchlist{watch.length ? ` (${watch.length})` : ""}</span>
          </div>
          {watch.length > 0 && (
            <ul className="space-y-1.5 mb-2">
              {watch.map((w) => (
                <li key={w.id} className="flex items-start gap-2 text-sm">
                  <span className="text-slate-700 dark:text-slate-200 min-w-0"><span className="font-semibold">{w.by || "Ref"}:</span> {w.note || <span className="italic text-slate-400">(no note)</span>}</span>
                  {(w.by === meName || canDeleteTeam) && <button onClick={() => onRemoveWatch(w.id)} className="ml-auto refos-destructive-icon shrink-0" title="Remove note"><Trash2 size={13} /></button>}
                </li>
              ))}
            </ul>
          )}
          <div className="flex gap-2">
            <input value={wnote} onChange={(e) => setWnote(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") addWatch(); }} placeholder="Add a watch note…"
              className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-slate-300" />
            <button onClick={addWatch} disabled={!wnote.trim()} className="px-3 rounded-lg bg-[#0D0F32] text-white text-sm font-medium disabled:bg-slate-300">Add</button>
          </div>
          {!meName && <p className="mt-1.5 text-[11px] text-amber-700 dark:text-amber-300">Set your ref name so notes are attributed to you.</p>}
        </div>}
      </div>
      {!emcee && byRule.length > 0 && (
        <div className="mb-4">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-2 px-1">Violations by rule</h2>
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 divide-y divide-slate-100 dark:divide-slate-700">
            {byRule.map((r) => (
              <div key={r.code || "none"} className="px-4 py-2.5 flex items-center gap-3">
                <span className="font-mono font-semibold text-slate-800 dark:text-slate-100">{fmtRule(r.code)}</span>
                {r.desc && <span className="text-sm text-slate-500 dark:text-slate-400 truncate flex-1">{r.desc}</span>}
                <div className="ml-auto flex items-center gap-1.5">
                  {ORDER.map((ty) => r.types[ty] ? <span key={ty} className={`w-1.5 h-1.5 rounded-full ${TYPES[ty].dot}`} title={TYPES[ty].label} /> : null)}
                  <span className="font-bold text-slate-900 dark:text-slate-100 tabular-nums ml-1">×{r.count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {league && team && <LeagueTeamPanel team={team} emcee={emcee} meName={meName} onOpenPhoto={onOpenPhoto} />}
      {!emcee && (<>
      <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-2 px-1">{league ? `${league.session.name} log` : "Log"} ({viols.length})</h2>
      {sorted.length === 0 ? <Empty title="No violations" sub="This team has a clean record." /> : (
        <ul className="space-y-2">{sorted.map((v) => <ViolationCard key={v.id} v={v} onDelete={onDeleteViolation} onOpenPhoto={onOpenPhoto} onEdit={onEditViolation} canManage={canManageViolation(v)} />)}</ul>
      )}
      </>)}
    </>
  );
}

// League events: this session's attendance and the team's league-wide history. History is context
// only: violations from earlier sessions never count toward the current session.
function LeagueTeamPanel({ team, emcee, meName, onOpenPhoto }) {
  const league = useContext(LeagueUiContext);
  const [attendance, setAttendance] = useState(null);
  const [savingAttendance, setSavingAttendance] = useState(false);
  const [historyFilter, setHistoryFilter] = useState("");
  const [history, setHistory] = useState(null);
  const [historyError, setHistoryError] = useState("");
  const sessionId = league.session.id;
  useEffect(() => {
    let live = true;
    api.listLeagueAttendance(league.eventId, sessionId).then((rows) => {
      if (live) setAttendance(rows.find((r) => r.team === team.number)?.status || "");
    }).catch(() => { if (live) setAttendance(""); });
    return () => { live = false; };
  }, [league.eventId, sessionId, team.number]);
  useEffect(() => {
    if (!historyFilter) return undefined;
    let live = true;
    setHistoryError("");
    api.listLeagueViolations(league.eventId, team.number)
      .then((rows) => { if (live) setHistory(rows); })
      .catch((e) => { if (live) setHistoryError(e?.message || "League history is unavailable offline."); });
    return () => { live = false; };
  }, [historyFilter, league.eventId, team.number]);
  const markAttendance = async (status) => {
    const next = attendance === status ? null : status;
    setSavingAttendance(true);
    try { await api.setLeagueAttendance(league.eventId, sessionId, team.number, next, meName); setAttendance(next || ""); }
    catch (e) { alert(e?.message || "Could not save attendance."); }
    finally { setSavingAttendance(false); }
  };
  const order = new Map(league.sessions.map((s, i) => [s.id, i]));
  const shown = (history || [])
    .filter((v) => historyFilter === "all" || v.sessionId === historyFilter)
    .sort((a, b) => ((order.get(a.sessionId) ?? -1) - (order.get(b.sessionId) ?? -1)) || (a.createdAt - b.createdAt));
  return (
    <div className="mb-4 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4">
      {!emcee && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">{league.session.name} attendance</span>
          {attendance === null ? <span className="text-xs text-slate-400">Loading…</span> : (
            <div className="ml-auto flex gap-1.5">
              {[["present", "Present"], ["absent", "Absent"]].map(([value, label]) => (
                <button key={value} type="button" disabled={savingAttendance} aria-pressed={attendance === value} onClick={() => markAttendance(value)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-bold ${attendance === value ? (value === "present" ? "bg-emerald-600 border-emerald-600 text-white" : "bg-slate-700 border-slate-700 text-white") : "border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300"}`}>{label}</button>
              ))}
            </div>
          )}
        </div>
      )}
      {!emcee && (
        <div className={`${emcee ? "" : "mt-3 pt-3 border-t border-slate-100 dark:border-slate-700"}`}>
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor={`league-history-${team.number}`} className="text-sm font-semibold text-slate-700 dark:text-slate-200">League history</label>
            <select id={`league-history-${team.number}`} value={historyFilter} onChange={(e) => setHistoryFilter(e.target.value)}
              className="ml-auto rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-2 py-1.5 text-sm">
              <option value="">Hidden</option>
              <option value="all">Entire League</option>
              {league.sessions.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          {historyFilter && (
            <div className="mt-3">
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-2">History for context only. Violations from other sessions do not count toward {league.session.name}.</p>
              {historyError ? <p className="text-sm text-red-600">{historyError}</p>
                : history === null ? <p className="text-sm text-slate-400">Loading…</p>
                : shown.length === 0 ? <p className="text-sm text-slate-500">No violations{historyFilter === "all" ? " in this league" : ` in ${league.sessionName(historyFilter)}`}.</p>
                : <ul className="space-y-2">{shown.map((v) => <ViolationCard key={v.id} v={v} onDelete={() => {}} onOpenPhoto={onOpenPhoto} canManage={false} />)}</ul>}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ViolationCard({ v, onDelete, onOpenPhoto, onEdit, showTeam, canManage = false }) {
  const T = TYPES[v.type];
  // League events: every violation shows the session it belongs to.
  const league = useContext(LeagueUiContext);
  const sessionLabel = league ? (league.sessionName(v.sessionId || league.legacySessionId) || "Earlier league session") : "";
  const canEdit = onEdit && canManage && !v._pending;
  return (
    <li className={`rounded-xl border p-3 ${T.soft}`}>
      <div className="flex items-center gap-2 flex-wrap">
        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-bold border ${T.badge}`}><T.Icon size={12} /> {T.label}</span>
        {showTeam && <span className="font-mono font-bold text-slate-900 dark:text-slate-100 bg-slate-200 dark:bg-slate-600 px-1.5 py-0.5 rounded-md text-sm">{v.team}</span>}
        <div className="flex flex-wrap gap-1.5">{splitRuleCodes(v.code).map((code) => <span key={code} className="font-mono font-bold text-slate-900 dark:text-slate-100">{fmtRule(code)}</span>)}</div>
        {sessionLabel && <span className="text-xs font-semibold px-1.5 py-0.5 rounded-md bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-200">{sessionLabel}</span>}
        {fmtMatch(v.match) && <span className="font-mono text-xs font-semibold px-1.5 py-0.5 rounded-md bg-slate-200 dark:bg-slate-600 text-slate-700 dark:text-slate-200">{fmtMatch(v.match)}</span>}
        {v._pending && <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-amber-100 text-amber-700 border border-amber-300"><RefreshCw size={9} className="animate-spin" /> Saving</span>}
        <span className="text-[11px] text-slate-400 ml-auto">{fmtTime(v.createdAt)}</span>
        {canEdit && <button onClick={() => onEdit(v)} className="text-slate-300 hover:text-slate-700 dark:text-slate-200" title="Edit"><Pencil size={15} /></button>}
        {canManage && <button onClick={() => { if (confirm(v._pending ? "Discard this unsynced violation?" : "Delete this violation?")) onDelete(v); }} className="refos-destructive-icon" title="Delete"><Trash2 size={15} /></button>}
      </div>
      {ruleEntries(v).some((r) => r.desc) && <div className="mt-1.5 space-y-1">{ruleEntries(v).filter((r) => r.desc).map((r) => <div key={r.code || r.desc} className={`text-sm font-medium ${T.text}`}><span className="font-mono font-bold">{r.code ? fmtRule(r.code) : ""}</span>{r.code ? " " : ""}{r.desc}</div>)}</div>}
      {v.notes && <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{v.notes}</p>}
      {v._localPhotos?.length > 0 ? (
        <div className="flex gap-2 mt-2 overflow-x-auto">{v._localPhotos.map((src, i) => (
          <button key={i} onClick={() => onOpenPhoto(src)} className="shrink-0"><img src={src} alt="robot" className="w-16 h-16 rounded-lg object-cover border border-slate-200 dark:border-slate-700 opacity-90" /></button>
        ))}</div>
      ) : v.photoKeys?.length > 0 ? (
        <div className="flex gap-2 mt-2 overflow-x-auto">{v.photoKeys.map((k) => <Thumb key={k} pkey={k} onOpen={onOpenPhoto} />)}</div>
      ) : null}
      {v.by && <p className="text-[11px] text-slate-400 mt-2 flex items-center gap-1"><UserCircle2 size={12} /> {v.by}</p>}
    </li>
  );
}

/* ============================ BY RULE ============================ */
// Rule summary: group violations by rule and team, including counts and repeated match references.
function ByRule({ viols, rulebook }) {
  const report = useMemo(() => {
    const descriptions = new Map();
    for (const rule of rulebook) {
      const code = splitRuleCodes(rule.code)[0];
      if (code && rule.desc?.trim()) descriptions.set(code, rule.desc.trim());
    }
    const byRule = new Map();
    for (const violation of [...viols].sort((a, b) => a.createdAt - b.createdAt)) {
      const match = fmtMatch(violation.match) || "No match recorded";
      const team = violation.team || "Unknown team";
      const seen = new Set();
      for (const { code, desc } of ruleEntries(violation)) {
        if (seen.has(code)) continue;
        seen.add(code);
        if (!byRule.has(code)) byRule.set(code, { code, description: descriptions.get(code) || desc, teams: new Map() });
        const group = byRule.get(code);
        if (!group.description && desc) group.description = desc;
        if (!group.teams.has(team)) group.teams.set(team, { total: 0, matches: new Map() });
        const totals = group.teams.get(team);
        totals.total++;
        totals.matches.set(match, (totals.matches.get(match) || 0) + 1);
      }
    }
    return [...byRule.values()].sort((a, b) => !a.code - !b.code || a.code.localeCompare(b.code, "en", { numeric: true }));
  }, [viols, rulebook]);

  if (!report.length) return <Empty title="Nothing logged yet" sub="Rule totals across all teams will appear here." />;
  return (
    <div className="space-y-3">
      {report.map(({ code, description, teams }) => (
        <section key={code} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
          <h3 className="font-mono font-bold text-slate-900 dark:text-slate-100">{code ? fmtRule(code) : "No rule code"}</h3>
          {description && <p className="mt-1 break-words text-sm text-slate-600 dark:text-slate-300">{description}</p>}
          <ul className="mt-3 space-y-2 border-t border-slate-200 pt-3 text-sm dark:border-slate-700">
            {[...teams].sort(([a], [b]) => a.localeCompare(b, "en", { numeric: true })).map(([team, { total, matches }]) => (
              <li key={team} className="grid gap-x-4 gap-y-0.5 sm:grid-cols-[7rem_8rem_minmax(0,1fr)]">
                <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">{team}</span>
                <span className="tabular-nums text-slate-600 dark:text-slate-300">{total} {total === 1 ? "violation" : "violations"}</span>
                <span className="break-words text-slate-700 dark:text-slate-200">{[...matches].map(([match, count]) => count > 1 ? `${match} (x${count})` : match).join(", ")}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

/* ============================ LOG MODAL ============================ */
function LogModal({ preferSkills = false, requiredRobotPhotos, isIQ = false, practice = false, teams, viols, presetTeam, knownRules, me, lastMatch, event, matches, presetMatch, rules, onOpenPhoto, edit, onSetName, onClose, onSave, fieldNames = DEFAULT_FIELD_NAMES }) {
  const ruleBook = useMemo(() => {
    const m = {}; for (const r of (rules || [])) m[r.code] = r.desc; return m;
  }, [rules]);
  const sortedLogTeams = useMemo(() => [...teams].sort((a,b) => String(a.number).localeCompare(String(b.number), "en", {numeric:true,sensitivity:"base"})), [teams]);
  const [team, setTeam] = useState((edit && edit.team) || presetTeam || (sortedLogTeams[0]?.number ?? ""));
  const [teamSearch, setTeamSearch] = useState("");
  const matchingLogTeams = sortedLogTeams.filter(t => `${t.number} ${t.name || ""}`.toLowerCase().includes(teamSearch.trim().toLowerCase()));
  const selectedLogTeam = sortedLogTeams.find(t => t.number === team);
  const [creatingNew, setCreatingNew] = useState(!edit && teams.length === 0);
  const [newNumber, setNewNumber] = useState("");
  const [newName, setNewName] = useState("");
  const teamScopedMatches = !edit && !!presetTeam;
  const [matchPhase, setMatchPhase] = useState((edit && edit.match?.phase) || (!edit && preferSkills ? "skills" : (presetMatch?.phase) || (teamScopedMatches ? "none" : (lastMatch?.phase || "qual"))));
  const [matchNum, setMatchNum] = useState(edit ? (edit.match?.num ?? "") : preferSkills ? "" : (presetMatch && presetMatch.num != null ? String(presetMatch.num) : (teamScopedMatches ? "" : (lastMatch?.num || ""))));
  const [type] = useState((edit && edit.type) || "minor");
  const [selectedRules, setSelectedRules] = useState(() => {
    const codes = splitRuleCodes((edit && edit.code) || "");
    const descriptions = splitRuleDescs((edit && edit.desc) || "");
    return codes.map((c, i) => ({ code: c, desc: descriptions[i] || ruleBook[c] || knownRules[c] || "", type: (edit && edit.type) || "minor" }));
  });
  const code = selectedRules.map((r) => r.code).join(" | ");
  const desc = selectedRules.map((r) => r.desc || "").join(" | ");
  const [ruleDetails,setRuleDetails]=useState(()=>parseViolationRuleNotes(isIQ?'':edit?.notes||'').details);
  const [notes, setNotes] = useState(()=>parseViolationRuleNotes(edit?.notes||'',!isIQ).notes);
  const [ruleNotes,setRuleNotes]=useState(()=>parseViolationRuleNotes(edit?.notes||'',!isIQ).ruleNotes);
  const setRuleNote=(code,value)=>setRuleNotes(previous=>({...previous,[code]:value}));
  const detailCodes=isIQ?[]:selectedRules.map(r=>r.code);
  const [photos, setPhotos] = useState([]);
  const [keepKeys, setKeepKeys] = useState((edit && edit.photoKeys) || []);
  const [busy, setBusy] = useState(false);
  const [showRulePicker, setShowRulePicker] = useState(()=>!edit && !!presetTeam && !!presetMatch);
  const fileRef = useRef(null);
  useBackDismiss(true,()=>{
    if(busy)return false;
    if((notes || photos.length || selectedRules.length) && !window.confirm('Discard this unsaved violation?'))return false;
    onClose();return true;
  });
  useBackDismiss(showRulePicker,()=>setShowRulePicker(false));
  useEffect(()=>{if(showRulePicker)resetViewport();},[showRulePicker]);
  const T = TYPES[type];
  const selectedTeamMatches = useMemo(() => {
    if (!teamScopedMatches || creatingNew || !team) return [];
    const phaseOrder = { practice: 0, qual: 1, r16: 2, qf: 3, sf: 4, final: 5 };
    return Object.values(matches || {})
      .filter((scheduledMatch) => [...(scheduledMatch.red || []), ...(scheduledMatch.blue || [])].includes(team))
      .sort((a, b) => (phaseOrder[a.phase] ?? 99) - (phaseOrder[b.phase] ?? 99) || Number(a.num) - Number(b.num));
  }, [teamScopedMatches, creatingNew, team, matches]);

  const addPhotos = async (files) => { const list = Array.from(files).slice(0, 4); const out = []; for (const f of list) { try { out.push(await compress(f)); } catch {} } setPhotos((p) => [...p, ...out].slice(0, 6)); };
  const valid = (creatingNew ? newNumber.trim() : team) && (code.trim() || desc.trim()) && validViolationRuleDetails(detailCodes,ruleDetails) && (!matchPhase.startsWith("skills") || !matchNum || /^[1-9]\d*$/.test(String(matchNum)));
  const doSave = async () => {
    setBusy(true);
    try {
      const ruleGroups = selectedRules.reduce((groups, rule) => {
        const ruleType = type === "inspection" ? "inspection" : rule.type;
        let group = groups.find((entry) => entry.type === ruleType);
        if (!group) { group = { type: ruleType, rules: [] }; groups.push(group); }
        group.rules.push(rule);
        return groups;
      }, []).map((group) => ({ type: group.type, code: group.rules.map((rule) => rule.code).join(" | "), desc: group.rules.map((rule) => rule.desc || "").join(" | "), notes: formatViolationRuleNotes(notes,group.rules.map(rule=>rule.code),isIQ?{}:ruleDetails,ruleNotes) }));
      await onSave({ team: creatingNew ? "" : team, newNumber, newName, type: ruleGroups[0]?.type || type, code, desc, notes:formatViolationRuleNotes(notes,selectedRules.map(rule=>rule.code),isIQ?{}:ruleDetails,ruleNotes), photos, keepKeys, match: { phase: matchPhase, num: matchNum }, ruleGroups });
    } catch (e) {
      alert("Could not save: " + (e.message || e));
      setBusy(false);
    }
  };
  const submit = async () => {
    if (!valid || busy) return;
    const selectedTeam = normNum(creatingNew ? newNumber : team);
    const selectedRuleCodes = splitRuleCodes(code);
    // duplicate guard (all users): same team + any selected rule + match already logged
    if (!edit && selectedTeam && selectedRuleCodes.length) {
      const myKey = matchPhase.startsWith("skills") ? `${matchPhase}:${matchNum || ""}` : matchPhase !== "none" && matchNum ? `${matchPhase}:${matchNum}` : "";
      const duplicateCodes = selectedRuleCodes.filter((selectedRule) => (viols || []).some((v) => {
        if (normNum(v.team) !== selectedTeam) return false;
        if (!splitRuleCodes(v.code).includes(selectedRule)) return false;
        const vKey = v.match?.phase?.startsWith("skills") ? `${v.match.phase}:${v.match.num || ""}` : v.match && v.match.phase && v.match.phase !== "none" && v.match.num ? `${v.match.phase}:${v.match.num}` : "";
        return vKey === myKey;
      }));
      if (duplicateCodes.length) {
        const where = myKey ? ` in ${fmtMatch({ phase: matchPhase, num: matchNum })}` : "";
        if (!window.confirm(`Possible duplicate — ${selectedTeam} already has ${fmtRule(duplicateCodes.join(" | "))}${where} logged. Add it again anyway?`)) return;
      }
    }
    await doSave();
  };

  // The form and rule screen share one draft and one save action.
  const evidenceFields = <div className="space-y-4">
          <div>
            <Label>Robot photos</Label>
            <div className="flex gap-2 flex-wrap">
              {keepKeys.map((k) => (
                <div key={k} className="relative">
                  <Thumb pkey={k} onOpen={onOpenPhoto} />
                  <button onClick={() => setKeepKeys((ks) => ks.filter((x) => x !== k))} className="absolute -top-1.5 -right-1.5 bg-slate-900 text-white rounded-full p-0.5"><X size={13} /></button>
                </div>
              ))}
              {photos.map((p, i) => (
                <div key={i} className="relative">
                  <img src={p} className="w-20 h-20 rounded-lg object-cover border border-slate-200 dark:border-slate-700" alt="robot" />
                  <button onClick={() => setPhotos((ps) => ps.filter((_, j) => j !== i))} className="absolute -top-1.5 -right-1.5 bg-slate-900 text-white rounded-full p-0.5"><X size={13} /></button>
                </div>
              ))}
              {keepKeys.length + photos.length < 6 && (<button type="button" aria-label="Add violation photos" onClick={() => fileRef.current?.click()} className="w-11 h-11 rounded-lg border-2 border-dashed border-slate-300 dark:border-slate-600 grid place-items-center text-slate-400 hover:border-slate-400 hover:text-slate-500 dark:text-slate-400"><Camera size={18} /></button>)}
              <input ref={fileRef} aria-label="Violation photos" type="file" accept="image/*" capture="environment" multiple hidden onChange={(e) => { addPhotos(e.target.files); e.target.value = ""; }} />
            </div>
          </div>

          <div>
            <Label>Notes</Label>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} placeholder="What happened, where on the field, who was told…"
              className="w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-slate-300" />
          </div>
  </div>;
  const saveButton = <button onClick={submit} disabled={!valid || busy} className={`flex-1 py-3 rounded-lg font-semibold text-white transition ${valid && !busy ? `${T.solid} ${T.solidHover}` : "bg-slate-300"}`}>{busy ? "Saving…" : practice ? "Add practice entry" : edit ? "Save changes" : "Save violation"}</button>;

  return (
    <div className="fixed inset-0 z-[80] bg-black/40 flex items-end sm:items-center justify-center">
      <div style={showRulePicker ? {display:"none"} : undefined} className="bg-slate-50 dark:bg-slate-900 w-full h-[92dvh] sm:h-auto sm:max-h-[92dvh] sm:max-w-lg sm:rounded-2xl rounded-t-2xl flex flex-col overflow-hidden">
        <div className="shrink-0 bg-slate-50 dark:bg-slate-900 px-4 py-3 flex items-center justify-between border-b border-slate-200 dark:border-slate-700">
          <h2 className="font-bold text-slate-900 dark:text-slate-100">{practice ? "Practice violation · Not saved" : edit ? "Edit violation" : "New violation"}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:text-slate-300"><X size={22} /></button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 space-y-4">
          <button onClick={onSetName} className="w-full flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2">
            <UserCircle2 size={15} className="text-slate-400" />
            {me?.name ? <>Logging as <b className="text-slate-700 dark:text-slate-200">{me.name}</b></> : <span className="text-amber-600 font-medium">Tap to set your ref name (so entries are attributed)</span>}
          </button>

          <div>
            <Label>Team</Label>
            {creatingNew ? (
              <div className="space-y-2">
                <input autoFocus value={newNumber} onChange={(e) => setNewNumber(e.target.value)} placeholder="Team number (e.g. 1234A)"
                  className="w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 font-mono focus:outline-none focus:ring-2 focus:ring-slate-300" />
                <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Team name (optional)"
                  className="w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 text-sm focus:outline-none focus:ring-2 focus:ring-slate-300" />
                {teams.length > 0 && <button onClick={() => setCreatingNew(false)} className="text-sm text-slate-500 dark:text-slate-400 underline">Pick an existing team instead</button>}
              </div>
            ) : (
              <div className="space-y-2">
                <input type="search" aria-label="Search violation teams" placeholder="Search team number or name" value={teamSearch} onChange={e=>setTeamSearch(e.target.value)} className="w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-sm" />
                <select aria-label="Violation team" value={team} onChange={(e) => setTeam(e.target.value)} className="w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-300">
                  {selectedLogTeam && !matchingLogTeams.some(t=>t.number===team) && <option value={team}>Selected: {team}{selectedLogTeam.name ? ` — ${selectedLogTeam.name}` : ""}</option>}
                  {matchingLogTeams.map((t) => <option key={t.number} value={t.number}>{t.number}{t.name ? ` — ${t.name}` : ""}</option>)}
                </select>
                {teamSearch && <p role="status" className="text-xs text-slate-500 dark:text-slate-400">{matchingLogTeams.length ? `${matchingLogTeams.length} matching team${matchingLogTeams.length===1?'':'s'}` : 'No matching teams. Your selected team has not changed.'}</p>}
              </div>
            )}
            {(() => {
              const rk = (teams.find((t) => t.number === team)?.photoKeys) || [];
              if (creatingNew || rk.length === 0) return null;
              return (
                <div className="mt-1.5">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">Robot on file:</span>
                  <div className="mt-1 flex gap-1.5 overflow-x-auto pb-1">
                    {rk.map((k) => {
                      const eliminationPicture = /\/elim_d\d+_/.test(k);
                      const slot = robotPhotoSlots(requiredRobotPhotos,isIQ).find((item) => item.key === robotPhotoAngle(eliminationPicture ? k.replace(/\/elim_d\d+_/, "/") : k));
                      return <div key={k} className={`w-[76px] shrink-0 rounded-md border p-1 text-center ${slot?.required ? "border-amber-400 bg-amber-50 dark:border-amber-600 dark:bg-amber-950/30" : "border-slate-200 bg-white dark:border-slate-600 dark:bg-slate-800"}`}>
                        <div className="flex justify-center"><Thumb pkey={k} onOpen={onOpenPhoto} compact /></div>
                        <span className="mt-0.5 block break-words text-[10px] font-bold leading-tight text-slate-800 dark:text-slate-100">{eliminationPicture ? `Elimination inspection - ${slot?.label || "Other view"}` : slot?.label || "Other view"}</span>
                        {slot?.required && <span className="block text-[9px] font-semibold uppercase leading-tight text-amber-700 dark:text-amber-300">Required</span>}
                      </div>;
                    })}
                  </div>
                </div>
              );
            })()}
          </div>

          <div>
            <Label>Match</Label>
            {teamScopedMatches && !creatingNew ? (
              <select
                value={matchPhase.startsWith("skills") ? matchPhase : matchPhase === "none" || !matchNum ? "none" : `${matchPhase}:${matchNum}`}
                onChange={(event) => {
                  if (event.target.value === "none") { setMatchPhase("none"); setMatchNum(""); return; }
                  if (event.target.value.startsWith("skills")) { setMatchPhase(event.target.value); setMatchNum(""); return; }
                  const [phase, number] = event.target.value.split(":");
                  setMatchPhase(phase);
                  setMatchNum(number);
                }}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-300"
              >
                <option value="none">Not tied to a match</option>
                <option value="skills">Skills (unspecified)</option>
                <option value="skills_driver">Driving Skills</option>
                <option value="skills_auto">Autonomous/Coding Skills</option>
                {selectedTeamMatches.map((scheduledMatch) => (
                  <option key={scheduledMatch.id} value={`${scheduledMatch.phase}:${scheduledMatch.num}`}>
                    {fmtMatch({ phase: scheduledMatch.phase, num: scheduledMatch.num })}{scheduledMatch.field ? ` · ${fieldDisplayName(scheduledMatch.field, fieldNames)}` : ""}
                  </option>
                ))}
              </select>
            ) : <div className="flex gap-2">
              <select value={matchPhase} onChange={(e) => { setMatchPhase(e.target.value); setMatchNum(""); }}
                className="flex-1 px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-300">
                {availablePhases(event).map((p) => <option key={p.key} value={p.key}>{p.label}</option>)}
              </select>
              {(() => {
                if (matchPhase === "none" || matchPhase.startsWith("skills")) return null;
                const count = phaseCount(matchPhase, event);
                if (count) return (
                  <select value={matchNum} onChange={(e) => setMatchNum(e.target.value)}
                    className="w-32 px-2 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 font-mono focus:outline-none focus:ring-2 focus:ring-slate-300">
                    <option value="">Match…</option>
                    {Array.from({ length: count }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{fmtMatch({ phase: matchPhase, num: String(n) })}</option>)}
                  </select>
                );
                return (<input value={matchNum} onChange={(e) => setMatchNum(e.target.value)} placeholder={matchPhase === "skills" ? "run" : "#"} inputMode="numeric"
                  className="w-24 px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 text-center focus:outline-none focus:ring-2 focus:ring-slate-300" />);
              })()}
            </div>}
            {matchPhase.startsWith("skills") && <label className="mt-2 block text-sm">Skills run number (optional)<input type="number" min="1" step="1" value={matchNum} onChange={e=>setMatchNum(e.target.value)} className="ml-2 min-h-[44px] w-24 rounded-lg border bg-transparent px-3 py-2"/><span className="mt-1 block text-xs text-slate-500">Skills violations do not require an imported match schedule.</span></label>}
            {teamScopedMatches && !creatingNew && selectedTeamMatches.length === 0 && !matchPhase.startsWith("skills") && <p className="text-[11px] text-amber-600 dark:text-amber-300 mt-1">No scheduled matches were found for Team {team}. Skills runs can still be recorded using the Skills options above.</p>}
            {fmtMatch({ phase: matchPhase, num: matchNum }) && (<p className="text-[11px] text-slate-400 mt-1">Recorded as <b className="font-mono text-slate-600 dark:text-slate-300">{fmtMatch({ phase: matchPhase, num: matchNum })}</b></p>)}
            {(() => {
              const m = matchNum && matchPhase !== "none" ? matches?.[matchPhase === "qual" ? String(matchNum) : `${matchPhase}-${matchNum}`] : null;
              if (!m) return null;
              const chip = (num, color) => {
                const on = !creatingNew && team === num;
                return (
                  <button key={num} onClick={() => { setCreatingNew(false); setTeam(num); }}
                    className={`px-2.5 py-1.5 rounded-lg text-sm font-mono font-semibold border-2 transition ${on
                      ? (color === "red" ? "bg-red-600 text-white border-red-600" : "bg-blue-600 text-white border-blue-600")
                      : (color === "red" ? "bg-red-50 text-red-700 border-red-200 hover:border-red-400" : "bg-blue-50 text-blue-700 border-blue-200 hover:border-blue-400")}`}>{num}</button>
                );
              };
              return (
                <div className="mt-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-2.5">
                  <p className="text-[11px] text-slate-400 mb-1.5">Teams in this match — tap the one that committed the violation:</p>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {isIQ ? iqTeams(m).map(n=>chip(n,"blue")) : <>{m.red.map((n) => chip(n, "red"))}<span className="text-slate-300 px-1">vs</span>{m.blue.map((n) => chip(n, "blue"))}</>}
                  </div>
                </div>
              );
            })()}
          </div>


          <div>
            <Label>Rules cited</Label>
            <div className="space-y-2">
              {selectedRules.map((r) => (
                <div key={r.code} className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2">
                  <div className="flex items-start gap-2">
                    <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 shrink-0">{fmtRule(r.code)}</span>
                    <span className="text-sm text-slate-500 dark:text-slate-400 flex-1">{r.desc || "Custom rule"}</span>
                    <button type="button" onClick={() => setSelectedRules((rs) => rs.filter((x) => x.code !== r.code))} className="text-slate-400 hover:text-red-600" title="Remove rule"><X size={16} /></button>
                  </div>
                  {type !== "inspection" && <div className="mt-2 flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300"><span>Violation type</span><select aria-label={`Violation type for ${fmtRule(r.code)}`} value={r.type} onChange={(event) => setSelectedRules((rs) => rs.map((rule) => rule.code === r.code ? { ...rule, type: event.target.value } : rule))} className="ml-auto rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-2 py-1.5 text-sm"><option value="minor">Minor</option><option value="major">Major</option></select></div>}
                  {!showRulePicker && <label className="mt-2 block text-sm">Notes for {fmtRule(r.code)}<textarea aria-label={`Notes for ${fmtRule(r.code)}`} value={ruleNotes[r.code] || ""} onChange={e=>setRuleNote(r.code,e.target.value)} rows={2} className="mt-1 w-full rounded-lg border bg-white dark:bg-slate-900 p-2"/></label>}
                </div>
              ))}
              <button type="button" onClick={() => setShowRulePicker(true)}
                className="w-full px-3 py-2.5 rounded-lg border border-dashed border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:border-slate-400">
                {selectedRules.length ? "Change rule selection" : "Select rules"}
              </button>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Select every rule that applies, then set each rule to Minor or Major. Rules with different types are saved as separate entries.</p>
          </div>

          {!showRulePicker && evidenceFields}
        </div>
        <div className="shrink-0 bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-700 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] flex gap-2 shadow-[0_-8px_20px_rgba(15,23,42,0.08)]">
          <button onClick={onClose} className="px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 font-medium text-slate-600 dark:text-slate-300">Cancel</button>
          {!showRulePicker && saveButton}
        </div>
      </div>
      {showRulePicker && (
        <RulePicker pinnedCodes={!isIQ && !["vexu","air"].includes(event.competitionProgram) ? ["SG9","SG10"] : []} ruleNotes={ruleNotes} onSetRuleNote={setRuleNote} entryFields={evidenceFields} entryFooter={saveButton} entryTitle={`Violation · ${creatingNew ? newNumber : team}${fmtMatch({phase:matchPhase,num:matchNum}) ? ` · ${fmtMatch({phase:matchPhase,num:matchNum})}` : ""}`} ruleDetails={isIQ?null:ruleDetails} onSetRuleDetails={setRuleDetails} rules={rules} knownRules={knownRules} eventId={event.id}
          selectedCodes={selectedRules.map((r) => r.code)}
          selectedRules={selectedRules} showRuleTypes={type !== "inspection"}
          onSetRuleType={(code, ruleType) => setSelectedRules((rs) => rs.map((rule) => rule.code === code ? { ...rule, type: ruleType } : rule))}
          onPickRule={(c, d) => { const clean = normNum(c).replace(/[<>]/g, ""); setSelectedRules((rs) => rs.some((r) => r.code === clean) ? rs.filter((r) => r.code !== clean) : [...rs, { code: clean, desc: d || ruleBook[clean] || knownRules[clean] || "", type: type === "major" ? "major" : "minor" }]); }}
          onPickCustom={(c) => { const clean = normNum(c).replace(/[<>]/g, ""); setSelectedRules((rs) => rs.some((r) => r.code === clean) ? rs.filter((r) => r.code !== clean) : [...rs, { code: clean, desc: ruleBook[clean] || knownRules[clean] || "", type: type === "major" ? "major" : "minor" }]); }}
          onClose={() => setShowRulePicker(false)} />
      )}
    </div>
  );
}

function RuleViolationDetails({code,details,onChange}) { return <>
            {code==='SG9'&&<fieldset className="mb-3 rounded-lg border border-slate-200 dark:border-slate-700 p-3 space-y-2">
              <legend className="text-sm font-semibold">SG9 details (optional)</legend>
              <label className="block text-sm">What happened?<select aria-label="What happened?" value={details.sg9Action} onChange={e=>onChange(d=>({...d,sg9Action:e.target.value,sg9Count:''}))} className="mt-1 w-full min-h-[44px] rounded-lg border bg-white dark:bg-slate-800 p-2"><option value="">Select action</option>{['Touch','Descore','Cover','Push'].map(action=><option key={action} value={action}>{action}</option>)}</select></label>
              {['Touch','Descore'].includes(details.sg9Action)&&<label className="block text-sm">{details.sg9Action==='Touch'?'SG9: How many touched?':'SG9: How many descored?'}<input type="number" min="1" step="1" inputMode="numeric" value={details.sg9Count} onChange={e=>onChange(d=>({...d,sg9Count:e.target.value}))} className="mt-1 w-full min-h-[44px] rounded-lg border bg-transparent p-2"/></label>}
            </fieldset>}
            {code==='SG10'&&<fieldset className="mb-3 rounded-lg border border-slate-200 dark:border-slate-700 p-3">
              <legend className="text-sm font-semibold">SG10 details (optional)</legend>
              <label className="block text-sm">SG10: How many descored?<input type="number" min="1" step="1" inputMode="numeric" value={details.sg10Count} onChange={e=>onChange(d=>({...d,sg10Count:e.target.value}))} className="mt-1 w-full min-h-[44px] rounded-lg border bg-transparent p-2"/></label>
            </fieldset>}
</>; }

/* ============================ RULE PICKER ============================ */
function RulePicker({ pinnedCodes=[], ruleNotes={}, onSetRuleNote, entryFields, entryFooter, entryTitle, ruleDetails, onSetRuleDetails, rules, knownRules, eventId, selectedCodes = [], selectedRules = [], showRuleTypes = true, onSetRuleType, onPickRule, onPickCustom, onClose }) {
  const ruleScrollRef=React.useRef(null), pendingRuleScroll=React.useRef(null);
  React.useLayoutEffect(()=>{
    const code=pendingRuleScroll.current;
    if(!code || !selectedCodes.includes(code))return;
    const form=Array.from(ruleScrollRef.current?.querySelectorAll('[data-rule-form]') || []).find(node=>node.dataset.ruleForm===code);
    if(form){pendingRuleScroll.current=null;form.scrollIntoView({block:'start',behavior:'auto'});}
  },[selectedCodes.join('|')]);
  const [q, setQ] = useState("");
  const [favoriteCodes, setFavoriteCodes] = useState(() => { try { return JSON.parse(localStorage.getItem(`refosRuleFavorites:${eventId}`) || "[]"); } catch { return []; } });
  const [recentCodes, setRecentCodes] = useState(() => { try { return JSON.parse(localStorage.getItem(`refosRecentRules:${eventId}`) || "[]"); } catch { return []; } });
  const query = q.trim();
  const uq = query.toUpperCase();
  const book = rules || [];
  const bookCodes = new Set(book.map((r) => r.code));
  const custom = Object.keys(knownRules || {}).filter((c) => !bookCodes.has(c)).map((c) => ({ code: c, desc: knownRules[c], category: "Previously used" }));
  const all = [...book, ...custom];
  const byCode = new Map(all.map((r) => [r.code, r]));
  const toggleFavorite = (code, e) => {
    e?.stopPropagation();
    const next = favoriteCodes.includes(code) ? favoriteCodes.filter((c) => c !== code) : [...favoriteCodes, code];
    setFavoriteCodes(next); localStorage.setItem(`refosRuleFavorites:${eventId}`, JSON.stringify(next));
  };
  const rememberRule = (code) => {
    const next = [code, ...recentCodes.filter((c) => c !== code)].slice(0, 8);
    setRecentCodes(next); localStorage.setItem(`refosRecentRules:${eventId}`, JSON.stringify(next));
  };
  const chooseRule = (r) => { if(entryFields&&!selectedCodes.includes(r.code))pendingRuleScroll.current=r.code;rememberRule(r.code); onPickRule(r.code, r.desc); setQ(""); };
  const filtered = query ? all.filter((r) => r.code.toUpperCase().includes(uq) || (r.desc || "").toUpperCase().includes(uq)) : all;
  const groups = [];
  if (!query) {
    const favorites = favoriteCodes.map((c) => byCode.get(c)).filter(Boolean);
    const recent = recentCodes.map((c) => byCode.get(c)).filter(Boolean);
    if (favorites.length) groups.push({ cat: "Favorites", items: favorites });
    if (recent.length) groups.push({ cat: "Recently used", items: recent });
  }
  const idx = {};
  for (const r of filtered) {
    if (!(r.category in idx)) { idx[r.category] = groups.length; groups.push({ cat: r.category, items: [] }); }
    groups[idx[r.category]].items.push(r);
  }
  if(entryFields && selectedCodes.length){
    for(const group of groups)group.items=group.items.filter(rule=>!selectedCodes.includes(rule.code));
    const selectedGroup={cat:'Selected rules',selected:true,items:selectedRules.map(rule=>byCode.get(rule.code)||{...rule,category:'Custom'})};
    if(query)groups.push(selectedGroup);else groups.unshift(selectedGroup);
  }
  const exact = all.some((r) => r.code.toUpperCase() === uq);
  const showCustom = query && !exact;
  return createPortal(
    <div className="fixed inset-0 z-[100] h-[100dvh] min-h-0 bg-white dark:bg-slate-800 flex flex-col font-sans overflow-hidden">
      <div className="px-3 py-3 pt-[max(0.75rem,env(safe-area-inset-top))] border-b border-slate-200 dark:border-slate-700 flex items-center gap-2 shrink-0">
        <button onClick={onClose} className="refos-back-button"><ChevronLeft size={22} /> Back</button>
        <h2 className="font-bold text-slate-900 dark:text-slate-100 flex-1">{entryTitle || "Cite rules"}</h2>
        {!entryFooter && <button type="button" onClick={onClose} className="hidden sm:block px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-sm font-semibold">Done{selectedCodes.length ? ` (${selectedCodes.length})` : ""}</button>}
      </div>
      {pinnedCodes.some(code=>byCode.has(code)) && <div role="group" aria-label="Quick select rules" className="shrink-0 flex items-center gap-2 border-b border-slate-200 dark:border-slate-700 px-3 py-2 bg-slate-50 dark:bg-slate-900">
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Quick select</span>
        {pinnedCodes.map(code=>byCode.get(code)).filter(Boolean).map(rule=><button key={rule.code} type="button" aria-label={`Quick select ${fmtRule(rule.code)}`} aria-pressed={selectedCodes.includes(rule.code)} onClick={()=>chooseRule(rule)} className={`min-h-[44px] rounded-lg border px-4 py-2 font-mono font-bold ${selectedCodes.includes(rule.code)?"border-emerald-600 bg-emerald-600 text-white":"border-slate-300 bg-white text-slate-900 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"}`}>{fmtRule(rule.code)}</button>)}
      </div>}
      <div className="p-3 border-b border-slate-100 shrink-0">
        <div className="relative">
          <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search code or description"
            className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 focus:outline-none focus:ring-2 focus:ring-slate-300" />
        </div>
      </div>
      <div ref={ruleScrollRef} className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y [-webkit-overflow-scrolling:touch]">
        {showCustom && (
          <button onClick={() => {const code=uq.replace(/[<>]/g, "");if(entryFields&&!selectedCodes.includes(code))pendingRuleScroll.current=code;onPickCustom(code);setQ("");}} className="w-full text-left px-4 py-3 border-b border-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 dark:bg-slate-900">
            <span className="font-mono font-bold text-slate-900 dark:text-slate-100">Use {fmtRule(uq)}</span>
            <span className="text-sm text-slate-500 dark:text-slate-400 ml-2">custom — not in the rulebook</span>
          </button>
        )}
        {groups.length === 0 && !showCustom && <p className="text-center text-slate-400 py-10">No rules match.</p>}
        {groups.filter(g=>g.items.length).map((g) => (
          <div key={g.cat}>
            <div className="sticky top-0 bg-slate-100 dark:bg-slate-700 px-4 py-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">{g.cat}</div>
            {g.items.map((r) => (
              <div key={`${g.cat}-${r.code}`} data-rule-form={g.selected?r.code:undefined} className="scroll-mt-10 flex flex-wrap items-center border-b border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700">
                <button onClick={() => chooseRule(r)} className="flex-1 min-w-0 text-left px-4 py-2.5 flex gap-3 items-center">
                  <span className={`w-5 h-5 shrink-0 rounded border grid place-items-center ${selectedCodes.includes(r.code) ? "bg-emerald-600 border-emerald-600 text-white" : "border-slate-300 dark:border-slate-600"}`}>{selectedCodes.includes(r.code) ? "✓" : ""}</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-slate-100 w-16 shrink-0">{fmtRule(r.code)}</span>
                  <span className="text-sm text-slate-600 dark:text-slate-300">{r.desc}</span>
                </button>
                {showRuleTypes && selectedCodes.includes(r.code) && <div className="flex shrink-0 items-center gap-1 px-2 py-1" role="group" aria-label={`Violation type for ${fmtRule(r.code)}`}>
                  {["minor", "major"].map((ruleType) => <button key={ruleType} type="button" onClick={() => onSetRuleType(r.code, ruleType)} aria-pressed={(selectedRules.find((rule) => rule.code === r.code)?.type || "minor") === ruleType} className={`rounded-md border px-2 py-1.5 text-xs font-bold ${selectedRules.find((rule) => rule.code === r.code)?.type === ruleType ? ruleType === "major" ? "border-red-600 bg-red-600 text-white" : "border-amber-500 bg-amber-500 text-white" : "border-slate-300 bg-white text-slate-600 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200"}`}>{ruleType === "major" ? "Major" : "Minor"}</button>)}
                </div>}
                <button type="button" onClick={(e) => toggleFavorite(r.code, e)} className={`px-3 shrink-0 ${favoriteCodes.includes(r.code) ? "text-amber-500" : "text-slate-300 hover:text-amber-500"}`}>
                  <Star size={17} fill={favoriteCodes.includes(r.code) ? "currentColor" : "none"} />
                </button>
                {ruleDetails&&selectedCodes.includes(r.code)&&['SG9','SG10'].includes(r.code)&&groups.find(group=>group.items.some(item=>item.code===r.code))?.cat===g.cat&&<div className="w-full px-4 pb-3"><RuleViolationDetails code={r.code} details={ruleDetails} onChange={onSetRuleDetails}/></div>}
                {entryFields && g.selected && <label className="block w-full px-4 pb-3 text-sm font-semibold">Notes for {fmtRule(r.code)}<textarea aria-label={`Notes for ${fmtRule(r.code)}`} value={ruleNotes[r.code] || ""} onChange={e=>onSetRuleNote(r.code,e.target.value)} rows={2} placeholder="What happened for this rule?" className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-normal"/></label>}
              </div>
            ))}
            {g.selected && <div className="border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 p-4">{entryFields}</div>}
          </div>
        ))}
      </div>
      {entryFooter ? <div className="shrink-0 flex border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">{entryFooter}</div> : <div className="shrink-0 border-t border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800 px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:hidden">
        <button type="button" onClick={onClose} className="w-full rounded-lg bg-slate-900 px-4 py-3 text-white dark:bg-slate-100 dark:text-slate-900 font-bold">Done{selectedCodes.length ? ` (${selectedCodes.length})` : ""}</button>
      </div>}
    </div>, document.body
  );
}

/* ============================ MATCH LIST ============================ */

// Match browsing: preserve selected phase and field filters when returning from match details.
function MatchList({ isAIR=false, zipTiePhotos = {}, fixedTab, remembered, isIQ=false, tmTimes=[], eventTimezone='UTC', tmActivity, matches, teamName, teamRank = {}, viols, fieldLog = [], query, setQuery, onOpen, canAdd, onAddMatch, emcee, fieldNames = DEFAULT_FIELD_NAMES }) {
  const [field, updateField] = useState(() => remembered?.current.field ?? "all");
  const setField = value => {
    if (remembered) remembered.current.field = value;
    updateField(value);
  };
  const [liveNow, setLiveNow] = useState(Date.now);
  useEffect(() => { const timer = setInterval(() => setLiveNow(Date.now()), 5000); return () => clearInterval(timer); }, []);
  const liveHighlights = tmMatchHighlights(matches, tmActivity, liveNow);
  const currentMatches = Object.values(matches || {}).filter(row => liveHighlights[row.id] === 'current').sort((a, b) => a.num - b.num);
  const all = Object.values(matches);
  const hasPractice = all.some(m => m.phase === "practice");
  const hasElims = !isIQ && all.some((m) => m.phase && m.phase !== "qual" && m.phase !== "practice");
  const [selectedTab, updateTab] = useState(() => remembered?.current.tab ?? (hasElims ? "elim" : "qual"));
  const tab = fixedTab ?? selectedTab;
  const setTab = value => {
    if (remembered) remembered.current.tab = value;
    updateTab(value);
  };

  // Elimination matches take priority once they exist. This also handles the
  // normal async load where MatchList first renders before matches arrive.
  useEffect(() => {
    if (fixedTab || remembered?.current.hasElims === hasElims) return;
    if (remembered) remembered.current.hasElims = hasElims;
    if (hasElims) {
      setTab("elim");
      setField("all");
    } else {
      setTab("qual");
    }
  }, [hasElims, fixedTab, remembered]);

  const replayEntries = fieldLog.filter((e) => e.kind === "replay" && e.matchId);
  const replaySet = new Set(replayEntries.map((e) => e.matchId));
  const replayByMatch = Object.fromEntries(replayEntries.map((entry) => [entry.matchId, entry]));
  const timeoutSet = new Set(fieldLog.filter((e) => e.kind === "timeout" && e.matchId).map((e) => e.matchId));
  const faultSet = new Set(fieldLog.filter((e) => e.kind === "field_fault" && e.matchId).map((e) => e.matchId));
  const inTab = all.filter(m => fixedTab ? m.phase === fixedTab : tab === "practice" ? m.phase === "practice" : tab === "elim" ? m.phase && m.phase !== "qual" && m.phase !== "practice" : m.phase !== "practice" && (isIQ || (m.phase || "qual") === "qual"));
  const PHASE_ORDER = { qual: 0, practice: 1, r16: 2, qf: 3, sf: 4, final: 5 };
  const list = inTab.sort((a, b) => (PHASE_ORDER[a.phase] - PHASE_ORDER[b.phase]) || tmMatchOrder(a,b));
  const fields = [...new Set(list.map((m) => canonicalFieldKey(m.field)).filter(Boolean))].sort();
  const vcount = {};
  for (const v of viols) {
    if (!v.match || !v.match.phase || v.match.phase === "none" || v.match.num == null) continue;
    const id = v.match.phase === "qual" ? String(v.match.num) : `${v.match.phase}-${v.match.num}`;
    vcount[id] = (vcount[id] || 0) + 1;
  }
  const q = query.trim().toUpperCase();
  const base = field === "all" || !fields.includes(field) ? list : list.filter((m) => canonicalFieldKey(m.field) === field);
  const filtered = q
    ? base.filter((m) => String(m.num) === q || String(m.num).startsWith(q) || (m.label || "").toUpperCase().includes(q) || m.red.some((t) => t.includes(q)) || m.blue.some((t) => t.includes(q)))
    : base;
  const rowLabel = (m) => (eliminationGameLabel(m, matches) || (m.phase==='qual'?`Q${m.num}`:fmtMatch({ phase: m.phase, num: m.num })) || m.label || `${m.phase} ${m.num}`);
  return (
    <>
      {isIQ&&!isAIR&&<p className="mb-3 text-xs text-slate-600 dark:text-slate-300">Partner colors: <span className="text-red-700 dark:text-red-300">Team 1 · Red</span> · <span className="text-blue-700 dark:text-blue-300">Team 2 · Blue</span></p>}
      {currentMatches.map(current => <button key={current.id} type="button" onClick={() => onOpen(current.id)} className="min-h-[44px] px-3 py-2 mb-3 mr-2 rounded-lg border border-emerald-500 bg-emerald-50 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-200 text-sm font-semibold">Jump to current match · {current.phase === 'qual' ? `Q${current.num}` : (fmtMatch({ phase: current.phase, num: current.num }) || current.label)}</button>)}
      {!emcee && replaySet.size > 0 && (
        <div className="mb-3 rounded-xl border border-amber-300 bg-amber-50 dark:bg-amber-950/40 dark:border-amber-800 p-3">
          <p className="text-xs font-bold uppercase tracking-wide text-amber-700 dark:text-amber-300 mb-1.5 flex items-center gap-1"><RefreshCw size={13} /> Matches to re-run ({replaySet.size})</p>
          <div className="flex flex-wrap gap-1.5">
            {all.filter((m) => replaySet.has(m.id)).sort((a, b) => a.num - b.num).map((m) => (
              <button key={m.id} onClick={() => onOpen(m.id)} title={replayByMatch[m.id]?.note || "Replay reason not recorded"} className="text-left px-2 py-1 rounded-md bg-white dark:bg-slate-800 border border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-200">
                <span className="block font-mono text-xs font-bold">{eliminationGameLabel(m, matches) || fmtMatch(m) || m.label}</span>
                {replayByMatch[m.id]?.note && <span className="block text-[10px] font-semibold max-w-[180px] truncate">{replayByMatch[m.id].note}</span>}
              </button>
            ))}
          </div>
        </div>
      )}
      {!fixedTab && (hasPractice || (!isIQ && (hasElims || canAdd))) && (
        <div className="flex gap-1.5 mb-3">
          {[["qual", "Qualifications"], ...(hasPractice ? [["practice", "Practice"]] : []), ...(!isIQ ? [["elim", "Eliminations"]] : [])].map(([k, lbl]) => (
            <button key={k} aria-pressed={tab === k} onClick={() => { setTab(k); setField("all"); }}
              className={`flex-1 px-3 py-2 rounded-lg text-sm font-semibold border ${tab === k ? "bg-[#0D0F32] text-white border-[#0D0F32]" : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700"}`}>{lbl}</button>
          ))}
        </div>
      )}
      {fields.length > 1 && (
        <div className="flex gap-1.5 mb-3 overflow-x-auto">
          {["all", ...fields].map((f) => (
            <button key={f} onClick={() => setField(f)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap border ${field === f ? "bg-[#0D0F32] text-white border-[#0D0F32]" : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:border-slate-600"}`}>
              {f === "all" ? "All fields" : fieldDisplayName(f, fieldNames)}
            </button>
          ))}
        </div>
      )}
      <div className="relative mb-4">
        <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search match # or team"
          className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-slate-300" />
      </div>
      {tab === "elim" && canAdd && (
        <button onClick={onAddMatch} className="w-full mb-3 py-2.5 rounded-xl border border-dashed border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 font-medium flex items-center justify-center gap-2 hover:border-slate-400"><Plus size={16} /> Add elimination match</button>
      )}
      {filtered.length === 0 ? (
        <Empty title={tab === "practice" ? "No practice matches" : tab === "elim" ? "No elimination matches" : "No matches"} sub={tab === "elim" ? (canAdd ? "Add an elimination match, or import the bracket from Tournament Manager." : "Elimination matches will appear here once loaded.") : "Try a different match number or team."} />
      ) : (
        <ul className="refos-match-list space-y-2">
          {filtered.map((m,index) => (
            <li key={m.id}>
              {tab === "elim" && eliminationPairingKey(m)!==eliminationPairingKey(filtered[index-1]||{}) && <h3 className="pt-3 pb-2 font-semibold">{eliminationPairingLabel(m)}</h3>}
              <button onClick={() => onOpen(m.id)} className={`w-full text-left rounded-xl border px-4 py-3 flex flex-wrap sm:flex-nowrap items-center gap-3 hover:shadow-sm transition ${liveHighlights[m.id] === 'current' ? 'bg-emerald-50 dark:bg-emerald-950 border-emerald-500 dark:border-emerald-500' : liveHighlights[m.id] === 'upcoming' ? 'bg-amber-50 dark:bg-amber-950 border-amber-500 dark:border-amber-500' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-slate-300'}`}>
                <span className="font-mono font-bold text-slate-900 dark:text-slate-100 w-14 shrink-0">{rowLabel(m)}</span>
                <div className="flex-1 min-w-0 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-sm font-mono">
                  <span className={isIQ?"text-slate-800 dark:text-slate-100 font-semibold":"text-red-700 dark:text-red-300 font-semibold"}>{isIQ?iqTeams(m).map((number,index)=><React.Fragment key={number}>{index>0&&<span className="text-slate-500"> + </span>}<span title={iqStartingPosition(index).label} className={index===0?"text-red-700 dark:text-red-300":"text-blue-700 dark:text-blue-300"}>{number}</span></React.Fragment>):m.red.join("  ")}</span>
                  {!isIQ && <span className="text-slate-500 dark:text-slate-400 font-sans">vs</span>}
                  {!isIQ && <span className="text-blue-700 dark:text-blue-300 font-semibold">{m.blue.join("  ")}</span>}
                </div>
                <ScheduledMatchTime match={m} times={tmTimes} zone={eventTimezone}/>
                {liveHighlights[m.id] && <span className={`text-xs font-semibold shrink-0 ${liveHighlights[m.id] === 'current' ? 'text-emerald-800 dark:text-emerald-200' : 'text-amber-800 dark:text-amber-200'}`}>{liveHighlights[m.id] === 'current' ? 'Playing now' : 'Up next'}</span>}
                {m.field && <span className="text-[11px] text-slate-600 dark:text-slate-300 shrink-0">{fieldDisplayName(m.field, fieldNames)}</span>}
                {isIQ && m.redScore != null && <span className="font-mono text-sm font-bold shrink-0 text-slate-800 dark:text-slate-100">Shared score: {m.redScore}</span>}
                {!isIQ && m.redScore != null && m.blueScore != null && (
                  <span aria-label={`Score: red ${m.redScore}, blue ${m.blueScore}`} className="font-mono text-sm font-bold shrink-0"><span className="text-slate-500 mr-1">Score</span><span className="text-red-700 dark:text-red-300">{m.redScore}</span><span className="text-slate-500 dark:text-slate-400"> – </span><span className="text-blue-700 dark:text-blue-300">{m.blueScore}</span></span>
                )}
                {!isIQ && eliminationResultLabel(m) && <span className="text-xs font-semibold text-amber-800 dark:text-amber-200">{eliminationResultLabel(m)}</span>}
                {(m.redScore == null || (!isIQ && m.blueScore == null)) && <span className="text-xs text-slate-500 shrink-0">Awaiting score</span>}
                {!emcee && replaySet.has(m.id) && <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-bold border bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-900/40 dark:text-amber-200 dark:border-amber-700 shrink-0"><RefreshCw size={10} /> REPLAY</span>}
                {!isIQ && !emcee && timeoutSet.has(m.id) && <span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-bold border bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-900/40 dark:text-blue-200 dark:border-blue-700 shrink-0">TO</span>}
                {!emcee && faultSet.has(m.id) && <span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-bold border bg-red-100 text-red-700 border-red-300 dark:bg-red-900/40 dark:text-red-200 dark:border-red-700 shrink-0">FAULT</span>}
                {!emcee && vcount[m.id] ? <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-xs font-semibold border bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-600 shrink-0">{vcount[m.id]}</span> : null}
                <ChevronRight size={16} className="text-slate-300 shrink-0" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function AwpStep({ label, sub, val, set }) {
  return (
    <div className="flex items-center justify-between">
      <div><div className="text-sm font-medium text-slate-700 dark:text-slate-200">{label}</div><div className="text-[11px] text-slate-400">{sub}</div></div>
      <div className="flex items-center gap-2">
        <button onClick={() => set(Math.max(0, val - 1))} className="w-8 h-8 rounded-lg border border-slate-300 dark:border-slate-600 text-lg font-bold leading-none">−</button>
        <span className="w-7 text-center font-mono font-bold text-lg">{val}</span>
        <button onClick={() => set(val + 1)} className="w-8 h-8 rounded-lg border border-slate-300 dark:border-slate-600 text-lg font-bold leading-none">+</button>
      </div>
    </div>
  );
}

function AwpAlliance({ color, th, state, onChange }) {
  const { pins, goals, perim, noViol } = state;
  const pinsOk = pins >= th.pins, goalsOk = goals >= th.goals;
  const pass = pinsOk && goalsOk && perim && noViol;
  const isRed = color === "red";
  return (
    <div className={`rounded-lg border p-3 space-y-2 ${isRed ? "border-red-200 dark:border-red-900 bg-red-50/40 dark:bg-red-950/20" : "border-blue-200 dark:border-blue-900 bg-blue-50/40 dark:bg-blue-950/20"}`}>
      <div className={`text-xs font-bold uppercase tracking-wide ${isRed ? "text-red-700 dark:text-red-300" : "text-blue-700 dark:text-blue-300"}`}>{color} alliance</div>
      <AwpStep label="Pin Halves Scored" sub={`Need ${th.pins}+`} val={pins} set={(n) => onChange({ pins: n })} />
      <AwpStep label="Goals with 2+ Pin Halves" sub={`Need ${th.goals}+`} val={goals} set={(n) => onChange({ goals: n })} />
      <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200"><input type="checkbox" checked={perim} onChange={(e) => onChange({ perim: e.target.checked })} className="w-4 h-4 accent-emerald-600" /> Robots off the Field Perimeter</label>
      <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200"><input type="checkbox" checked={noViol} onChange={(e) => onChange({ noViol: e.target.checked })} className="w-4 h-4 accent-emerald-600" /> No auton violations</label>
      <div className={`rounded-lg p-2.5 text-sm font-bold ${pass ? "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800" : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700"}`}>
        {pass ? "\u2713 AWP can be awarded" : "AWP not met yet"}
        {!pass && (
          <ul className="mt-1 font-normal text-xs space-y-0.5">
            {!pinsOk && <li>• {th.pins}+ Pin Halves (have {pins})</li>}
            {!goalsOk && <li>• {th.goals}+ Goals with 2+ Pin Halves (have {goals})</li>}
            {!perim && <li>• Both robots off the Field Perimeter</li>}
            {!noViol && <li>• No auton violations</li>}
          </ul>
        )}
      </div>
    </div>
  );
}

// AWP (Autonomous Win Point) checklist — a manual aid for the head ref. No live field
// data exists in the app, so the ref enters what they saw at the end of auton for BOTH
// alliances at once and this evaluates each against the v2.0 criteria.
// Signature/Worlds-qualifying = 7 Pins / 3 Goals; standard events = 6 Pins / 2 Goals.
// "Save to match log" writes the result to the field log so the match can be referenced later.
function AwpChecker({ onSave }) {
  const [sig, setSig] = useState(true);
  const [red, setRed] = useState({ pins: 0, goals: 0, perim: true, noViol: true });
  const [blue, setBlue] = useState({ pins: 0, goals: 0, perim: true, noViol: true });
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");
  const th = sig ? { pins: 7, goals: 3 } : { pins: 6, goals: 2 };
  const summarize = (label, s) => {
    const ok = s.pins >= th.pins && s.goals >= th.goals && s.perim && s.noViol;
    const gaps = [];
    if (s.pins < th.pins) gaps.push(`pins ${s.pins}/${th.pins}`);
    if (s.goals < th.goals) gaps.push(`goals ${s.goals}/${th.goals}`);
    if (!s.perim) gaps.push("on perimeter");
    if (!s.noViol) gaps.push("auton violation");
    return `${label}: ${ok ? "MET" : "NOT met"} (${s.pins}P/${s.goals}G${!ok && gaps.length ? " — " + gaps.join(", ") : ""})`;
  };
  const doSave = async () => {
    if (!onSave) return;
    const note = `AWP ${sig ? "Sig 7/3" : "Std 6/2"} — ${summarize("Red", red)}; ${summarize("Blue", blue)}`;
    setSaving(true);
    try {
      await onSave(note);
      setSavedMsg("Saved to the match log ✓");
      setTimeout(() => setSavedMsg(""), 3000);
    } catch (e) {
      alert(e.message || "Couldn't save the AWP result.");
    } finally { setSaving(false); }
  };
  return (
    <div className="mt-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-3 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs text-slate-500 dark:text-slate-400">Criteria (exclude anything across the auton line)</span>
        <div className="flex gap-1 shrink-0">
          <button onClick={() => setSig(true)} className={`px-2 py-1 rounded-md text-xs font-semibold border ${sig ? "bg-[#0D0F32] text-white border-[#0D0F32]" : "bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-300 border-slate-300 dark:border-slate-600"}`}>Signature 7/3</button>
          <button onClick={() => setSig(false)} className={`px-2 py-1 rounded-md text-xs font-semibold border ${!sig ? "bg-[#0D0F32] text-white border-[#0D0F32]" : "bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-300 border-slate-300 dark:border-slate-600"}`}>Standard 6/2</button>
        </div>
      </div>
      <div className="grid sm:grid-cols-2 gap-3">
        <AwpAlliance color="red" th={th} state={red} onChange={(patch) => setRed((s) => ({ ...s, ...patch }))} />
        <AwpAlliance color="blue" th={th} state={blue} onChange={(patch) => setBlue((s) => ({ ...s, ...patch }))} />
      </div>
      {onSave && (
        <button onClick={doSave} disabled={saving} className="w-full py-2.5 rounded-lg bg-[#0D0F32] text-white font-semibold flex items-center justify-center gap-2 disabled:bg-slate-300 hover:bg-[#171a45]"><Save size={16} /> {saving ? "Saving…" : "Save result to match log"}</button>
      )}
      {savedMsg && <p className="text-xs text-emerald-600 dark:text-emerald-400 text-center font-medium">{savedMsg}</p>}
      <p className="text-[11px] text-slate-400">Manual aid — enter what you saw at the end of auton. It changes no scores; Tournament Manager records the official AWP. Saving keeps a copy in this match's log for later reference. Every saved result is also collected in the <b>AWP tab</b>, where you can see the match and which criteria each alliance met.</p>
    </div>
  );
}

const REPLAY_REASONS = ["Field fault", "Scoring or timer issue", "Match started incorrectly", "Safety interruption", "External interference", "Other"];

// Match workspace: teams, scores, violations, and permitted field operations.
function MatchDetail({ statsEventCode, statsEventId, eventStandings = {}, eventRecords = {}, isAIR=false, onViewTeamHistory, judgeNoteContext, configurationWarnings = {}, zipTiePhotos = {}, isIQ=false, tmTimes=[], eventTimezone='UTC', tmActivity, match, matches, teamName, teamRank = {}, teamWatch = {}, viols, onNav, onLogTeam, onOpenPhoto, onDeleteViolation, onEditViolation, canManageViolation, fieldLog = [], fieldResetChecks = [], onVerifyFieldReset, onResetFieldReset, onAddField, onRemoveField, meName, canDelete, emcee, fieldNames = DEFAULT_FIELD_NAMES }) {
  const league = useContext(LeagueUiContext);
  const [toOpen, setToOpen] = useState(false);
  const [toAlliance, setToAlliance] = useState("red");
  const [toTeam, setToTeam] = useState("");
  const [faultOpen, setFaultOpen] = useState(false);
  const [faultNote, setFaultNote] = useState("");
  const [replayOpen, setReplayOpen] = useState(false);
  const [replayReason, setReplayReason] = useState("");
  const [replayDetails, setReplayDetails] = useState("");
  const [awpOpen, setAwpOpen] = useState(false);
  const [fieldResetOpen, setFieldResetOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [liveNow, setLiveNow] = useState(Date.now);
  useEffect(() => { const timer = setInterval(() => setLiveNow(Date.now()), 5000); return () => clearInterval(timer); }, []);
  const liveHighlights = tmMatchHighlights(matches || {}, tmActivity, liveNow);
  const currentMatches = Object.values(matches || {}).filter(row => liveHighlights[row.id] === 'current').sort((a, b) => a.num - b.num);
  if (!match) return <Empty title="Match not found" sub="This match isn't in the loaded schedule." />;
  if(isIQ && (iqTeams(match).length>2 || match.blueScore!=null))return <Empty title="Import a teamwork schedule" sub="This match contains opposing alliances or scores." />;
  const m = match;
  const heading = eliminationGameLabel(m, matches) || (m.phase==='qual'?`Q${m.num}`:fmtMatch({ phase: m.phase, num: m.num })) || m.label || `${m.phase} ${m.num}`;
  const matchEntries = fieldLog.filter((e) => e.matchId === m.id).sort((a, b) => b.createdAt - a.createdAt);
  const replayEntry = matchEntries.find((e) => e.kind === "replay");
  const awpEntry = matchEntries.find((e) => e.kind === "awp");
  const matchFieldResetChecks = fieldResetChecks
    .filter((e) => e.matchId === m.id)
    .sort((a, b) => Number(a.quadrant) - Number(b.quadrant));
  const fieldResetCount = new Set(matchFieldResetChecks.map((e) => Number(e.quadrant))).size;
  const allTimeouts = fieldLog.filter((e) => e.kind === "timeout");
  const allianceTeams = toAlliance === "red" ? (m.red || []) : (m.blue || []);
  const isElim = !isIQ && m.phase && m.phase !== "qual" && m.phase !== "practice";
  const doTimeout = async () => {
    if (busy) return;
    // one timeout per alliance for the whole elimination bracket — an alliance is its set of teams
    const usedTeams = new Set();
    for (const e of allTimeouts) {
      const roster = (e.teams && e.teams.length) ? e.teams : (e.team ? [e.team] : []);
      roster.forEach((t) => usedTeams.add(t));
    }
    const clash = allianceTeams.find((t) => usedTeams.has(t));
    if (clash) {
      if (!confirm(`This alliance already used its timeout — each alliance gets only one for the elimination bracket. Log another anyway?`)) return;
    } else if (toTeam && usedTeams.has(toTeam)) {
      if (!confirm(`Team ${toTeam} already called a timeout. Log another anyway?`)) return;
    }
    setBusy(true);
    try { await onAddField({ kind: "timeout", matchId: m.id, matchRef: heading, alliance: toAlliance, team: toTeam || "", teams: allianceTeams, note: "" }); setToOpen(false); setToTeam(""); setToAlliance("red"); }
    catch (e) { alert("Could not save: " + (e.message || e)); }
    setBusy(false);
  };
  const doFault = async () => {
    if (busy) return; setBusy(true);
    try { await onAddField({ kind: "field_fault", matchId: m.id, matchRef: heading, note: faultNote.trim() }); setFaultOpen(false); setFaultNote(""); }
    catch (e) { alert("Could not save: " + (e.message || e)); }
    setBusy(false);
  };
  const toggleReplay = async () => {
    if (busy) return;
    if (!replayEntry) { setReplayOpen(true); setFaultOpen(false); setToOpen(false); return; }
    if (!confirm(`Remove the replay flag from ${heading}?`)) return;
    setBusy(true);
    try {
      await onRemoveField(replayEntry.id);
    } catch (e) { alert("Could not save: " + (e.message || e)); }
    setBusy(false);
  };
  const saveReplay = async () => {
    if (busy || !replayReason || (replayReason === "Other" && !replayDetails.trim())) return;
    setBusy(true);
    try {
      const note = replayDetails.trim() ? `${replayReason}: ${replayDetails.trim()}` : replayReason;
      await onAddField({ kind: "replay", matchId: m.id, matchRef: heading, field: m.field || "", note });
      setReplayOpen(false); setReplayReason(""); setReplayDetails("");
    } catch (e) { alert("Could not save: " + (e.message || e)); }
    setBusy(false);
  };
  // siblings in the same phase, ordered by num, for prev/next + jump
  const siblings = Object.values(matches || {}).filter((x) => (x.phase || "qual") === (m.phase || "qual")).sort((a, b) => a.num - b.num);
  const ids = siblings.map((x) => x.id);
  const idx = ids.indexOf(m.id);
  const prev = idx > 0 ? ids[idx - 1] : null;
  const next = idx >= 0 && idx < ids.length - 1 ? ids[idx + 1] : null;
  const mv = viols.filter((v) => (!league || (v.sessionId || league.legacySessionId) === league.session.id) && v.match && v.match.phase === m.phase && String(v.match.num) === String(m.num)).sort((a, b) => b.createdAt - a.createdAt);
  const stat = {};
  for (const v of viols) {
    const t = v.team;
    stat[t] = stat[t] || { total: 0, minor: 0, major: 0, inspection: 0, codes: {} };
    stat[t].total++; stat[t][v.type] = (stat[t][v.type] || 0) + 1;
    const codes = splitRuleCodes(v.code);
    if (codes.length) codes.forEach((code) => { stat[t].codes[code] = (stat[t].codes[code] || 0) + 1; });
    else stat[t].codes["—"] = (stat[t].codes["—"] || 0) + 1;
  }
  const renderAlliance = ({ label, teams, color }) => (
    <div className={`rounded-xl border p-3 ${isIQ ? "bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700" : color === "red" ? "bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800" : "bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800"}`}>
      <p className={`text-xs font-bold uppercase tracking-wide mb-2 ${isIQ ? "text-slate-600 dark:text-slate-300" : color === "red" ? "text-red-700 dark:text-red-300" : "text-blue-700 dark:text-blue-300"}`}>{label}</p>
      <div className="space-y-2">
        {teams.map((n,index) => {
          const s = stat[n];
          return (
            <div key={n} className={`w-full bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2.5 text-left ${emcee ? "cursor-default" : "hover:border-slate-300 dark:border-slate-600"}`}>
              <div className="flex flex-wrap items-center gap-2">
                <span className={`font-mono font-bold ${isIQ&&!isAIR?(index===0?"text-red-700 dark:text-red-300":"text-blue-700 dark:text-blue-300"):"text-slate-900 dark:text-slate-100"}`}>{n}</span>
                {teamRank[n] != null && <span className="inline-flex items-center px-1.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-200 dark:border-indigo-800 text-[11px] font-bold shrink-0">Rank {teamRank[n]}</span>}
                {teamName[n] && <span className="text-sm text-slate-500 dark:text-slate-400 truncate">{teamName[n]}</span>}
                <div className="ml-auto flex flex-wrap gap-2 shrink-0">
                  {onViewTeamHistory && <button type="button" onClick={() => onViewTeamHistory(n)} className="min-h-11 rounded-lg border px-3 text-xs font-semibold">View team history</button>}
                  {!emcee && onLogTeam && <button type="button" onClick={() => onLogTeam(n)} className="min-h-11 rounded-lg px-3 text-xs font-semibold text-[#D7212B]">+ Log</button>}
                </div>
              </div>
              {emcee&&["r16","qf","sf","final"].includes(m.phase)&&statsEventId&&<EmceeTeamStats role="emcee" code={statsEventCode} eventId={statsEventId} number={n} currentRank={teamRank[n]} currentRecord={eventRecords[n]} currentStanding={eventStandings[n]}/>}
              {isIQ&&!isAIR&&<p className={`mt-1 text-xs font-medium ${index===0?"text-red-700 dark:text-red-300":"text-blue-700 dark:text-blue-300"}`}>{iqStartingPosition(index).label}</p>}
              {!emcee && s && s.total > 0 && (
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] text-slate-400">Prior:</span>
                  {ORDER.map((ty) => s[ty] ? (
                    <span key={ty} className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[11px] font-semibold border ${TYPES[ty].badge}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${TYPES[ty].dot}`} />{s[ty]}
                    </span>) : null)}
                  {!league && Object.entries(s.codes).sort((a, b) => b[1] - a[1]).map(([c, n2]) => (
                    <span key={c} className="font-mono text-[11px] text-slate-500 dark:text-slate-400">{fmtRule(c)}{n2 > 1 ? <span className="text-slate-400">×{n2}</span> : null}</span>
                  ))}
                  {league && <div className="w-full space-y-1">
                    {viols.filter(v => v.team === n).map(v => <div key={v.id} className="flex flex-wrap gap-x-2 text-xs text-slate-600 dark:text-slate-300">
                      <span className="font-semibold">{league.sessionName(v.sessionId || league.legacySessionId) || "Earlier league session"}</span>
                      {fmtMatch(v.match) && <span>{fmtMatch(v.match)}</span>}
                      <span>{TYPES[v.type]?.label}</span>
                      <span className="font-mono">{splitRuleCodes(v.code).map(fmtRule).join(", ")}</span>
                    </div>)}
                  </div>}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
  return (
    <>
      <div className={`rounded-xl border p-4 mb-4 ${liveHighlights[m.id] === 'current' ? 'bg-emerald-50 dark:bg-emerald-950 border-emerald-500' : liveHighlights[m.id] === 'upcoming' ? 'bg-amber-50 dark:bg-amber-950 border-amber-500' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>
        {currentMatches.filter(current => current.id !== m.id).map(current => <button key={current.id} type="button" onClick={() => onNav(current.id)} className="min-h-[44px] px-3 py-2 mb-3 mr-2 rounded-lg border border-emerald-500 bg-emerald-50 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-200 text-sm font-semibold">Jump to current match · {current.phase === 'qual' ? `Q${current.num}` : (fmtMatch({ phase: current.phase, num: current.num }) || current.label)}</button>)}
        {liveHighlights[m.id] && <p className={`text-sm font-semibold mb-2 ${liveHighlights[m.id] === 'current' ? 'text-emerald-800 dark:text-emerald-200' : 'text-amber-800 dark:text-amber-200'}`}>{liveHighlights[m.id] === 'current' ? 'Playing now' : 'Up next'}</p>}
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="font-mono font-bold text-2xl text-slate-900 dark:text-slate-100 leading-none">{heading}</div>
            {match.field && <div className="text-sm text-slate-500 dark:text-slate-400 mt-1">{fieldDisplayName(match.field, fieldNames)}</div>}
            {isIQ && <div className="mt-2 text-sm font-mono font-bold text-slate-800 dark:text-slate-100">Shared score: {m.redScore ?? "Not scored"}</div>}
            {!isIQ && m.redScore != null && m.blueScore != null && (
              <div className="mt-2 inline-flex items-center gap-2 text-sm font-mono font-bold">
                <span className={`px-2 py-0.5 rounded ${m.winner === "red" ? "bg-red-600 text-white" : "text-red-700 dark:text-red-300"}`}>{m.redScore}</span>
                <span className="text-slate-400">–</span>
                <span className={`px-2 py-0.5 rounded ${m.winner === "blue" ? "bg-blue-600 text-white" : "text-blue-700 dark:text-blue-300"}`}>{m.blueScore}</span>
                <span className="ml-1 text-xs font-sans font-semibold text-slate-500 dark:text-slate-400">{m.winner === "tie" ? "Tie" : m.winner === "red" ? "Red wins" : m.winner === "blue" ? "Blue wins" : ""}</span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => prev && onNav(prev)} disabled={!prev} title="Previous match"
              className={`p-2 rounded-lg border ${prev ? "border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 dark:bg-slate-900" : "border-slate-200 dark:border-slate-700 text-slate-300"}`}><ChevronLeft size={18} /></button>
            <button onClick={() => next && onNav(next)} disabled={!next}
              className={`px-3 py-2 rounded-lg font-semibold text-sm flex items-center gap-1 ${next ? "bg-[#D7212B] text-white hover:bg-[#B42024]" : "bg-slate-200 dark:bg-slate-600 text-slate-400"}`}>Next <ChevronRight size={16} /></button>
          </div>
        </div>
        {ids.length > 1 && (
          <select value={m.id} onChange={(e) => onNav(e.target.value)}
            className="w-full mt-3 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-slate-300">
            {siblings.map((x) => <option key={x.id} value={x.id}>{liveHighlights[x.id] === 'current' ? 'Playing now · ' : liveHighlights[x.id] === 'upcoming' ? 'Up next · ' : ''}Jump to {x.phase === "qual" ? `Q${x.num}` : (fmtMatch({ phase: x.phase, num: x.num }) || x.label)}</option>)}
          </select>
        )}
      </div>

      <div className="mb-3"><ScheduledMatchTime match={m} times={tmTimes} zone={eventTimezone}/></div>
      {!isAIR && !emcee && [...new Set([...(m.red || []),...(m.blue || [])])].some(number=>zipTiePhotos[number] || configurationWarnings[number]) && <aside aria-label="Robot configuration reminders" className="mb-3 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-100">
        <h3 className="mb-2 font-bold">Robot configuration reminders</h3>
        <ul className="space-y-1.5">
          {[...new Set([...(m.red || []),...(m.blue || [])])].filter(number=>zipTiePhotos[number] || configurationWarnings[number]).map(number=><li key={number} aria-label={`Robot configuration reminders for ${number}`} className="flex flex-wrap items-baseline gap-x-3 gap-y-1"><strong className="font-mono">{number}</strong><span>{[zipTiePhotos[number] && 'Starts with zip tie out / touching wall',configurationWarnings[number] && 'Multiple configurations or add-ons'].filter(Boolean).join(' • ')}</span></li>)}
        </ul>
        <p className="mt-2 text-xs">Check configurations and any reference pictures in Robots before the match.</p>
      </aside>}
      {isAIR&&<p className="mb-3 rounded-xl border p-3 text-sm">VEX AIR Pick &amp; Drop: confirm the announced scoring system and complete pre-flight checks. Shared score and official results are imported; no V5 AWP applies.</p>}
      {/* Match readiness: one-glance operational status for the Head Ref. */}
      <details key={`readiness-${m.id}`} className="mb-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-3">
        <summary className="min-h-11 cursor-pointer py-3 text-sm font-bold text-slate-900 dark:text-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500">Match readiness</summary>
        <p className="mb-2.5 text-xs text-slate-500 dark:text-slate-400">Quick status before moving on from {heading}.</p>
        <div className={`grid grid-cols-2 ${judgeNoteContext&&!isIQ?"lg:grid-cols-5":"lg:grid-cols-4"} gap-2`}>
          {judgeNoteContext&&<JudgeFieldNoteButton key={m.id} {...judgeNoteContext} matchTeams={[...(m.red||[]),...(m.blue||[])]} matchRef={heading}/>}
          {!isIQ && <>
          <button type="button" disabled={isElim} onClick={() => { setAwpOpen(true); setFieldResetOpen(false); setReplayOpen(false); setTimeout(() => document.getElementById(`match-operations-${m.id}`)?.scrollIntoView({ behavior: "smooth", block: "start" }), 50); }} className={`w-full text-left rounded-lg border px-3 py-2.5 transition hover:-translate-y-0.5 hover:shadow-sm disabled:hover:translate-y-0 disabled:hover:shadow-none ${isElim ? "border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900/40 cursor-not-allowed" : awpEntry ? "border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/30" : "border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30"}`}>
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400"><ClipboardCheck size={13} /> AWP</div>
            <div className={`mt-1 text-sm font-bold ${isElim ? "text-slate-500 dark:text-slate-400" : awpEntry ? "text-emerald-700 dark:text-emerald-300" : "text-amber-700 dark:text-amber-300"}`}>{isElim ? "N/A" : awpEntry ? "Checked" : "Unchecked"}</div>
          </button>

          </>}
          {!isAIR && <>
          <button type="button" onClick={() => { setFieldResetOpen(true); setAwpOpen(false); setReplayOpen(false); setTimeout(() => document.getElementById(`match-operations-${m.id}`)?.scrollIntoView({ behavior: "smooth", block: "start" }), 50); }} className={`w-full text-left rounded-lg border px-3 py-2.5 transition hover:-translate-y-0.5 hover:shadow-sm ${fieldResetCount >= 4 ? "border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/30" : "border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950/30"}`}>
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400"><Check size={13} /> Field reset</div>
            <div className={`mt-1 text-sm font-bold ${fieldResetCount >= 4 ? "text-emerald-700 dark:text-emerald-300" : "text-blue-700 dark:text-blue-300"}`}>{fieldResetCount >= 4 ? "Ready" : `${fieldResetCount}/4`}</div>
          </button>
          </>}


          <button type="button" onClick={() => document.getElementById(`match-violations-${m.id}`)?.scrollIntoView({ behavior: "smooth", block: "start" })} className={`w-full text-left rounded-lg border px-3 py-2.5 transition hover:-translate-y-0.5 hover:shadow-sm ${mv.length > 0 ? "border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/30" : "border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900/40"}`}>
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400"><ShieldAlert size={13} /> Violations</div>
            <div className={`mt-1 text-sm font-bold ${mv.length > 0 ? "text-red-700 dark:text-red-300" : "text-slate-700 dark:text-slate-300"}`}>{mv.length > 0 ? `${mv.length} logged` : "None logged"}</div>
          </button>

          <button type="button" onClick={() => { toggleReplay(); setAwpOpen(false); setFieldResetOpen(false); setTimeout(() => document.getElementById(`match-operations-${m.id}`)?.scrollIntoView({ behavior: "smooth", block: "start" }), 50); }} className={`w-full text-left rounded-lg border px-3 py-2.5 transition hover:-translate-y-0.5 hover:shadow-sm ${replayEntry ? "border-amber-300 bg-amber-50 dark:border-amber-700 dark:bg-amber-950/30" : "border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900/40"}`}>
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400"><RefreshCw size={13} /> Replay</div>
            <div className={`mt-1 text-sm font-bold ${replayEntry ? "text-amber-700 dark:text-amber-300" : "text-slate-700 dark:text-slate-300"}`}>{replayEntry ? "Flagged" : "Not flagged"}</div>
            {replayEntry?.note && <div className="mt-1 text-[11px] font-medium text-amber-800 dark:text-amber-200 leading-snug">{replayEntry.note}</div>}
          </button>
        </div>
      </details>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
        {isIQ ? <div className="sm:col-span-2">{renderAlliance({label:"Teamwork partners",teams:iqTeams(match)})}</div> : <>{renderAlliance({label:"Red alliance",teams:match.red,color:"red"})}{renderAlliance({label:"Blue alliance",teams:match.blue,color:"blue"})}</>}
      </div>
      {!emcee && (<div id={`match-operations-${m.id}`} className="mb-4 scroll-mt-24">
        <div className="flex gap-2">
          {isElim && <button onClick={() => { setToOpen((v) => !v); setFaultOpen(false); }} className={`flex-1 py-2 rounded-lg border text-sm font-semibold flex items-center justify-center gap-1.5 ${toOpen ? "bg-blue-600 text-white border-blue-600" : "bg-white dark:bg-slate-800 text-blue-700 dark:text-blue-300 border-blue-300 dark:border-blue-700"}`}><Clock size={15} /> Timeout</button>}
          <button onClick={() => { setFaultOpen((v) => !v); setToOpen(false); }} className={`flex-1 py-2 rounded-lg border text-sm font-semibold flex items-center justify-center gap-1.5 ${faultOpen ? "bg-red-600 text-white border-red-600" : "bg-white dark:bg-slate-800 text-red-700 dark:text-red-300 border-red-300 dark:border-red-700"}`}><AlertTriangle size={15} /> Field fault</button>
          <button onClick={toggleReplay} className={`flex-1 py-2 rounded-lg border text-sm font-semibold flex items-center justify-center gap-1.5 ${replayEntry ? "bg-amber-500 text-white border-amber-500" : "bg-white dark:bg-slate-800 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-700"}`}><RefreshCw size={15} /> {replayEntry ? "For replay ✓" : "Replay"}</button>
        </div>
        {replayOpen && !replayEntry && (
          <div className="mt-2 rounded-xl border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/30 p-3 space-y-3">
            <div><div className="font-bold text-amber-900 dark:text-amber-100">Why is {heading} being replayed?</div><div className="text-xs text-amber-800/80 dark:text-amber-200/80 mt-0.5">A reason is required and will appear in the match details and Field Log.</div></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {REPLAY_REASONS.map((reason) => <button key={reason} onClick={() => setReplayReason(reason)} className={`px-3 py-2 rounded-lg border text-left text-sm font-semibold ${replayReason === reason ? "bg-amber-500 border-amber-500 text-white" : "bg-white dark:bg-slate-800 border-amber-200 dark:border-amber-800 text-slate-700 dark:text-slate-200"}`}>{reason}</button>)}
            </div>
            <textarea value={replayDetails} onChange={(event) => setReplayDetails(event.target.value)} rows={2} placeholder={replayReason === "Other" ? "Explain the replay reason" : "Additional details optional"} className="w-full px-3 py-2.5 rounded-lg border border-amber-300 dark:border-amber-700 bg-white dark:bg-slate-900 text-sm" />
            <div className="flex gap-2"><button onClick={() => { setReplayOpen(false); setReplayReason(""); setReplayDetails(""); }} className="px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 font-semibold">Cancel</button><button onClick={saveReplay} disabled={!replayReason || (replayReason === "Other" && !replayDetails.trim()) || busy} className="flex-1 px-4 py-2.5 rounded-lg bg-amber-500 text-white font-bold disabled:bg-slate-300">{busy ? "Saving…" : "Mark for replay"}</button></div>
          </div>
        )}
        {!isIQ && !isElim && <button onClick={() => { setAwpOpen((v) => !v); setToOpen(false); setFaultOpen(false); }} className={`w-full mt-2 py-2 rounded-lg border text-sm font-semibold flex items-center justify-center gap-1.5 ${awpOpen ? "bg-emerald-600 text-white border-emerald-600" : "bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700"}`}><ClipboardCheck size={15} /> AWP check</button>}
        {!isIQ && !isElim && awpOpen && <AwpChecker onSave={(note) => onAddField({ kind: "awp", matchId: m.id, matchRef: heading, note })} />}
        {!isAIR&&<button onClick={() => setFieldResetOpen((v) => !v)} className={`w-full mt-2 py-2 rounded-lg border text-sm font-semibold flex items-center justify-center gap-1.5 ${fieldResetOpen ? "bg-blue-600 text-white border-blue-600" : fieldResetCount >= 4 ? "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700" : "bg-white dark:bg-slate-800 text-blue-700 dark:text-blue-300 border-blue-300 dark:border-blue-700"}`}><ShieldCheck size={15} /> {fieldResetCount >= 4 ? "Field Ready ✓" : `${isIQ?"Field reset":"Quadrant check"} ${fieldResetCount}/4`}</button>}
        {!isAIR && fieldResetOpen && (isIQ ? <IQFieldReset checks={matchFieldResetChecks} meName={meName} matchLabel={heading} canVerify={!emcee} onClose={() => setFieldResetOpen(false)} onVerify={area => onVerifyFieldReset(m.id,heading,area)} onReset={() => onResetFieldReset(m.id)} /> : <QuadrantFieldReset checks={matchFieldResetChecks} meName={meName} matchLabel={heading} onClose={() => setFieldResetOpen(false)} onVerify={(quadrant) => onVerifyFieldReset(m.id, heading, quadrant)} onReset={() => onResetFieldReset(m.id)} />)}
        {isElim && toOpen && (
          <div className="mt-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-3 space-y-2">
            <div className="flex gap-2">
              {["red", "blue"].map((a) => (
                <button key={a} onClick={() => { setToAlliance(a); setToTeam(""); }} className={`flex-1 py-2 rounded-lg text-sm font-semibold border capitalize ${toAlliance === a ? (a === "red" ? "bg-red-600 text-white border-red-600" : "bg-blue-600 text-white border-blue-600") : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-600"}`}>{a} alliance</button>
              ))}
            </div>
            <select value={toTeam} onChange={(e) => setToTeam(e.target.value)} className="w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-sm">
              <option value="">Tie to a team (optional)</option>
              {allianceTeams.map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
            <button onClick={doTimeout} disabled={busy} className="w-full py-2.5 rounded-lg bg-[#0D0F32] text-white font-semibold disabled:bg-slate-300">Log timeout</button>
          </div>
        )}
        {faultOpen && (
          <div className="mt-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-3 space-y-2">
            <textarea value={faultNote} onChange={(e) => setFaultNote(e.target.value)} rows={2} placeholder="What happened? (optional)" className="w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 text-sm" />
            <button onClick={doFault} disabled={busy} className="w-full py-2.5 rounded-lg bg-[#D7212B] text-white font-semibold disabled:bg-slate-300">Log field fault</button>
          </div>
        )}
        {matchEntries.length > 0 && (
          <ul className="mt-2 space-y-1.5">
            {matchEntries.map((e) => (
              <li key={e.id} className="flex items-center gap-2 flex-wrap text-sm bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2">
                <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold border ${kindColor(e.kind)}`}>{kindLabel(e.kind)}</span>
                {e.alliance && <span className={`text-[11px] font-semibold capitalize ${e.alliance === "red" ? "text-red-700 dark:text-red-300" : "text-blue-700 dark:text-blue-300"}`}>{e.alliance}</span>}
                {e.team && <span className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-200">{e.team}</span>}
                {e.note && <span className="text-slate-600 dark:text-slate-300">{e.note}</span>}
                <span className="text-[11px] text-slate-400 ml-auto">{e.by ? `${e.by} · ` : ""}{fmtTime(e.createdAt)}</span>
                {(e.by === meName || canDelete) && <button onClick={() => onRemoveField(e.id)} className="refos-destructive-icon"><Trash2 size={13} /></button>}
              </li>
            ))}
          </ul>
        )}
      </div>)}
      {(() => {
        const inMatch = [...(match.red || []), ...(match.blue || [])].flatMap((n) => teamWatch[n] || []);
        if (emcee || inMatch.length === 0) return null;
        return (
          <div className="mb-4">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-2 px-1 flex items-center gap-1"><Star size={12} className="text-amber-500 fill-amber-500" /> Watchlist ({inMatch.length})</h2>
            <div className="rounded-xl border border-amber-300 bg-amber-50 dark:bg-amber-950/40 dark:border-amber-800 p-3 space-y-1.5">
              {inMatch.map((w) => (
                <p key={w.id} className="text-sm text-slate-700 dark:text-slate-200"><span className="font-mono font-bold">{w.team}</span> — <span className="font-semibold">{w.by || "Ref"}:</span> {w.note}</p>
              ))}
            </div>
          </div>
        );
      })()}
      {!emcee && (<>
      <h2 id={`match-violations-${m.id}`} className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-2 px-1 scroll-mt-24">Violations in this match ({mv.length})</h2>
      {mv.length === 0 ? (
        <Empty title="No violations logged" sub="Tap a team above to log one for this match." />
      ) : (
        <ul className="space-y-2">{mv.map((v) => <ViolationCard key={v.id} v={v} onDelete={onDeleteViolation} onOpenPhoto={onOpenPhoto} onEdit={onEditViolation} canManage={canManageViolation(v)} showTeam />)}</ul>
      )}
      </>)}
    </>
  );
}

/* ============================ EVENT READINESS ============================ */



// Readiness checks: exercise event services and report configuration or connectivity failures.
function PreEventSystemTest({ eventId, adminUnlocked, onClose, onComplete }) {
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState([]);
  const addResult = (key, label, status, detail = "") => setResults((cur) => [...cur.filter((r) => r.key !== key), { key, label, status, detail }]);

  const run = async () => {
    setRunning(true);
    setResults([]);

    try {
      const key = `refosSystemTest:${Date.now()}`;
      localStorage.setItem(key, "ok");
      const ok = localStorage.getItem(key) === "ok";
      localStorage.removeItem(key);
      addResult("storage", "Browser storage", ok ? "pass" : "fail", ok ? "Local storage read and write succeeded." : "Local storage did not return the test value.");
    } catch (e) {
      addResult("storage", "Browser storage", "fail", e.message || String(e));
    }

    addResult("admin", "Admin session", adminUnlocked ? "pass" : "fail", adminUnlocked ? "Admin mode is unlocked on this device." : "Admin mode is not unlocked.");

    const swSupported = "serviceWorker" in navigator;
    addResult("sw-support", "Service worker support", swSupported ? "pass" : "fail", swSupported ? "This browser supports service workers." : "Service workers are not supported.");
    addResult("sw-control", "App controlled by service worker", navigator.serviceWorker?.controller ? "pass" : "check",
      navigator.serviceWorker?.controller ? "The current Ref OS page is controlled by a service worker." : "The page is not currently controlled by a service worker. Refresh or reopen Ref OS after installation.");

    try {
      const cacheNames = "caches" in window ? await caches.keys() : [];
      addResult("cache", "Offline cache", cacheNames.length ? "pass" : "check", cacheNames.length ? `${cacheNames.length} browser cache${cacheNames.length === 1 ? "" : "s"} detected.` : "No browser caches were found.");
    } catch (e) {
      addResult("cache", "Offline cache", "check", e.message || String(e));
    }

    try {
      await api.listFieldLog(eventId);
      addResult("db-read", "Database read", "pass", "Ref OS successfully read shared event data.");
    } catch (e) {
      addResult("db-read", "Database read", "fail", e.message || String(e));
    }

    let saved = null;
    let unsubscribeTest;
    let subscriptionTimer;
    try {
      let realtimeSeen = false;
      let realtimeResolve;
      const realtimePromise = new Promise((resolve) => { realtimeResolve = resolve; });
      const probeNote=JSON.stringify({purpose:"pre_event_test",createdAt:Date.now(),nonce:crypto.randomUUID()});
      let readyResolve;
      const ready=new Promise(resolve=>{readyResolve=resolve;subscriptionTimer=setTimeout(()=>resolve(false),8000);});
      unsubscribeTest = api.subscribeEvent(eventId, payload => {
        if(payload?.table!=="field_log" || payload.new?.note!==probeNote)return;
        realtimeSeen = true;
        realtimeResolve(true);
      },status=>{
        if(status==="SUBSCRIBED")readyResolve(true);
        else if(["CHANNEL_ERROR","TIMED_OUT","CLOSED"].includes(status))readyResolve(false);
      });
      // Wait for the server to acknowledge the subscription before publishing its probe.
      const subscribed=await ready;
      clearTimeout(subscriptionTimer);
      saved = await api.addFieldLog(eventId, {
        kind: "system_test",
        note: probeNote,
        by: "Ref OS System Test",
      });
      addResult("db-write", "Database write", "pass", "A temporary event test record was created successfully.");
      await Promise.race([realtimePromise, new Promise((resolve) => setTimeout(resolve, 3500))]);
      addResult("realtime", "Realtime event sync", realtimeSeen ? "pass" : "check",
        realtimeSeen ? "A realtime database change was received on this device." : subscribed ? "The database write worked, but its realtime callback did not arrive within 3.5 seconds. Use Two Device Sync Test for a full verification." : "The database write worked, but the realtime subscription could not connect within 8 seconds. Check this device’s network and use Two Device Sync Test.");
    } catch (e) {
      addResult("db-write", "Database write", "fail", e.message || String(e));
      addResult("realtime", "Realtime event sync", "check", "Realtime could not be verified because the temporary database write failed.");
    } finally {
      clearTimeout(subscriptionTimer);
      unsubscribeTest?.();
      if (saved?.id) {
        try { await api.deleteFieldLog(saved.id); }
        catch {}
      }
    }

    try {
      const parsed = parseTeamsFile("Team Number,Team Name\n1234A,Ref OS System Test", "teams.csv");
      const ok = parsed.rows?.some((r) => r.number === "1234A");
      addResult("tm", "Tournament Manager parser", ok ? "pass" : "fail", ok ? "A sample TM style team CSV parsed successfully." : "The sample TM parser test did not return the expected team.");
    } catch (e) {
      addResult("tm", "Tournament Manager parser", "fail", e.message || String(e));
    }

    try {
      const pdf = await PDFDocument.create();
      pdf.addPage([200, 200]);
      const bytes = await pdf.save();
      addResult("pdf", "PDF generation", bytes?.length ? "pass" : "fail", bytes?.length ? "A test PDF was generated in memory." : "The PDF test did not produce output.");
    } catch (e) {
      addResult("pdf", "PDF generation", "fail", e.message || String(e));
    }

    setRunning(false);
  };

  useEffect(() => { run(); }, []);

  useEffect(() => {
    if (!running && results.length) {
      onComplete?.({ ranAt: Date.now(), results });
    }
  }, [running, results]);

  const pass = results.filter((r) => r.status === "pass").length;
  const fail = results.filter((r) => r.status === "fail").length;
  const check = results.filter((r) => r.status === "check").length;
  const badge = (status) => status === "pass"
    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
    : status === "fail"
      ? "bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-300"
      : "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300";

  return (
    <div className="fixed inset-0 z-[80] bg-slate-50 dark:bg-slate-900 flex flex-col">
      <div className="px-4 py-3 bg-[#0D0F32] text-white flex items-center gap-2">
        <ClipboardCheck size={20}/>
        <div><h2 className="font-bold">Pre Event System Test</h2><p className="text-xs text-slate-400">Run before volunteers begin using Ref OS</p></div>
        <button onClick={onClose} className="ml-auto"><X size={22}/></button>
      </div>
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-2xl mx-auto p-4 space-y-3">
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-xl border bg-white dark:bg-slate-800 p-3"><div className="text-xs text-slate-400">PASS</div><div className="text-2xl font-bold text-emerald-600">{pass}</div></div>
            <div className="rounded-xl border bg-white dark:bg-slate-800 p-3"><div className="text-xs text-slate-400">CHECK</div><div className="text-2xl font-bold text-amber-600">{check}</div></div>
            <div className="rounded-xl border bg-white dark:bg-slate-800 p-3"><div className="text-xs text-slate-400">FAIL</div><div className="text-2xl font-bold text-red-600">{fail}</div></div>
          </div>
          {results.map((r) => (
            <div key={r.key} className="rounded-xl border bg-white dark:bg-slate-800 p-4">
              <div className="flex items-center gap-3">
                <div className="font-semibold flex-1">{r.label}</div>
                <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase ${badge(r.status)}`}>{r.status}</span>
              </div>
              {r.detail && <div className="text-sm text-slate-500 dark:text-slate-400 mt-1">{r.detail}</div>}
            </div>
          ))}
          {running && <div className="rounded-xl border bg-white dark:bg-slate-800 p-4 flex items-center gap-2"><RefreshCw size={17} className="animate-spin"/> Running system checks…</div>}
          <button disabled={running} onClick={run} className="w-full rounded-xl bg-[#0D0F32] text-white py-3 font-semibold disabled:opacity-50 flex items-center justify-center gap-2"><RefreshCw size={17}/> Run again</button>
          <div className="text-xs text-slate-500 dark:text-slate-400">The temporary database record created by this test is deleted automatically. For full cross device realtime verification, use Two Device Sync Test.</div>
        </div>
      </div>
    </div>
  );
}

// Shared sync check: exchange test records between devices through the event.
function TwoDeviceSyncTest({ fieldLog, deviceId, meName, onAdd, onRemove, onClose }) {
  const parse = (e) => {
    try { return JSON.parse(e.note || "{}"); } catch { return {}; }
  };
  const probes = (fieldLog || []).filter((e) => e.kind === "sync_probe").sort((a,b) => b.createdAt - a.createdAt);
  const latestProbe = probes[0] || null;
  const probeData = latestProbe ? parse(latestProbe) : null;
  const acks = latestProbe ? (fieldLog || []).filter((e) => e.kind === "sync_ack" && parse(e).token === probeData?.token) : [];
  const remoteAcks = acks.filter((e) => parse(e).deviceId && parse(e).deviceId !== probeData?.deviceId);
  const isStarter = probeData?.deviceId === deviceId;
  const alreadyAckedHere = acks.some((e) => parse(e).deviceId === deviceId);
  const [busy, setBusy] = useState(false);

  const start = async () => {
    setBusy(true);
    const token = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    try {
      await onAdd({
        kind: "sync_probe",
        note: JSON.stringify({ token, deviceId, startedBy: meName || "Admin", startedAt: Date.now() }),
      });
    } catch (e) {
      alert("Could not start sync test: " + (e.message || e));
    }
    setBusy(false);
  };

  const acknowledge = async () => {
    if (!latestProbe || !probeData?.token || alreadyAckedHere) return;
    setBusy(true);
    try {
      await onAdd({
        kind: "sync_ack",
        note: JSON.stringify({ token: probeData.token, deviceId, by: meName || "Admin", at: Date.now() }),
      });
    } catch (e) {
      alert("Could not confirm sync test: " + (e.message || e));
    }
    setBusy(false);
  };

  const clear = async () => {
    setBusy(true);
    const ids = [...probes, ...(fieldLog || []).filter((e) => e.kind === "sync_ack")].map((e) => e.id);
    for (const id of ids) {
      try { await onRemove(id); } catch {}
    }
    setBusy(false);
  };

  return (
    <div className="fixed inset-0 z-[80] bg-slate-50 dark:bg-slate-900 flex flex-col">
      <div className="px-4 py-3 bg-[#0D0F32] text-white flex items-center gap-2">
        <Wifi size={20}/>
        <div><h2 className="font-bold">Two Device Sync Test</h2><p className="text-xs text-slate-400">Verify shared realtime data between two devices</p></div>
        <button onClick={onClose} className="ml-auto"><X size={22}/></button>
      </div>
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-2xl mx-auto p-4 space-y-3">
          {!latestProbe ? (
            <div className="rounded-xl border bg-white dark:bg-slate-800 p-5">
              <h3 className="font-bold">Device 1</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Start the test here. Then open Ref OS on a second device, unlock Admin mode, open this same test, and confirm the probe.</p>
              <button disabled={busy} onClick={start} className="mt-4 w-full rounded-xl bg-[#0D0F32] text-white py-3 font-semibold">Start sync test</button>
            </div>
          ) : (
            <>
              <div className="rounded-xl border bg-white dark:bg-slate-800 p-4">
                <div className="text-xs uppercase font-bold text-slate-400">Active test</div>
                <div className="font-bold mt-1">Started by {probeData?.startedBy || "Admin"}</div>
                <div className="text-sm text-slate-500 mt-1">Waiting for a different device to receive and acknowledge this shared probe.</div>
              </div>

              {isStarter ? (
                <div className={`rounded-xl border p-5 ${remoteAcks.length ? "bg-emerald-50 border-emerald-200 dark:bg-emerald-950/30 dark:border-emerald-800" : "bg-amber-50 border-amber-200 dark:bg-amber-950/30 dark:border-amber-800"}`}>
                  <div className="font-bold">{remoteAcks.length ? "PASS · second device confirmed" : "Waiting for Device 2"}</div>
                  <div className="text-sm mt-1 text-slate-600 dark:text-slate-300">
                    {remoteAcks.length
                      ? `Realtime sync was confirmed by ${parse(remoteAcks[0]).by || "another Admin device"}.`
                      : "On Device 2, open Command Center → Two Device Sync Test and tap Confirm on this device."}
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border bg-blue-50 border-blue-200 dark:bg-blue-950/30 dark:border-blue-800 p-5">
                  <div className="font-bold">Device 2 detected the shared test</div>
                  <div className="text-sm text-slate-600 dark:text-slate-300 mt-1">This proves the probe reached this device. Confirm it to send an acknowledgement back to Device 1.</div>
                  <button disabled={busy || alreadyAckedHere} onClick={acknowledge} className="mt-4 w-full rounded-xl bg-[#0D0F32] text-white py-3 font-semibold disabled:opacity-50">{alreadyAckedHere ? "Confirmed on this device" : "Confirm on this device"}</button>
                </div>
              )}
            </>
          )}
          {(latestProbe || acks.length) && <button disabled={busy} onClick={clear} className="w-full rounded-xl border border-red-200 text-red-700 dark:text-red-300 py-3 font-semibold">Clear sync test data</button>}
          <div className="text-xs text-slate-500 dark:text-slate-400">The test uses temporary hidden system records. They do not appear in Field Log.</div>
        </div>
      </div>
    </div>
  );
}

// Diagnostics: collect event and connection information for troubleshooting.
function EventDiagnosticReport({ event, eventId, teams, matches, viols, rules, fieldLog, presence, roster, contacts, countdown, tmSyncStatus, online, pendingCount, queuedWrites = 0, failedSyncCount = 0, cloudReachable = null, lastCloudError = "", syncedAt = 0, syncing = false, lastSystemTest, onClose }) {
  const [runtime, setRuntime] = useState({ cacheCount: null, swControlled: false, swSupported: false });
  useEffect(() => {
    (async () => {
      let cacheCount = null;
      try { cacheCount = "caches" in window ? (await caches.keys()).length : null; } catch {}
      setRuntime({
        cacheCount,
        swControlled: !!navigator.serviceWorker?.controller,
        swSupported: "serviceWorker" in navigator,
      });
    })();
  }, []);

  const internalKinds = new Set(["announcement","event_countdown","contact_directory","volunteer_contact","system_test","sync_probe","sync_ack","role_access_codes","role_code_request","role_code_update","help_request","help_ack","feedback"]);
  const operationalFieldLog = (fieldLog || []).filter((e) => !internalKinds.has(e.kind));
  const report = {
    generatedAt: new Date().toISOString(),
    app: {
      version: APP_VERSION,
      mode: import.meta.env.MODE || "unknown",
      url: typeof location !== "undefined" ? location.href : "",
    },
    event: {
      id: eventId,
      name: event?.name || "",
      qualificationMatchesConfigured: event?.quals ?? null,
    },
    device: {
      userAgent: navigator.userAgent,
      platform: navigator.platform || "",
      language: navigator.language || "",
      online: !!online,
      serviceWorkerSupported: runtime.swSupported,
      serviceWorkerControlled: runtime.swControlled,
      cacheCount: runtime.cacheCount,
      pendingOfflineChanges: pendingCount,
      queuedWrites,
      failedSyncItems: failedSyncCount,
      cloudReachable,
      cloudSyncing: syncing,
      lastSuccessfulCloudSync: syncedAt ? new Date(syncedAt).toISOString() : null,
      lastCloudError: lastCloudError || null,
      displayMode: window.matchMedia?.("(display-mode: standalone)").matches || navigator.standalone === true ? "standalone" : "browser",
      viewport: `${window.innerWidth}x${window.innerHeight}`,
    },
    data: {
      teams: (teams || []).length,
      matches: Object.keys(matches || {}).length,
      violations: (viols || []).length,
      rules: (rules || []).length,
      operationalFieldLogEntries: operationalFieldLog.length,
      eventContacts: (contacts || []).length,
      volunteersSeen: (roster || []).length,
      volunteersOnline: (presence || []).length,
      activeCountdown: !!countdown,
    },
    tournamentManager: tmSyncStatus || {},
    lastPreEventSystemTest: lastSystemTest || null,
  };

  const text = JSON.stringify(report, null, 2);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      alert("Diagnostic report copied.");
    } catch {
      alert("Could not copy automatically. Use Download report instead.");
    }
  };
  const download = () => {
    const blob = new Blob([text], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `ref-os-diagnostic-${new Date().toISOString().replace(/[:.]/g,"-")}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  return (
    <div className="fixed inset-0 z-[80] bg-slate-50 dark:bg-slate-900 flex flex-col">
      <div className="px-4 py-3 bg-[#0D0F32] text-white flex items-center gap-2">
        <ShieldCheck size={20}/>
        <div><h2 className="font-bold">Admin Diagnostics</h2><p className="text-xs text-slate-400">Cloud, device, sync, and app health</p></div>
        <button onClick={onClose} className="ml-auto"><X size={22}/></button>
      </div>
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-2xl mx-auto p-4 space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[["Teams",report.data.teams],["Matches",report.data.matches],["Violations",report.data.violations],["Online",report.data.volunteersOnline]].map(([l,v]) =>
              <div key={l} className="rounded-xl border bg-white dark:bg-slate-800 p-3"><div className="text-xs text-slate-400">{l}</div><div className="text-2xl font-bold">{v}</div></div>
            )}
          </div>

          <div className="rounded-xl border bg-white dark:bg-slate-800 p-4 space-y-2 text-sm">
            <div className="font-bold">Connection & Sync</div>
            <div className="flex justify-between"><span>Network</span><b className={report.device.online ? "text-emerald-600" : "text-amber-600"}>{report.device.online ? "Online" : "Offline"}</b></div>
            <div className="flex justify-between"><span>Ref OS Cloud</span><b className={cloudReachable === true ? "text-emerald-600" : cloudReachable === false ? "text-red-600" : "text-slate-500"}>{syncing ? "Syncing" : cloudReachable === true ? "Connected" : cloudReachable === false ? "Unavailable" : "Checking"}</b></div>
            <div className="flex justify-between"><span>Last successful sync</span><b>{syncedAt ? ago(syncedAt) : "Not yet"}</b></div>
            <div className="flex justify-between"><span>Queued writes</span><b>{queuedWrites}</b></div>
            <div className="flex justify-between"><span>Failed sync items</span><b className={failedSyncCount ? "text-red-600" : ""}>{failedSyncCount}</b></div>
            {lastCloudError && <div className="mt-2 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 p-2 text-xs text-red-700 dark:text-red-300 break-words">Last cloud error: {lastCloudError}</div>}
          </div>

          <div className="rounded-xl border bg-white dark:bg-slate-800 p-4 space-y-2 text-sm">
            <div className="font-bold">Device & App</div>
            <div className="flex justify-between"><span>Ref OS version</span><b>v{APP_VERSION}</b></div>
            <div className="flex justify-between"><span>App mode</span><b>{report.device.displayMode === "standalone" ? "Installed PWA" : "Browser"}</b></div>
            <div className="flex justify-between"><span>Viewport</span><b>{report.device.viewport}</b></div>
            <div className="flex justify-between"><span>Service worker</span><b>{report.device.serviceWorkerControlled ? "Controlling app" : report.device.serviceWorkerSupported ? "Supported, not controlling" : "Unsupported"}</b></div>
            <div className="flex justify-between"><span>Offline caches</span><b>{runtime.cacheCount == null ? "Unknown" : runtime.cacheCount}</b></div>
          </div>

          <div className="rounded-xl border bg-white dark:bg-slate-800 p-4 space-y-2 text-sm">
            <div className="font-bold">Shared event data</div>
            <div className="flex justify-between"><span>Rules</span><b>{report.data.rules}</b></div>
            <div className="flex justify-between"><span>Field Log entries</span><b>{report.data.operationalFieldLogEntries}</b></div>
            <div className="flex justify-between"><span>Event contacts</span><b>{report.data.eventContacts}</b></div>
            <div className="flex justify-between"><span>Volunteers seen</span><b>{report.data.volunteersSeen}</b></div>
            <div className="flex justify-between"><span>Event countdown</span><b>{report.data.activeCountdown ? "Active" : "None"}</b></div>
          </div>

          {lastSystemTest && (
            <div className="rounded-xl border bg-white dark:bg-slate-800 p-4">
              <div className="font-bold">Latest Pre Event System Test</div>
              <div className="text-sm text-slate-500 mt-1">{new Date(lastSystemTest.ranAt).toLocaleString()}</div>
              <div className="flex flex-wrap gap-2 mt-3">
                {lastSystemTest.results?.map((r) => <span key={r.key} className={`px-2 py-1 rounded-full text-xs font-bold ${r.status === "pass" ? "bg-emerald-100 text-emerald-700" : r.status === "fail" ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-700"}`}>{r.label}: {r.status.toUpperCase()}</span>)}
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            <button onClick={copy} className="rounded-xl border py-3 font-semibold flex items-center justify-center gap-2"><Copy size={17}/> Copy report</button>
            <button onClick={download} className="rounded-xl bg-[#0D0F32] text-white py-3 font-semibold flex items-center justify-center gap-2"><Download size={17}/> Download report</button>
          </div>
          <pre className="rounded-xl bg-slate-950 text-slate-200 p-4 text-xs overflow-x-auto whitespace-pre-wrap break-words">{text}</pre>
        </div>
      </div>
    </div>
  );
}




function OnlineCluster({ presence, onClick }) {
  const names = [...new Set(presence.map((p) => p.name || "Ref"))];
  const shown = names.slice(0, 3);
  const extra = names.length - shown.length;
  return (
    <button onClick={onClick} title={`${names.length} online`} aria-label={`${names.length} volunteers online`} className="refos-online-cluster flex items-center gap-1 pl-1 pr-1.5 py-1 rounded-full hover:bg-white/10">
      <div className="hidden sm:flex -space-x-2">
        {shown.map((n) => (
          <span key={n} className="w-6 h-6 rounded-full bg-[#D7212B] text-white text-[10px] font-bold grid place-items-center ring-2 ring-emerald-400">{initials(n)}</span>
        ))}
        {extra > 0 && <span className="w-6 h-6 rounded-full bg-white/20 text-white text-[10px] font-bold grid place-items-center ring-2 ring-[#0D0F32]">+{extra}</span>}
      </div>
      <span className="sm:hidden inline-flex h-7 min-w-9 items-center justify-center gap-1 rounded-full border border-emerald-400/50 bg-emerald-950/45 px-2 text-[11px] font-bold text-emerald-200">
        <Users size={13} aria-hidden="true" />
        {names.length}
      </span>
    </button>
  );
}

function roleChip(role) {
  switch (role) {
    case "Admin":
    case "Developer": return "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800";
    case "Judge Advisor": return "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800";
    case "Emcee": return "bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/40 dark:text-violet-300 dark:border-violet-800";
    default: return "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-700 dark:text-slate-300 dark:border-slate-600";
  }
}

const VOLUNTEER_LOCATIONS = ["Pit Floor", "Competition Floor", "Skills", "Judging"];

// Volunteer status: display connected staff, roles, and assigned locations.
function OnlineList({ isDeveloper=false, fieldLocations=Object.keys(DEFAULT_FIELD_NAMES), presence, roster, meName, onRemove, eventMembers = [], onSetAdmin, assignments = {}, onSetAssignment, fieldNames = DEFAULT_FIELD_NAMES }) {
  const onlineCounts = {};
  const roleByName = {};
  const userIdByName = {};
  for (const p of presence) {
    const n = p.name || "Ref";
    onlineCounts[n] = (onlineCounts[n] || 0) + 1;
    if (p.role) roleByName[n] = p.role;
    if (p.user_id) userIdByName[n] = p.user_id;
  }
  const all = new Map((roster || []).map((r) => [r.name, r]));
  Object.keys(onlineCounts).forEach((name) => { if (!all.has(name)) all.set(name, { name, lastSeen: Date.now() }); });
  const refs = [...all.values()].sort((a, b) => {
    const ao = !!onlineCounts[a.name], bo = !!onlineCounts[b.name];
    return Number(bo) - Number(ao) || a.name.localeCompare(b.name);
  });
  const onlineTotal = refs.filter((r) => onlineCounts[r.name]).length;
  return (
    <>
      {isDeveloper && <DeveloperLiveActivity isDeveloper/>}
      <p className="text-xs text-slate-400 mb-3">{onlineTotal} online · {Math.max(0, refs.length - onlineTotal)} offline. Status updates live as volunteers join or leave.{onRemove ? " Tap the trash on an offline volunteer to remove them." : ""}</p>
      <ul className="space-y-2">
        {refs.map((r) => {
          const isOnline = !!onlineCounts[r.name];
          const presenceUserId = userIdByName[r.name];
          const member = volunteerMember(eventMembers, presenceUserId, r.name);
          const adminTarget = member || (presenceUserId ? { user_id: presenceUserId, role: String(roleByName[r.name] || r.role || "").toLowerCase() } : null);
          const role = member?.developer === true && member?.role === "admin" ? "Developer" : member?.role === "admin" ? "Admin" : (roleByName[r.name] || r.role || "");
          const assignment = member?.user_id ? assignments[member.user_id]?.location || "" : "";
          return (
            <li key={r.name} className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-3 flex flex-wrap items-center gap-3">
              <span className={`w-8 h-8 rounded-full text-white text-xs font-bold grid place-items-center shrink-0 ${isOnline ? "bg-[#D7212B]" : "bg-slate-400"}`}>{initials(r.name)}</span>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="font-medium text-slate-800 dark:text-slate-100 truncate">{r.name}{r.name === meName && <span className="text-xs text-slate-400 ml-1">(you)</span>}</span>
                  {role && <span className={`text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded-md border shrink-0 ${roleChip(role)}`}>{role}</span>}
                </div>
                {!isOnline && r.lastSeen > 0 && <div className="text-[11px] text-slate-400">last seen {ago(r.lastSeen)}</div>}
                {assignment && <div className="text-[11px] font-semibold text-sky-700 dark:text-sky-300 flex items-center gap-1 mt-0.5"><MapPin size={11}/>{fieldDisplayName(assignment, fieldNames)}</div>}
              </div>
              <span className={`ml-auto inline-flex items-center gap-1 text-xs shrink-0 ${isOnline ? "text-emerald-600" : "text-slate-400"}`}>
                <span className={`w-2 h-2 rounded-full ${isOnline ? "bg-emerald-500" : "bg-slate-300"}`} />
                {isOnline ? `online${onlineCounts[r.name] > 1 ? ` · ${onlineCounts[r.name]} devices` : ""}` : "offline"}
              </span>
              {onSetAdmin && adminTarget && isOnline && r.name !== meName && (
                adminTarget.role === "admin" ? (
                  <button onClick={() => { if (confirm(`Remove Admin access from ${r.name}?`)) onSetAdmin(adminTarget, false); }} className="refos-destructive-button text-[11px] shrink-0" title="Remove Admin access">Remove Admin</button>
                ) : (
                  <button onClick={() => { if (confirm(`Give ${r.name} Admin access without requiring the Admin password?`)) onSetAdmin(adminTarget, true); }} className="text-[11px] font-semibold px-2 py-1 rounded-lg border border-emerald-300 text-emerald-700 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 shrink-0" title="Give Admin access">Make Admin</button>
                )
              )}
              {onRemove && !isOnline && (
                <button onClick={() => { if (confirm(`Remove ${r.name} from the volunteer list?`)) onRemove(r.name); }} className="refos-destructive-icon shrink-0" title="Remove volunteer"><Trash2 size={15} /></button>
              )}
              {onSetAssignment && member?.user_id && (
                <label className="w-full flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-700">
                  <MapPin size={15} className="text-slate-400 shrink-0" />
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-300 shrink-0">Assignment</span>
                  <select value={assignment} onChange={(event) => onSetAssignment(member, event.target.value)} className="ml-auto min-w-0 flex-1 max-w-[190px] rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100">
                    <option value="">Unassigned</option>
                    {[...new Set([...fieldLocations, ...VOLUNTEER_LOCATIONS, ...(assignment ? [assignment] : [])])].map((location) => <option key={location} value={location}>{fieldDisplayName(location, fieldNames)}</option>)}
                  </select>
                </label>
              )}
            </li>
          );
        })}
        {refs.length === 0 && <li className="text-sm text-slate-400 text-center py-6">No volunteers have joined this event yet.</li>}
      </ul>
    </>
  );
}

/* ============================ ROBOTS (inspection photos) ============================ */


function robotPhotoAngle(path) {
  const match = String(path || "").match(/\/(front|back|side|top|tag|lexan|ziptie|configuration)-[^/]+\.(?:jpe?g|webp)$/i);
  return match ? match[1].toLowerCase() : "";
}

function robotAngleCount(team, requiredRobotPhotos) {
  const angles = new Set((team?.photoKeys || []).map(path=>robotPhotoAngle(team?.inspectionStage === "elimination" ? path.replace(/\/elim_d\d+_/, "/") : path)).filter(Boolean));
  (team?._pendingRobotPhotos || []).forEach((photo) => angles.add(photo.angle));
  return normalizeRequiredRobotPhotos(requiredRobotPhotos).filter(key=>angles.has(key)).length;
}

function RobotList({ followups=[], requiredRobotPhotos, isIQ = false, teams, query, setQuery, onOpen }) {
  const q = query.trim().toUpperCase();
  const list = [...teams].sort((a, b) => a.number.localeCompare(b.number, undefined, { numeric: true }));
  const filtered = q ? list.filter((t) => t.number.toUpperCase().includes(q) || (t.name || "").toUpperCase().includes(q)) : list;
  const required = normalizeRequiredRobotPhotos(requiredRobotPhotos);
  const complete = teams.filter((team) => robotAngleCount(team,required) === required.length).length;
  return (
    <>
      <p className="text-xs text-slate-400 mb-3">{required.length ? `${complete} of ${teams.length} teams have all ${required.length} required pictures. Required: ${ROBOT_PHOTO_SLOTS.filter(slot=>required.includes(slot.key)).map(slot=>slot.label).join(", ")}.` : "No robot pictures are required for this event. All pictures are optional."}</p>
      <div className="relative mb-4">
        <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search teams by number or name" placeholder="Search team #"
          className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-slate-300" />
      </div>
      {filtered.length === 0 ? (
        <Empty title="No teams" sub="Try a different team number." />
      ) : (
        <ul className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {filtered.map((t) => {
            const key = (t.photoKeys || [])[0];
            const angleCount = robotAngleCount(t,required);
            const pendingCount = (t._pendingRobotPhotos || []).length;
            return (
              <li key={t.number}>
                <button onClick={() => onOpen(t.number)} className="w-full bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden hover:border-slate-300 dark:border-slate-600 hover:shadow-sm transition text-left">
                  <div className="aspect-square bg-slate-100 dark:bg-slate-700 grid place-items-center">
                    {key ? <Thumb pkey={key} /> : <Camera size={26} className="text-slate-300" />}
                  </div>
                  <div className="px-2.5 py-2 flex items-center gap-1.5">
                    <span className="font-mono font-bold text-slate-900 dark:text-slate-100 text-sm truncate">{t.number}</span>
                    <span className={`ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded-full ${angleCount === required.length ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300" : "bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300"}`}>{required.length ? `${angleCount}/${required.length}` : "Optional"}</span>
                    {followups.some(row=>row.payload.team===t.number)&&<span className="text-[10px] font-bold text-amber-800 dark:text-amber-300">Inspection follow-up</span>}
                    {pendingCount > 0 && <span className="text-[9px] font-bold text-sky-600 dark:text-sky-300">{pendingCount} queued</span>}
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

// League events: inspection pictures from other sessions, read only. Each session keeps its own.
function LeagueEarlierRobotPhotos({ team, league, onOpenPhoto }) {
  const bySession = new Map();
  for (const path of team.allPhotoKeys || []) {
    const sid = api.photoSessionFor(league.eventId, path);
    if (!sid || sid === league.session.id) continue;
    if (!bySession.has(sid)) bySession.set(sid, []);
    bySession.get(sid).push(path);
  }
  if (!bySession.size) return null;
  const ordered = league.sessions.filter((s) => bySession.has(s.id));
  return (
    <section className="mt-5">
      <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-1">Other sessions</h3>
      <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">Inspection pictures taken in other league sessions. They are kept as they were taken.</p>
      {ordered.map((s) => (
        <div key={s.id} className="mb-3">
          <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">{s.name}</div>
          <div className="flex gap-2 overflow-x-auto">{bySession.get(s.id).map((path) => <Thumb key={path} pkey={path} onOpen={onOpenPhoto} />)}</div>
        </div>
      ))}
    </section>
  );
}

// Robot reference: manage required angles, extra photos, and inspection follow-ups.
function RobotDetail({ isAIR=false, elimination = false, eventId, sessionId, onReferenceSaved, meName, canEditAttendance = false, requiredRobotPhotos, isIQ = false, team, onAddPhoto, onRemovePhoto, onRemovePendingPhoto, onOpenPhoto, canTakePhotos = true, canDeletePhotos = true }) {
  const league = useContext(LeagueUiContext);
  const [busy, setBusy] = useState(false);
  const [captureAngle, setCaptureAngle] = useState("");
  const [sequenceIndex, setSequenceIndex] = useState(-1);
  const [sequenceSlots, setSequenceSlots] = useState([]);
  const fileRef = useRef(null);
  if (!team) return <Empty title="Team not found" sub="" />;
  const photoSlots = sequenceIndex >= 0 && sequenceSlots.length ? sequenceSlots : robotPhotoSlots(requiredRobotPhotos,isIQ);
  const requiredCount = photoSlots.filter(slot=>slot.required).length;
  const photos = team.photoKeys || [];
  const sampleSources = [...new Map(photos.map(sampleRobotPhoto).filter(Boolean).map(photo=>[photo.credit,photo])).values()];
  const pendingPhotos = team._pendingRobotPhotos || [];
  const slotData = photoSlots.map((angle) => ({
    ...angle,
    remote: [...photos].reverse().find((path) => robotPhotoAngle(elimination ? path.replace(/\/elim_d\d+_/, "/") : path) === angle.key) || "",
    pending: [...pendingPhotos].reverse().find((photo) => photo.angle === angle.key) || null,
  }));
  const featuredKeys = new Set(slotData.map((slot) => slot.remote).filter(Boolean));
  const extraPhotos = photos.filter((path) => !featuredKeys.has(path));
  const featuredPendingIds = new Set(slotData.map((slot) => slot.pending?.id).filter(Boolean));
  const extraPendingPhotos = pendingPhotos.filter((photo) => !featuredPendingIds.has(photo.id));
  const completed = slotData.filter((slot) => slot.required && (slot.remote || slot.pending)).length;
  const chooseAngle = (angle) => {
    setSequenceIndex(-1);
    setCaptureAngle(angle);
    fileRef.current?.click();
  };
  const beginSequence = () => {
    setSequenceSlots(photoSlots);
    setSequenceIndex(0);
    setCaptureAngle(photoSlots[0].key);
  };
  const add = async (file) => {
    if (!file || !captureAngle) return;
    setBusy(true);
    try {
      // Robot reference photos: WebP (or JPEG fallback), max 1440 px, metadata stripped.
      // If compression fails the error is shown and nothing is uploaded.
      const { dataUrl } = await compressRobotPhoto(file);
      await onAddPhoto(team.number, dataUrl, captureAngle);
      const nextIndex = sequenceIndex + 1;
      if (sequenceIndex >= 0 && nextIndex < photoSlots.length) {
        setSequenceIndex(nextIndex);
        setCaptureAngle(photoSlots[nextIndex].key);
        // Required views come first; optional views wait for another tap.
        if (photoSlots[nextIndex].required) {
          // Mobile browsers may require another tap to reopen the camera.
          setTimeout(() => fileRef.current?.click(), 0);
        }
      } else {
        setSequenceIndex(-1);
        setCaptureAngle("");
      }
    } catch (error) {
      alert(error?.message || "Could not save that inspection picture. Try this picture again.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      {isIQ && !isAIR && <IQInspectionChecklist key={team.number} />}
      {sampleSources.length>0 && <aside className="mb-4 rounded-xl border border-indigo-200 bg-indigo-50 p-3 text-sm text-indigo-950 dark:border-indigo-700 dark:bg-indigo-950 dark:text-indigo-100">Sample reference pictures from real VEX U teams; these are not this fictional team's robot or completed inspection views. Photo sources: {sampleSources.map(photo=><a key={photo.credit} href={photo.source} target="_blank" rel="noreferrer" className="ml-1 underline">{photo.credit}</a>)}</aside>}

      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4 mb-4">
        {elimination && <p className="mb-2 text-sm font-semibold">Elimination Inspection</p>}
        <div className="font-mono font-bold text-2xl text-slate-900 dark:text-slate-100 leading-none">{team.number}</div>
        {team.name && <div className="text-sm text-slate-500 dark:text-slate-400 mt-1">{team.name}</div>}
        <div className={`mt-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${completed === requiredCount ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300" : "bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300"}`}>
          <Camera size={13}/>{!requiredCount ? "No pictures required" : completed === requiredCount ? "Required pictures complete" : `${completed} of ${requiredCount} required pictures`}
        </div>
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{requiredCount ? "Required views are configured by the event Admin. Photo completion does not certify inspection." : "All views are optional for this event."}</p>
        {canTakePhotos && <button type="button" onClick={beginSequence} disabled={busy} className="mt-3 w-full rounded-lg bg-[#D7212B] px-3 py-3 text-base font-bold text-white disabled:bg-slate-400"><Camera size={18} className="inline mr-1.5"/>Take pictures in order</button>}
      </div>
      <QrRobotPhotoCredits eventId={eventId} team={team.number}/>
      {!elimination && !isAIR && <RobotReferenceOptions onSaved={onReferenceSaved} eventId={eventId} sessionId={sessionId} team={team.number} meName={meName} canEdit={canEditAttendance}/>}
      {league&&<LeagueRobotAttendance key={`${league.session.id}:${team.number}`} eventId={league.eventId} sessionId={league.session.id} sessionName={league.session.name} team={team.number} meName={meName} canEdit={canEditAttendance}/>}
      {canTakePhotos && <input ref={fileRef} type="file" accept="image/*" capture="environment" hidden onChange={(event) => { const file = event.target.files?.[0]; event.target.value = ""; add(file); }} />}
      {canTakePhotos && sequenceIndex >= 0 && createPortal(
        <div className="fixed inset-0 z-[160] flex items-end justify-center bg-black/60 p-0 sm:items-center sm:p-4" onClick={() => { if (!busy) { setSequenceIndex(-1); setCaptureAngle(""); } }}>
          <div role="dialog" aria-modal="true" aria-labelledby="robot-photo-sequence-title" onClick={(event) => event.stopPropagation()} className="w-full max-w-lg rounded-t-2xl bg-white p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl dark:bg-slate-800 sm:rounded-2xl sm:p-6">
            <h2 id="robot-photo-sequence-title" className="text-xl font-bold text-slate-900 dark:text-white">Take all robot pictures</h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Take the required views first, then add any optional reference pictures.</p>
            <div role="status" className="mt-5 rounded-lg border border-sky-200 bg-sky-50 p-4 dark:border-sky-800 dark:bg-sky-950/30">
              <p className="mb-3 text-base font-semibold text-sky-900 dark:text-sky-100">Picture {sequenceIndex + 1} of {photoSlots.length}: {photoSlots[sequenceIndex].label}{photoSlots[sequenceIndex].required ? "" : " (optional)"}</p>
              <button type="button" onClick={() => fileRef.current?.click()} disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#D7212B] px-4 py-4 text-base font-bold text-white shadow-sm disabled:bg-slate-400"><Camera size={22}/>{busy ? "Saving picture…" : `Open camera: Take ${photoSlots[sequenceIndex].label} picture`}</button>
            </div>
            <button type="button" onClick={() => { setSequenceIndex(-1); setCaptureAngle(""); }} disabled={busy} className="mt-3 w-full rounded-lg border border-slate-200 px-3 py-3 text-sm font-semibold text-slate-700 dark:border-slate-600 dark:text-slate-200 disabled:opacity-50">{photoSlots[sequenceIndex].required ? "Stop taking pictures" : "Finish without optional pictures"}</button>
          </div>
        </div>, document.body)}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-3">
        {slotData.map((slot) => (
          <section key={slot.key} className={`rounded-xl border-2 overflow-hidden ${slot.remote || slot.pending ? "border-emerald-300 dark:border-emerald-800" : slot.required ? "border-dashed border-amber-300 dark:border-amber-700" : "border-dashed border-slate-300 dark:border-slate-600"}`}>
            <div className="px-3 py-2 flex items-center gap-2 bg-white dark:bg-slate-800">
              <span className="font-bold text-slate-900 dark:text-slate-100">{slot.label}</span>
              <span className={`ml-auto text-[10px] font-bold uppercase ${slot.remote || slot.pending ? "text-emerald-600 dark:text-emerald-300" : slot.required ? "text-amber-600 dark:text-amber-300" : "text-slate-400"}`}>{slot.pending ? "Queued" : slot.remote ? "Saved" : slot.required ? "Required" : "Optional"}</span>
            </div>
            <div className="relative aspect-[4/3] bg-slate-100 dark:bg-slate-700 grid place-items-center">
              {slot.pending ? <button onClick={() => onOpenPhoto(slot.pending.dataUrl)} className="w-full h-full"><img src={slot.pending.dataUrl} alt={`${slot.label} robot view queued for upload`} className="w-full h-full object-cover" /></button>
                : slot.remote ? <Thumb pkey={slot.remote} onOpen={onOpenPhoto} full />
                : <div className="text-center text-slate-400"><Camera size={28} className="mx-auto mb-1"/><span className="text-xs">No {slot.label.toLowerCase()} picture</span></div>}
              {canDeletePhotos && slot.pending && <button onClick={() => onRemovePendingPhoto(team.number, slot.pending.id)} className="absolute top-1 right-1 refos-destructive-photo rounded-full p-1" title="Remove queued picture"><Trash2 size={13}/></button>}
              {canDeletePhotos && !slot.pending && slot.remote && <button aria-label={`Delete ${slot.label.toLowerCase()} robot picture`} onClick={() => { if (confirm(`Delete the ${slot.label.toLowerCase()} robot picture?`)) onRemovePhoto(team.number, slot.remote); }} className="absolute top-1 right-1 refos-destructive-photo rounded-full p-1"><Trash2 size={13}/></button>}
            </div>
            {canTakePhotos && <button onClick={() => chooseAngle(slot.key)} disabled={busy} className="w-full px-3 py-2.5 bg-[#D7212B] text-white text-sm font-bold disabled:bg-slate-400"><Camera size={15} className="inline mr-1.5"/>{busy && captureAngle === slot.key ? "Saving…" : slot.remote || slot.pending ? `Retake ${slot.label}` : `Take ${slot.label}`}</button>}
            {canTakePhotos && slot.key==='configuration' && (slot.remote || slot.pending) && <button type="button" onClick={()=>chooseAngle('configuration')} disabled={busy} className="w-full min-h-[44px] border-t px-3 py-2 text-sm font-semibold">Add another configuration picture</button>}
          </section>
        ))}
      </div>
      {canTakePhotos && <button type="button" onClick={() => chooseAngle("other")} disabled={busy} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-white px-4 py-3 text-sm font-bold text-slate-700 disabled:opacity-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"><Camera size={18}/>{busy && captureAngle === "other" ? "Saving…" : "Add optional picture"}</button>}
      {pendingPhotos.length > 0 && <div className="mt-4 rounded-xl border border-sky-200 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/30 px-3 py-2 text-xs font-semibold text-sky-800 dark:text-sky-200">{pendingPhotos.length} inspection {pendingPhotos.length === 1 ? "picture is" : "pictures are"} saved on this device and will upload automatically when connected.</div>}
      {league && <LeagueEarlierRobotPhotos team={team} league={league} onOpenPhoto={onOpenPhoto} />}
      {(extraPhotos.length > 0 || extraPendingPhotos.length > 0) && <section className="mt-5"><h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-2">Additional pictures</h3><div className="grid grid-cols-2 sm:grid-cols-3 gap-2">{extraPendingPhotos.map((photo) => <div key={photo.id} className="relative aspect-square rounded-lg overflow-hidden border border-sky-300 bg-slate-100 dark:bg-slate-700"><button onClick={() => onOpenPhoto(photo.dataUrl)} className="h-full w-full"><img src={photo.dataUrl} alt="Additional robot picture queued for upload" className="h-full w-full object-cover" /></button><span className="absolute bottom-1 left-1 rounded bg-sky-900/80 px-1.5 py-0.5 text-xs font-bold text-white">Queued</span>{canDeletePhotos && <button onClick={() => onRemovePendingPhoto(team.number, photo.id)} className="absolute top-1 right-1 refos-destructive-photo rounded-full p-1" title="Remove queued picture"><Trash2 size={13}/></button>}</div>)}{extraPhotos.map((path) => <div key={path} className="relative aspect-square rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-700"><Thumb pkey={path} onOpen={onOpenPhoto} full />{canDeletePhotos && <button onClick={() => { if (confirm("Delete this robot picture?")) onRemovePhoto(team.number, path); }} className="absolute top-1 right-1 refos-destructive-photo rounded-full p-1"><Trash2 size={13}/></button>}</div>)}</div></section>}
    </>
  );
}

/* ============================ JUDGING (award nominations) ============================ */
const AWARDS = [
  { key: "sportsmanship", label: "Sportsmanship", full: "Sportsmanship Award",
    blurb: "Recognizes a team that consistently shows respect, professionalism, fairness, and positive conduct.",
    criteria: ["Courteous, respectful, and kind to everyone", "Cooperative and competes in a friendly spirit", "Honest, professional, and acts with integrity", "Adds positively to the event for others"] },
  { key: "energy", label: "Energy", full: "Energy Award",
    blurb: "Recognizes a team that brings enthusiasm, excitement, positivity, and spirit to the competition.",
    criteria: ["Keeps energy and positivity high", "Passion for robotics that lifts the event", "Encourages and supports other participants", "Shows strong, positive team or school spirit", "Cheers and celebrates positively and appropriately", "Engages positively with teams, volunteers, and spectators"] },
];
const G_RULE = /^G[1-5]$/i;

function JudgingView({ judgeNoteSubmit, judgeNotes, noms, viols, teamName, finalists, rankOrder = {}, canReorder = false, onMoveRank, onToggleFinalist, onNominate, onDeleteNom, onExport, emcee }) {
  const league = useContext(LeagueUiContext);
  const [award, setAward] = useState("sportsmanship");
  const [openTeam, setOpenTeam] = useState(null);

  // conduct flags: which G1–G5 rules each team has been cited for
  const gByTeam = {};
  for (const v of viols) {
    for (const c of splitRuleCodes(v.code)) {
      if (!G_RULE.test(c)) continue;
      const t = v.team; (gByTeam[t] = gByTeam[t] || {});
      gByTeam[t][c] = (gByTeam[t][c] || 0) + 1;
    }
  }

  const forAward = noms.filter((n) => n.award === award);
  const tally = {};
  for (const n of forAward) { tally[n.team] = tally[n.team] || { team: n.team, count: 0, noms: [] }; tally[n.team].count++; tally[n.team].noms.push(n); }
  const preferred = Array.isArray(rankOrder[award]) ? rankOrder[award] : [];
  const ranked = Object.values(tally).sort((a, b) => b.count - a.count ||
    (preferred.includes(a.team) ? preferred.indexOf(a.team) : Infinity) - (preferred.includes(b.team) ? preferred.indexOf(b.team) : Infinity) ||
    a.team.localeCompare(b.team, undefined, { numeric: true }));
  const cur = AWARDS.find((a) => a.key === award);

  return (
    <>
      {league && <p className="mb-4 text-sm text-slate-600 dark:text-slate-300">Nominations carry over from earlier league sessions. Showing nominations through {league.session.name}.</p>}
      {judgeNoteSubmit&&<div className="mb-4">{judgeNoteSubmit}</div>}
      {judgeNotes}
      {onExport && noms.length > 0 && (
        <div className="flex justify-end mb-2">
          <button onClick={onExport} className="inline-flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg px-3 py-1.5"><Download size={15} /> Export nominations</button>
        </div>
      )}
      <div className="flex gap-1.5 mb-4">
        {AWARDS.map((a) => (
          <button key={a.key} onClick={() => { setAward(a.key); setOpenTeam(null); }}
            className={`flex-1 px-3 py-2 rounded-lg text-sm font-semibold border ${award === a.key ? "bg-[#0D0F32] text-white border-[#0D0F32]" : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700"}`}>{a.full}</button>
        ))}
      </div>

      <button onClick={() => onNominate(award)} className="w-full mb-4 bg-[#D7212B] text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 hover:bg-[#B42024]">
        <Trophy size={18} /> Nominate a team for {cur.label}
      </button>

      {ranked.length === 0 ? (
        <Empty title="No nominations yet" sub={`Tap “Nominate a team” to add the first ${cur.label} nomination.`} />
      ) : (
        <ul className="space-y-2">
          {ranked.map((row, i) => {
            const g = gByTeam[row.team];
            const gCodes = g ? Object.keys(g).sort() : [];
            const expanded = openTeam === row.team;
            const isFinalist = finalists && finalists.has(`${award}::${row.team}`);
            return (
              <li key={row.team} className={`bg-white dark:bg-slate-800 rounded-xl border overflow-hidden ${(!emcee && isFinalist) ? "border-[#EBA622] ring-1 ring-[#EBA622]" : "border-slate-200 dark:border-slate-700"}`}>
                <div className="w-full px-4 py-3 flex items-center gap-3">
                  <button onClick={() => setOpenTeam(expanded ? null : row.team)} className="flex items-center gap-3 text-left flex-1 min-w-0">
                    <span className={`w-7 h-7 rounded-full grid place-items-center text-sm font-bold shrink-0 ${i === 0 ? "bg-[#EBA622] text-white" : "bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400"}`}>{i + 1}</span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono font-bold text-slate-900 dark:text-slate-100">{row.team}</span>
                        {teamName[row.team] && <span className="text-sm text-slate-500 dark:text-slate-400 truncate">{teamName[row.team]}</span>}
                        {!emcee && isFinalist && <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#8a6100] bg-[#EBA622]/20 border border-[#EBA622] rounded-md px-1.5 py-0.5"><Star size={10} className="fill-[#EBA622] text-[#EBA622]" /> FINALIST</span>}
                      </div>
                      {!emcee && gCodes.length > 0 && (
                        <div className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-red-700 bg-red-50 border border-red-200 rounded-md px-1.5 py-0.5">
                          <AlertTriangle size={11} /> Conduct: {gCodes.map((c) => `${c}${g[c] > 1 ? `×${g[c]}` : ""}`).join(", ")}
                        </div>
                      )}
                    </div>
                    <span className="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-sm font-semibold">{row.count} <span className="text-slate-400 font-normal text-xs">nom{row.count !== 1 ? "s" : ""}</span></span>
                  </button>
                  {canReorder && <div className="flex shrink-0 flex-col" aria-label={`Reorder ${row.team} among teams with ${row.count} nominations`}>
                    <button type="button" onClick={() => onMoveRank(award, row.team, -1)} disabled={i === 0 || ranked[i - 1].count !== row.count} aria-label={`Move ${row.team} up`} className="rounded px-1.5 text-sm font-bold text-slate-600 disabled:opacity-25 dark:text-slate-300">↑</button>
                    <button type="button" onClick={() => onMoveRank(award, row.team, 1)} disabled={i === ranked.length - 1 || ranked[i + 1].count !== row.count} aria-label={`Move ${row.team} down`} className="rounded px-1.5 text-sm font-bold text-slate-600 disabled:opacity-25 dark:text-slate-300">↓</button>
                  </div>}
                  {!emcee && <button onClick={() => onToggleFinalist(award, row.team)} title={isFinalist ? "Remove finalist" : "Mark finalist"} className="shrink-0 p-1">
                    <Star size={20} className={isFinalist ? "fill-[#EBA622] text-[#EBA622]" : "text-slate-300 hover:text-[#EBA622]"} />
                  </button>}
                </div>
                {expanded && (
                  <div className="border-t border-slate-100 divide-y divide-slate-100 dark:divide-slate-700">
                    {row.noms.sort((a, b) => b.createdAt - a.createdAt).map((n) => (
                      <div key={n.id} className="px-4 py-2.5 text-sm">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                          {league && <span className="font-semibold">{league.sessionName(n.sessionId || league.legacySessionId) || "Earlier league nomination"}</span>}
                          {fmtMatch(n.match) && <span className="font-mono font-semibold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">{fmtMatch(n.match)}</span>}
                          {n.by && <span className="flex items-center gap-1"><UserCircle2 size={12} /> Submitted by {n.by}</span>}
                          {n.byRole && <span title="Volunteer position" className={`text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded-md border ${roleChip(n.byRole)}`}>{n.byRole}</span>}
                          <span className="ml-auto">{fmtTime(n.createdAt)}</span>
                          {!emcee && <button onClick={() => { if (confirm("Remove this nomination?")) onDeleteNom(n.id); }} className="refos-destructive-icon"><Trash2 size={14} /></button>}
                        </div>
                        {n.reason ? <p className="text-slate-700 dark:text-slate-200 mt-1">{n.reason}</p> : <p className="text-slate-400 italic mt-1">No reason given</p>}
                        {n.criteria && n.criteria.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1.5">
                            {n.criteria.map((c) => <span key={c} className="text-[11px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">{c}</span>)}
                          </div>
                        )}
                        {n.whereWhen && <p className="text-[11px] text-slate-400 mt-1">Where/when: {n.whereWhen}</p>}
                      </div>
                    ))}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

// Nomination form: collect award criteria, observations, and submitter information.
function NominateModal({ teams, presetAward, me, lastMatch, event, matches, onSetName, onClose, onSave }) {
  const [award, setAward] = useState(presetAward || "sportsmanship");
  const sortedTeams = useMemo(() => [...teams].sort((a, b) => String(a.number).localeCompare(String(b.number), "en", { numeric: true, sensitivity: "base" })), [teams]);
  const [team, setTeam] = useState(sortedTeams[0]?.number ?? "");
  const [creatingNew, setCreatingNew] = useState(teams.length === 0);
  const [newNumber, setNewNumber] = useState("");
  const [newName, setNewName] = useState("");
  const [matchPhase, setMatchPhase] = useState("none");
  const [matchNum, setMatchNum] = useState("");
  const [reason, setReason] = useState("");
  const [whereWhen, setWhereWhen] = useState("");
  const [criteria, setCriteria] = useState([]);
  const [busy, setBusy] = useState(false);
  const [visibleViewport, setVisibleViewport] = useState(null);
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    const update = () => setVisibleViewport({ top: viewport.offsetTop, height: viewport.height });
    update();
    viewport.addEventListener("resize", update);
    viewport.addEventListener("scroll", update);
    return () => { viewport.removeEventListener("resize", update); viewport.removeEventListener("scroll", update); };
  }, []);
  const awardDef = AWARDS.find((a) => a.key === award) || AWARDS[0];
  const toggleCriterion = (c) => setCriteria((cur) => cur.includes(c) ? cur.filter((x) => x !== c) : [...cur, c]);
  const pickAward = (k) => { setAward(k); setCriteria([]); };
  const count = phaseCount(matchPhase, event);
  const valid = (creatingNew ? newNumber.trim() : team) && reason.trim();
  const submit = async () => {
    if (!valid || busy) return; setBusy(true);
    try { await onSave({ award, team: creatingNew ? "" : team, newNumber, newName, reason, criteria, whereWhen, match: { phase: matchPhase, num: matchNum } }); }
    catch (e) { alert("Could not save: " + (e.message || e)); setBusy(false); }
  };
  return createPortal(
    <div className="fixed inset-x-0 z-[110] bg-black/40 flex items-end sm:items-center justify-center" style={{ top: visibleViewport?.top ?? 0, height: visibleViewport?.height ?? "100dvh" }}>
      <div className="bg-slate-50 dark:bg-slate-900 w-full sm:max-w-lg sm:rounded-2xl rounded-t-2xl max-h-full sm:max-h-[92dvh] flex flex-col overflow-hidden">
        <div className="shrink-0 bg-slate-50 dark:bg-slate-900 px-4 py-3 flex items-center justify-between border-b border-slate-200 dark:border-slate-700">
          <h2 className="font-bold text-slate-900 dark:text-slate-100">Nominate for an award</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:text-slate-300"><X size={22} /></button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain touch-pan-y p-4 space-y-4">
          <button onClick={onSetName} className="w-full flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2">
            <UserCircle2 size={15} className="text-slate-400" />
            {me?.name ? <>Nominating as <b className="text-slate-700 dark:text-slate-200">{me.name}</b></> : <span className="text-amber-600 font-medium">Tap to set your ref name</span>}
          </button>

          <div>
            <Label>Award</Label>
            <div className="grid grid-cols-2 gap-2">
              {AWARDS.map((a) => (
                <button key={a.key} onClick={() => pickAward(a.key)}
                  className={`py-2.5 rounded-lg border-2 font-semibold text-sm flex items-center justify-center gap-1.5 ${award === a.key ? "bg-[#0D0F32] text-white border-transparent" : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700"}`}>
                  <Trophy size={15} /> {a.full}
                </button>
              ))}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 italic">{awardDef.blurb}</p>
          </div>

          <div>
            <Label>Team</Label>
            {creatingNew ? (
              <div className="space-y-2">
                <input autoFocus value={newNumber} onChange={(e) => setNewNumber(e.target.value)} placeholder="Team number (e.g. 1234A)"
                  className="w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 font-mono focus:outline-none focus:ring-2 focus:ring-slate-300" />
                <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Team name (optional)"
                  className="w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 text-sm focus:outline-none focus:ring-2 focus:ring-slate-300" />
                {teams.length > 0 && <button onClick={() => setCreatingNew(false)} className="text-sm text-slate-500 dark:text-slate-400 underline">Pick an existing team instead</button>}
              </div>
            ) : (
              <select aria-label="Team to nominate" value={team} onChange={(e) => setTeam(e.target.value)} className="w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-300">
                {sortedTeams.map((t) => <option key={t.number} value={t.number}>{t.number}{t.name ? ` — ${t.name}` : ""}</option>)}
              </select>
            )}
          </div>

          <div>
            <Label>Match</Label>
            <div className="flex gap-2">
              <select value={matchPhase} onChange={(e) => { setMatchPhase(e.target.value); setMatchNum(""); }} className="flex-1 px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-300">
                {availablePhases(event).map((p) => <option key={p.key} value={p.key}>{p.label}</option>)}
              </select>
              {matchPhase !== "none" && count > 0 && (
                <select value={matchNum} onChange={(e) => setMatchNum(e.target.value)} className="w-32 px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-300">
                  <option value="">#</option>
                  {Array.from({ length: count }, (_, i) => String(i + 1)).map((n) => <option key={n} value={n}>{fmtMatch({ phase: matchPhase, num: n })}</option>)}
                </select>
              )}
            </div>
          </div>

          <div>
            <Label>Observed criteria <span className="font-normal text-slate-400">(check all that apply)</span></Label>
            <div className="space-y-1.5 mt-1">
              {awardDef.criteria.map((c) => (
                <button key={c} onClick={() => toggleCriterion(c)} className={`w-full text-left flex items-start gap-2 px-3 py-2 rounded-lg border text-sm ${criteria.includes(c) ? "border-[#0D0F32] bg-slate-50 dark:bg-slate-800 dark:border-slate-500" : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"}`}>
                  <span className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 ${criteria.includes(c) ? "bg-[#0D0F32] border-[#0D0F32]" : "border-slate-300 dark:border-slate-600"}`}>{criteria.includes(c) && <Check size={12} className="text-white" />}</span>
                  <span className="text-slate-700 dark:text-slate-200">{c}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <Label>Specific example observed</Label>
            <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={3} placeholder="Briefly describe what the team did…"
              className="w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 text-sm focus:outline-none focus:ring-2 focus:ring-slate-300" />
          </div>

          <div>
            <Label>Where / when observed <span className="font-normal text-slate-400">(optional)</span></Label>
            <input value={whereWhen} onChange={(e) => setWhereWhen(e.target.value)} placeholder="e.g. pit area during lunch, Field 2 after Q34"
              className="w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 text-sm focus:outline-none focus:ring-2 focus:ring-slate-300" />
          </div>
        </div>
        <div className="shrink-0 bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-700 p-4 flex gap-2" style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}>
          <button onClick={onClose} className="px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 font-medium text-slate-600 dark:text-slate-300">Cancel</button>
          <button onClick={submit} disabled={!valid || busy} className={`flex-1 py-3 rounded-lg font-semibold text-white transition ${valid && !busy ? "bg-[#D7212B] hover:bg-[#B42024]" : "bg-slate-300"}`}>{busy ? "Saving…" : "Save nomination"}</button>
        </div>
      </div>
    </div>, document.body
  );
}

/* ============================ ACTIVITY FEED (admin) ============================ */
function ActivityFeed({ viols, onOpenPhoto, onDeleteViolation, onEditViolation, canManage = false }) {
  const sorted = [...viols].sort((a, b) => b.createdAt - a.createdAt);
  if (sorted.length === 0) return <Empty title="No activity yet" sub="Violations will appear here as refs log them." />;
  return (
    <>
      <p className="text-xs text-slate-400 mb-3">{sorted.length} violation{sorted.length !== 1 ? "s" : ""} logged, newest first.</p>
      <ul className="space-y-2">{sorted.map((v) => <ViolationCard key={v.id} v={v} onDelete={onDeleteViolation} onOpenPhoto={onOpenPhoto} onEdit={onEditViolation} canManage={canManage} showTeam />)}</ul>
    </>
  );
}

/* ============================ RANKINGS (admin) ============================ */
function EventRankings({ isAIR=false, isIQ = false, teams, records, importedRecords, skills, onImportSkills, onImportRankings }) {
  const [section, setSection] = useState("qualification");
  const names = new Map(teams.map((team) => [team.number, team.name]));
  const qualifications = teams.filter((team) => Number(team.rank) > 0).sort((a, b) => Number(a.rank) - Number(b.rank) || a.number.localeCompare(b.number, undefined, { numeric: true }));
  const rankedSkills = [...skills].sort((a, b) => Number(a.rank) - Number(b.rank) || b.total - a.total);
  const active = section === "qualification" ? qualifications : rankedSkills;
  // WP / AP / SP columns appear only when the imported TM rankings include them.
  const showPoints = !isIQ && section === "qualification" && Object.values(importedRecords || {}).some((r) => r && r.wp != null);
  const fmtStat = (v) => v == null || !Number.isFinite(Number(v)) ? "—" : String(Number(v));
  return <section className="space-y-4">
    <div className="flex flex-wrap items-center gap-2">
      <button onClick={() => setSection("qualification")} aria-pressed={section === "qualification"} className={`px-4 py-2 rounded-lg text-sm font-bold ${section === "qualification" ? "bg-[#0D0F32] text-white" : "bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700"}`}>Qualification rankings</button>
      <button onClick={() => setSection("skills")} aria-pressed={section === "skills"} className={`px-4 py-2 rounded-lg text-sm font-bold ${section === "skills" ? "bg-[#0D0F32] text-white" : "bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700"}`}>Skills Challenge</button>
      {section === "qualification" && onImportRankings && <button onClick={onImportRankings} className="ml-auto min-h-[44px] px-4 py-2 rounded-lg bg-[#D7212B] text-white text-sm font-semibold">Import qualification rankings</button>}
      {section === "skills" && onImportSkills && <button onClick={onImportSkills} className="ml-auto px-4 py-2 rounded-lg bg-[#D7212B] text-white text-sm font-semibold">Import skills rankings</button>}
    </div>
    {isIQ && !isAIR && <p className="text-sm">Qualification ranks and averages are imported from TM, including excluded scores and tiebreakers. Skills use the best Driving + Autonomous Coding results; TM resolves all skills tiebreakers and the three-run allowance per category. Ref OS does not calculate official rankings from match scores.</p>}
    {!active.length ? <Empty title={section === "skills" ? "No Skills Challenge scores yet" : "No qualification rankings yet"} sub="Import the Tournament Manager standings in the Sync Center." /> :
      <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
        <table className="w-full text-sm text-left"><thead className="bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-200"><tr><th className="px-3 py-3">Rank</th><th className="px-3 py-3">Team</th><th className="px-3 py-3">Name</th>{section === "qualification" && (isIQ ? <><th className="px-3 py-3 text-right">Average score</th><th className="px-3 py-3 text-right">Played</th></> : <th className="px-3 py-3 text-right whitespace-nowrap" title="Wins, losses, ties">W L T</th>)}{showPoints && <><th className="px-3 py-3 text-right" title="Win points">WP</th><th className="px-3 py-3 text-right" title="Autonomous points">AP</th><th className="px-3 py-3 text-right" title="Strength of schedule points">SP</th></>}{section === "skills" && <><th className="px-3 py-3 text-right">Driver</th><th className="px-3 py-3 text-right">{isIQ ? "Autonomous Coding" : "Autonomous"}</th><th className="px-3 py-3 text-right">Total</th></>}</tr></thead>
          <tbody>{active.map((row) => <tr key={row.number} className="border-t border-slate-100 dark:border-slate-700"><td className="px-3 py-3 font-bold">{row.rank ?? "—"}</td><td className="px-3 py-3 font-mono font-bold whitespace-nowrap">{row.number}</td><td className="px-3 py-3 text-slate-500 dark:text-slate-300">{names.get(row.number) || "—"}</td>{section === "qualification" && isIQ && <><td className="px-3 py-3 text-right">{fmtStat(importedRecords[row.number]?.avgPoints)}</td><td className="px-3 py-3 text-right">{fmtStat(importedRecords[row.number]?.played)}</td></>}{section === "qualification" && !isIQ && <td className="px-3 py-3 text-right font-mono tabular-nums whitespace-nowrap" title="Wins, losses, ties">{(() => { const imported = importedRecords[row.number]; const r = imported && imported.w != null ? imported : records[row.number]; return r && r.w != null ? `${r.w}-${r.l}-${r.t}` : "—"; })()}</td>}{showPoints && (() => { const r = importedRecords[row.number] || {}; return <><td className="px-3 py-3 text-right font-mono tabular-nums">{fmtStat(r.wp)}</td><td className="px-3 py-3 text-right font-mono tabular-nums">{fmtStat(r.ap)}</td><td className="px-3 py-3 text-right font-mono tabular-nums">{fmtStat(r.sp)}</td></>; })()}{section === "skills" && <><td className="px-3 py-3 text-right">{row.driver ?? "—"}</td><td className="px-3 py-3 text-right">{row.programming ?? "—"}</td><td className="px-3 py-3 text-right font-bold">{row.total}</td></>}</tr>)}</tbody>
        </table>
      </div>}
  </section>;
}

function Rankings({ viols, teamName }) {
  const stat = {};
  for (const v of viols) {
    const t = v.team; if (!t) continue;
    stat[t] = stat[t] || { team: t, total: 0, minor: 0, major: 0, inspection: 0 };
    stat[t].total++; stat[t][v.type] = (stat[t][v.type] || 0) + 1;
  }
  // weight: major counts more than minor for ordering
  const ranked = Object.values(stat).sort((a, b) =>
    (b.major * 3 + b.minor + b.inspection) - (a.major * 3 + a.minor + a.inspection) ||
    b.total - a.total || a.team.localeCompare(b.team, undefined, { numeric: true }));
  if (ranked.length === 0) return <Empty title="No violations yet" sub="Team rankings appear once violations are logged." />;
  return (
    <>
      <ExcellenceEligibility teams={teams} skills={skills}/>

      <p className="text-xs text-slate-400 mb-3">{ranked.length} team{ranked.length !== 1 ? "s" : ""} with violations, most to least (Majors weighted highest).</p>
      <ul className="space-y-2">
        {ranked.map((r, i) => (
          <li key={r.team} className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-3 flex items-center gap-3">
            <span className={`w-7 h-7 rounded-full grid place-items-center text-sm font-bold shrink-0 ${i === 0 ? "bg-[#D7212B] text-white" : "bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400"}`}>{i + 1}</span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-slate-900 dark:text-slate-100">{r.team}</span>
                {teamName[r.team] && <span className="text-sm text-slate-500 dark:text-slate-400 truncate">{teamName[r.team]}</span>}
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                {ORDER.map((ty) => r[ty] ? (
                  <span key={ty} className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[11px] font-semibold border ${TYPES[ty].badge}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${TYPES[ty].dot}`} />{TYPES[ty].label} {r[ty]}
                  </span>) : null)}
              </div>
            </div>
            <span className="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-sm font-semibold">{r.total} <span className="text-slate-400 font-normal text-xs">total</span></span>
          </li>
        ))}
      </ul>
    </>
  );
}


/* ============================ TOURNAMENT MANAGER SYNC CENTER ============================ */
/* ============================ IMPORT VALIDATION PREVIEW ============================ */
function ImportPreviewModal({ preview, onImport, onCancel }) {
  if (!preview) return null;
  return (
    <div className="fixed inset-0 z-[60] bg-black/40 flex items-center justify-center p-4" onClick={onCancel}>
      <div className="bg-white dark:bg-slate-800 w-full max-w-sm rounded-2xl p-5" onClick={(e) => e.stopPropagation()}>
        <h2 className="font-bold text-slate-900 dark:text-slate-100 text-lg flex items-center gap-2"><Upload size={18} /> Review Tournament Manager changes</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5"><b className="text-slate-700 dark:text-slate-200">{preview.title}</b></p>
        <p className="text-xs text-slate-400 mt-1">Nothing is written until you choose Apply changes.</p>
        <div className="flex flex-wrap gap-1.5 mt-3">
          {preview.chips.map((c, i) => (
            <span key={i} className={`text-xs font-mono px-2 py-1 rounded-md ${c.warn ? "bg-red-100 text-red-700 border border-red-300 dark:bg-red-900/40 dark:text-red-200 dark:border-red-700 font-bold" : "bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200"}`}>{c.label || c}</span>
          ))}
        </div>
        {preview.warnings && preview.warnings.length > 0 && (
          <div className="mt-3 text-[11px] text-amber-700 dark:text-amber-300 space-y-0.5">
            {preview.warnings.map((w, i) => <div key={i}>• {w}</div>)}
          </div>
        )}
        {preview.chips.some((c) => c.warn) && <p className="mt-3 text-[11px] text-red-600 dark:text-red-300">Unknown teams aren\'t in your roster — check you picked the right file, or import teams first.</p>}
        {preview.noChanges && <div className="mt-3 rounded-lg border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 px-3 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300">Ref-OS found no data changes to apply.</div>}
        <div className="flex gap-2 mt-5">
          <button onClick={onCancel} className="flex-1 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 font-medium text-slate-600 dark:text-slate-300">{preview.noChanges ? "Close" : "Cancel"}</button>
          {!preview.noChanges && <button onClick={onImport} className="flex-1 py-2.5 rounded-lg bg-[#D7212B] text-white font-semibold hover:bg-[#B42024]">Apply changes</button>}
        </div>
      </div>
    </div>
  );
}

// Sync dashboard: launch connector setup and review exported Tournament Manager data.
function TMSyncCenter({ isIQ = false, onClose, onConnectApi, onImportTeams, onImportMatches, onImportRankings, onImportSkills, onImportAlliances, onImportScores, onImportPackage, packageRunning = false, stats, syncStatus, leagueImport = null }) {
  const items = [
    { key: "teams", title: "Teams", detail: `${stats.teams} teams loaded`, action: "Import teams", onClick: onImportTeams, Icon: Users },
    { key: "matches", title: "Match schedule", detail: `${stats.matches} matches loaded`, action: "Import matches", onClick: onImportMatches, Icon: ListOrdered },
    { key: "rankings", title: "Qualification rankings", detail: `${stats.ranked} ranked teams`, action: "Upload rankings", onClick: onImportRankings, Icon: BarChart3 },
    { key: "skills", title: "Skills Challenge rankings", detail: `${stats.skills} teams with scores`, action: "Import skills", onClick: onImportSkills, Icon: Trophy },
    { key: "alliances", title: "Alliance selection", detail: `${stats.alliances} / 16 alliances loaded`, action: "Upload alliances", onClick: onImportAlliances, Icon: GitBranch },
    { key: "scores", title: "Match results", detail: `${stats.scored} scored matches`, action: "Import scores", onClick: onImportScores, Icon: Trophy },
  ].filter(item=>!isIQ || item.key!=="alliances");
  const when = (ts) => {
    if (!ts) return "Not imported this session";
    const d = new Date(ts);
    return `Last updated ${d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}`;
  };
  return (
    <div className="fixed inset-0 z-40 bg-black/40 flex items-end sm:items-center justify-center">
      <div className="bg-slate-50 dark:bg-slate-900 w-full sm:max-w-xl sm:rounded-2xl rounded-t-2xl max-h-[92vh] overflow-y-auto">
        <div className="sticky top-0 bg-slate-50 dark:bg-slate-900 px-4 py-3 flex items-center justify-between border-b border-slate-200 dark:border-slate-700 z-10">
          <div>
            <h2 className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2"><RefreshCw size={18} className="text-[#D7212B]" /> Tournament Manager Sync Center</h2>
            <p className="text-xs text-slate-400 mt-0.5">Connect to Tournament Manager or import its CSV exports.</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X size={22} /></button>
        </div>
        <div className="p-4 space-y-3">
          {onConnectApi && <div className="rounded-xl border border-blue-200 dark:border-blue-800 bg-white dark:bg-slate-800 p-3"><h3 className="font-semibold">Automatic TM sync · Experimental</h3><p className="mt-1 text-sm text-slate-500">Connect the local TM API to sync teams, match scores, qualification rankings, and skills. You can also add missing matches.</p><button onClick={onConnectApi} className="mt-3 w-full min-h-[44px] rounded-lg bg-red-700 text-white px-3 py-2 font-semibold">Connect Tournament Manager</button></div>}
          {isIQ && <p className="text-sm">IQ supports live TM API and VEX Events sync, or import categories individually. In TM, choose File → Export → Match List and Results. Import that CSV directly: Red1 and Blue1 are partner teams, and Scored=False leaves scores unchanged. Round, Match, Team1, Team2, Field and optional shared Score columns also work. Use Finals for ranked partnerships; no alliance-selection export is needed.</p>}
          {leagueImport && (
            <div className="bg-white dark:bg-slate-800 rounded-xl border-2 border-sky-300 dark:border-sky-800 p-4">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">League</div>
              <div className="font-semibold text-slate-900 dark:text-slate-100">{leagueImport.leagueName}</div>
              <label htmlFor="tm-import-session" className="mt-3 block text-sm font-semibold text-slate-700 dark:text-slate-200">Import Into</label>
              <select id="tm-import-session" value={leagueImport.currentId} disabled={!leagueImport.canChoose} onChange={(e) => leagueImport.onChange(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm font-semibold">
                {leagueImport.sessions.map((s) => <option key={s.id} value={s.id}>{s.name}{s.id === leagueImport.activeId ? " (Active)" : ` (${SESSION_STATUS_LABELS[s.status]})`}</option>)}
              </select>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">Matches, rankings, skills, alliances, and results go into this session only. Other sessions are not changed. Teams are added to the league roster.</p>
            </div>
          )}
          {onImportPackage && (
            <div className="bg-white dark:bg-slate-800 rounded-xl border-2 border-red-200 dark:border-red-900 p-4">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-red-50 dark:bg-red-950/40 flex items-center justify-center shrink-0">
                  <Upload size={18} className="text-[#D7212B]" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-slate-900 dark:text-slate-100">TM Driven Event Setup</div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Select your Tournament Manager exports together. Ref OS identifies teams, schedule, rankings, skills, alliances, and results, then runs the normal change preview for each detected file.</p>
                </div>
              </div>
              <button onClick={onImportPackage} disabled={packageRunning}
                className="mt-3 w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#D7212B] text-white text-sm font-semibold hover:bg-[#B42024] disabled:bg-slate-400">
                <Upload size={16} /> {packageRunning ? "Importing TM Event Package…" : "Import TM Event Package"}
              </button>
            </div>
          )}
          {onImportPackage && <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-400 pt-1">Or update one category</div>}
          {items.map(({ key, title, detail, action, onClick, Icon }) => (
            <div key={key} className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-3">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-700 flex items-center justify-center shrink-0">
                  <Icon size={18} className="text-slate-600 dark:text-slate-300" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-slate-900 dark:text-slate-100">{title}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{detail}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{when(syncStatus[key])}</div>
                </div>
                <button onClick={onClick} className="shrink-0 px-3 py-2 rounded-lg bg-[#0D0F32] text-white text-xs font-semibold hover:bg-[#171a45]">
                  {action}
                </button>
              </div>
            </div>
          ))}
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-3 text-xs text-slate-500 dark:text-slate-400">
            Recommended event flow: teams and schedule first, rankings after qualifications, alliances when selection is complete, then results as matches are scored.
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================ ALLIANCE SELECTION (admin) ============================ */
function AllianceSelection({ tmActivity, onOpenMatch, matches, finalsBestOf = 1, onImport, onSetWinner, canImport = false, canEditBracket = false }) {
  const [liveNow, setLiveNow] = useState(Date.now);
  useEffect(() => { const timer = setInterval(() => setLiveNow(Date.now()), 5000); return () => clearInterval(timer); }, []);
  const liveHighlights = tmMatchHighlights(matches || {}, tmActivity, liveNow);
  const currentMatches = Object.values(matches || {}).filter(m => m.phase !== 'qual' && m.phase !== 'practice' && liveHighlights[m.id] === 'current');
  const finalGames = Number(finalsBestOf) === 3 ? 3 : 1;
  const winsNeeded = Math.floor(finalGames / 2) + 1;
  const ROUNDS = [["r16", "Round of 16"], ["qf", "Quarterfinals"], ["sf", "Semifinals"], ["final", `Finals (best of ${finalGames})`]];
  const byPhase = (p) => Object.values(matches || {}).filter((m) => m.phase === p).sort(tmMatchOrder);
  const hasBracket = ROUNDS.some(([phase]) => byPhase(phase).length > 0);
  // Replay games remain visible and only decisive results count toward the series.
  const finals = latestTmAttempts(byPhase("final"));
  let champion = null;
  if (finals.length) {
    const tally = {};
    for (const f of finals) { const w = ["red", "blue"].includes(f.winner) ? (f.winner === "red" ? f.red : f.blue) : null; if (w) { const key = w.join(" "); tally[key] = (tally[key] || 0) + 1; } }
    for (const k in tally) if (tally[k] >= winsNeeded) champion = k;
  }
  const Side = ({ m, side }) => {
    const teamsArr = side === "red" ? m.red : m.blue;
    const won = m.winner === side;
    return (
      <button disabled={!canEditBracket} onClick={() => canEditBracket && onSetWinner(m, side)}
        className={`flex-1 min-w-0 min-h-[44px] px-2 py-2 rounded-lg border text-left break-words disabled:cursor-default ${won ? (side === "red" ? "bg-red-600 text-white border-red-600" : "bg-blue-600 text-white border-blue-600") : `bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 ${side === "red" ? "text-red-700 dark:text-red-300" : "text-blue-700 dark:text-blue-300"}`}`}>
        <span className="font-mono text-xs font-bold">{teamsArr.join(" ") || "—"}</span>
        {won && <Check size={13} className="inline ml-1" />}
      </button>
    );
  };
  return (
    <section className="refos-alliances min-w-0" aria-label="Alliances and elimination bracket">
      <TmFieldActivity value={tmActivity} />
      {currentMatches.map(m => <button key={m.id} type="button" onClick={() => onOpenMatch(m.id)} className="min-h-[44px] px-3 py-2 mb-3 mr-2 rounded-lg border border-emerald-500 bg-emerald-50 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-200 text-sm font-semibold">Jump to current match · {(eliminationGameLabel(m, matches) || fmtMatch(m))}</button>)}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4 mb-4">
        <h2 className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2"><GitBranch size={18} className="text-[#D7212B]" /> Import alliances</h2>
        <ol className="list-decimal pl-5 mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
          <li>Complete and finalize alliance selection in Tournament Manager.</li>
          <li>In Tournament Manager, export <b>Match List and Results</b> as a CSV file after the elimination match list has been created.</li>
          <li>Choose <b>Import Alliances</b> below and select that CSV.</li>
          <li>Review the change preview and the target event or League session, then choose <b>Apply changes</b>.</li>
          <li>In the bracket below, select the winning alliance in each match to advance it to the next round. Select it again to clear a mistaken winner.</li>
        </ol>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-3">This import currently requires a full Round of 16: eight Round 6 rows, with Instance 1 through 8 and the Round, Instance, Red1, Red2, Blue1, and Blue2 columns. Applying it replaces the current Round of 16 and all 16 alliance assignments.</p>
        {canImport ? <button onClick={onImport} className="w-full sm:w-auto mt-4 px-5 py-3 rounded-xl bg-[#D7212B] hover:bg-[#B42024] text-white font-bold flex items-center justify-center gap-2"><GitBranch size={18} /> Import Alliances</button> : <p className="text-sm text-slate-500 dark:text-slate-400 mt-3">An event Admin imports alliances. Your available bracket controls appear below.</p>}
      </div>
      {!hasBracket && <p className="text-sm text-slate-500 dark:text-slate-400">No elimination bracket loaded yet. Import the Tournament Manager file to get started.</p>}

      {hasBracket && (
        <div className="mt-6">
          <h2 className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 mb-1"><Trophy size={18} className="text-[#D7212B]" /> Bracket</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">{canEditBracket ? `Tap the winning alliance in each match. Winners auto-advance — QF from R16, SF from QF, and a best-of-${finalGames} Final from SF. Tap a winner again to clear it.` : "Current elimination bracket and winners — view only."}</p>
          {champion && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 dark:bg-amber-950/40 dark:border-amber-800 p-3 mb-3 flex items-center gap-2">
              <Trophy size={18} className="text-amber-500" />
              <span className="text-sm text-amber-800 dark:text-amber-200">Champion alliance: <b className="font-mono">{champion}</b></span>
            </div>
          )}
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">Follow the ladder from left to right. Scroll sideways to see later rounds.</p>
          <div className="refos-bracket-scroll" tabIndex={0} role="region" aria-label="Scrollable elimination bracket ladder">
            <div className="refos-bracket-ladder">
              {ROUNDS.slice(ROUNDS.findIndex(([phase]) => byPhase(phase).length)).map(([phase, label], roundIndex, visibleRounds) => {
                const count = {r16:8,qf:4,sf:2,final:1}[phase];
                const ms = byPhase(phase);
                const groups = Array.from({length:count}, (_,i) => ms.filter(m => eliminationPairingKey(m) === `${phase}:${i+1}`));
                const previous = visibleRounds[roundIndex-1]?.[0];
                return <section key={phase} className="refos-bracket-round" aria-label={label}>
                  <h3 className="refos-bracket-round-title font-semibold">{label}</h3>
                  <div className="refos-bracket-slots" style={{gridTemplateRows:`repeat(${count}, minmax(0, 1fr))`}}>
                    {groups.map((games, slot) => <div key={slot} className={`refos-bracket-slot ${roundIndex ? 'has-feeder' : ''} ${roundIndex < visibleRounds.length-1 ? 'has-next' : ''} ${slot%2===0?'pair-top':'pair-bottom'}`}>
                      <div className="refos-bracket-series rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
                        <h4 className="text-sm font-semibold px-3 pt-3">{phase==='final'?'Final':`${{r16:'R16',qf:'QF',sf:'SF'}[phase]}-${slot+1}`}</h4>
                        {games.length ? games.map(m => <div key={m.id} className={`refos-ladder-game p-3 ${liveHighlights[m.id] === 'current' ? 'ring-2 ring-inset ring-emerald-500' : liveHighlights[m.id] === 'upcoming' ? 'ring-2 ring-inset ring-amber-500' : ''}`}>
                          {liveHighlights[m.id] && <p className="text-xs font-semibold mb-2">{liveHighlights[m.id] === 'current' ? 'Playing now' : 'Up next'}</p>}
                          <span className="block text-xs text-slate-500 dark:text-slate-400 mb-2">{eliminationGameLabel(m, matches) || (phase==='final'?`Final ${m.num}`:fmtMatch(m))}</span>
                          <div className="refos-ladder-sides"><Side m={m} side="red"/><Side m={m} side="blue"/></div>
                          <p className="text-xs font-mono mt-2">{m.redScore != null && m.blueScore != null ? `Score ${m.redScore} – ${m.blueScore}${eliminationResultLabel(m) ? ' · '+eliminationResultLabel(m) : ''}` : 'Awaiting score'}</p>
                          {canEditBracket && m.redScore != null && m.blueScore != null && <button type="button" className="mt-2 min-h-[44px] rounded-lg border px-3 text-sm" onClick={()=>onSetWinner(m,'double_dq')}>{m.winner==='double_dq'?'Clear double DQ':'Mark double DQ'}</button>}
                        </div>) : <div className="p-3 text-xs text-slate-500 dark:text-slate-400 space-y-3">
                          <p>{previous ? `Winner of ${{r16:'R16',qf:'QF',sf:'SF'}[previous]}-${slot*2+1}` : 'Alliance to be determined'}</p>
                          <p>{previous ? `Winner of ${{r16:'R16',qf:'QF',sf:'SF'}[previous]}-${slot*2+2}` : 'Alliance to be determined'}</p>
                          <p>Awaiting matchup</p>
                        </div>}
                      </div>
                    </div>)}
                  </div>
                </section>;
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

/* ============================ ADD ELIMINATION MATCH (admin) ============================ */
function AddMatchModal({ teams, onSave, onClose }) {
  const ELIM = [{ key: "r16", label: "Round of 16" }, { key: "qf", label: "Quarterfinal" }, { key: "sf", label: "Semifinal" }, { key: "final", label: "Final" }];
  const [phase, setPhase] = useState("qf");
  const [num, setNum] = useState("1");
  const [field, setField] = useState("");
  const [r1, setR1] = useState(""); const [r2, setR2] = useState("");
  const [b1, setB1] = useState(""); const [b2, setB2] = useState("");
  const [busy, setBusy] = useState(false);
  const opts = teams.map((t) => t.number);
  const valid = num.trim() && (r1 || r2) && (b1 || b2);
  const submit = async () => {
    if (!valid || busy) return; setBusy(true);
    try {
      await onSave({ phase, num: Number(num), field: field.trim(), red: [r1, r2].filter(Boolean), blue: [b1, b2].filter(Boolean) });
    } catch (e) { alert("Could not save: " + (e.message || e)); setBusy(false); }
  };
  const Sel = ({ v, set, label }) => (
    <select value={v} onChange={(e) => set(e.target.value)} className="w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-sm">
      <option value="">{label}</option>
      {opts.map((n) => <option key={n} value={n}>{n}</option>)}
    </select>
  );
  return (
    <div className="fixed inset-0 z-40 bg-black/40 flex items-end sm:items-center justify-center">
      <div className="bg-slate-50 dark:bg-slate-900 w-full sm:max-w-lg sm:rounded-2xl rounded-t-2xl max-h-[92vh] overflow-y-auto">
        <div className="sticky top-0 bg-slate-50 dark:bg-slate-900 px-4 py-3 flex items-center justify-between border-b border-slate-200 dark:border-slate-700">
          <h2 className="font-bold text-slate-900 dark:text-slate-100">Add elimination match</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X size={22} /></button>
        </div>
        <div className="p-4 space-y-4">
          <div className="flex gap-2">
            <div className="flex-1"><Label>Round</Label>
              <select value={phase} onChange={(e) => setPhase(e.target.value)} className="w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-sm">
                {ELIM.map((p) => <option key={p.key} value={p.key}>{p.label}</option>)}
              </select>
            </div>
            <div className="w-24"><Label>Match #</Label>
              <input value={num} onChange={(e) => setNum(e.target.value.replace(/\D/g, ""))} className="w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 font-mono text-sm" />
            </div>
          </div>
          <div><Label>Field (optional)</Label>
            <input value={field} onChange={(e) => setField(e.target.value)} placeholder="e.g. Field 1" className="w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 text-sm" />
          </div>
          <div><Label>Red alliance</Label>
            <div className="flex gap-2"><Sel v={r1} set={setR1} label="Team 1" /><Sel v={r2} set={setR2} label="Team 2" /></div>
          </div>
          <div><Label>Blue alliance</Label>
            <div className="flex gap-2"><Sel v={b1} set={setB1} label="Team 1" /><Sel v={b2} set={setB2} label="Team 2" /></div>
          </div>
          <p className="text-[11px] text-slate-400">Shows as {fmtMatch({ phase, num }) || `${phase} ${num}`} in the Eliminations tab.</p>
        </div>
        <div className="sticky bottom-0 bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-700 p-4 flex gap-2">
          <button onClick={onClose} className="px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 font-medium text-slate-600 dark:text-slate-300">Cancel</button>
          <button onClick={submit} disabled={!valid || busy} className={`flex-1 py-3 rounded-lg font-semibold text-white ${valid && !busy ? "bg-[#D7212B] hover:bg-[#B42024]" : "bg-slate-300"}`}>{busy ? "Saving…" : "Add match"}</button>
        </div>
      </div>
    </div>
  );
}


/* ============================ AWP HISTORY ============================ */
function parseAwpSide(note, side) {
  const mode = /AWP\s+(Sig|Std)\s+(\d+)\/(\d+)/i.exec(note || "");
  const pinsNeed = mode ? Number(mode[2]) : 0;
  const goalsNeed = mode ? Number(mode[3]) : 0;
  const re = new RegExp(`${side}:\\s*(MET|NOT met)\\s*\\((\\d+)P\\/(\\d+)G([^)]*)\\)`, "i");
  const m = re.exec(note || "");
  if (!m) return null;
  const pins = Number(m[2]);
  const goals = Number(m[3]);
  const extra = String(m[4] || "").toLowerCase();
  return {
    met: m[1].toUpperCase() === "MET",
    pins, goals, pinsNeed, goalsNeed,
    pinsMet: pinsNeed ? pins >= pinsNeed : true,
    goalsMet: goalsNeed ? goals >= goalsNeed : true,
    perimeterMet: !extra.includes("on perimeter"),
    noViolationsMet: !extra.includes("auton violation"),
    mode: mode ? (mode[1].toLowerCase() === "sig" ? "Signature" : "Standard") : "",
  };
}

function AWPAnalytics({ fieldLog = [] }) {
  const checks = fieldLog.filter((e) => e.kind === "awp");
  const sides = checks.flatMap((e) => [
    { side: "Red", data: parseAwpSide(e.note, "Red") },
    { side: "Blue", data: parseAwpSide(e.note, "Blue") },
  ]).filter((x) => x.data);

  const pct = (n, d) => d ? Math.round((n / d) * 100) : 0;
  const totalMet = sides.filter((x) => x.data.met).length;
  const red = sides.filter((x) => x.side === "Red");
  const blue = sides.filter((x) => x.side === "Blue");
  const criteria = [
    ["Pin Halves", "pinsMet"],
    ["Goals", "goalsMet"],
    ["Off perimeter", "perimeterMet"],
    ["No auton violations", "noViolationsMet"],
  ].map(([label, key]) => ({
    label, met: sides.filter((x) => x.data[key]).length,
    failed: sides.filter((x) => !x.data[key]).length,
  }));
  const mostFailed = [...criteria].sort((a, b) => b.failed - a.failed)[0];

  if (!sides.length) return null;
  const Stat = ({ label, value, sub }) => (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-3">
      <div className="text-[11px] uppercase tracking-wide font-semibold text-slate-400">{label}</div>
      <div className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-0.5">{value}</div>
      {sub && <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{sub}</div>}
    </div>
  );
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <Stat label="AWP success" value={`${pct(totalMet, sides.length)}%`} sub={`${totalMet} of ${sides.length} alliance checks`} />
        <Stat label="Red success" value={`${pct(red.filter((x) => x.data.met).length, red.length)}%`} sub={`${red.length} checks`} />
        <Stat label="Blue success" value={`${pct(blue.filter((x) => x.data.met).length, blue.length)}%`} sub={`${blue.length} checks`} />
        <Stat label="Most failed" value={mostFailed?.failed ? mostFailed.label : "None"} sub={mostFailed?.failed ? `${mostFailed.failed} failures` : "All recorded criteria met"} />
      </div>
      <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-3">
        <div className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-2">Criteria success</div>
        <div className="space-y-2">
          {criteria.map((c) => {
            const rate = pct(c.met, sides.length);
            return <div key={c.label}>
              <div className="flex justify-between text-xs mb-1"><span className="font-medium text-slate-700 dark:text-slate-200">{c.label}</span><span className="text-slate-500">{rate}% · {c.met}/{sides.length}</span></div>
              <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden"><div className="h-full bg-emerald-500 rounded-full" style={{ width: `${rate}%` }} /></div>
            </div>;
          })}
        </div>
      </div>
    </div>
  );
}

function FieldComparison({ matches = {}, viols = [], fieldLog = [], fieldNames = DEFAULT_FIELD_NAMES }) {
  const league = useContext(LeagueUiContext);
  const all = Object.values(matches);
  const fields = [...new Set(all.map((m) => m.field).filter(Boolean))].sort();
  if (!fields.length) return null;
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4">
      <div className="flex items-center gap-2 mb-3"><BarChart3 size={18} className="text-[#D7212B]" /><h3 className="font-bold text-slate-900 dark:text-slate-100">Field comparison</h3></div>
      <div className="grid sm:grid-cols-3 gap-2">
        {fields.map((field) => {
          const fm = all.filter((m) => m.field === field);
          const ids = new Set(fm.map((m) => m.id));
          const refs = new Set(fm.map((m) => m.phase === "qual" ? `Q${m.num}` : fmtMatch({ phase: m.phase, num: m.num })));
          const violations = viols.filter((v) => {
            if (league && (v.sessionId || league.legacySessionId) !== league.session.id) return false;
            if (!v.match || v.match.num == null) return false;
            const ref = v.match.phase === "qual" ? `Q${v.match.num}` : fmtMatch(v.match);
            return refs.has(ref);
          }).length;
          const replays = fieldLog.filter((e) => e.kind === "replay" && ((e.matchId && ids.has(e.matchId)) || (e.matchRef && refs.has(e.matchRef)))).length;
          const faults = fieldLog.filter((e) => e.kind === "field_fault" && ((e.matchId && ids.has(e.matchId)) || (e.matchRef && refs.has(e.matchRef)))).length;
          return <div key={field} className="rounded-lg border border-slate-200 dark:border-slate-700 p-3">
            <div className="font-bold text-slate-900 dark:text-slate-100">{fieldDisplayName(field, fieldNames)}</div>
            <div className="grid grid-cols-2 gap-x-3 gap-y-1 mt-2 text-xs">
              <span className="text-slate-500">Matches</span><span className="font-bold text-right">{fm.length}</span>
              <span className="text-slate-500">Violations</span><span className="font-bold text-right">{violations}</span>
              <span className="text-slate-500">Replays</span><span className="font-bold text-right">{replays}</span>
              <span className="text-slate-500">Field faults</span><span className="font-bold text-right">{faults}</span>
            </div>
          </div>;
        })}
      </div>
    </div>
  );
}

function AWPHistory({ fieldLog = [], matches = {}, viols = [], canSeeFieldComparison = false, fieldNames = DEFAULT_FIELD_NAMES }) {
  const entries = fieldLog
    .filter((e) => e.kind === "awp")
    .sort((a, b) => b.createdAt - a.createdAt);

  const parseSide = (note, side) => {
    const mode = /AWP\s+(Sig|Std)\s+(\d+)\/(\d+)/i.exec(note || "");
    const pinsNeed = mode ? Number(mode[2]) : 0;
    const goalsNeed = mode ? Number(mode[3]) : 0;
    const re = new RegExp(`${side}:\\s*(MET|NOT met)\\s*\\((\\d+)P\\/(\\d+)G([^)]*)\\)`, "i");
    const m = re.exec(note || "");
    if (!m) return null;
    const met = m[1].toUpperCase() === "MET";
    const pins = Number(m[2]);
    const goals = Number(m[3]);
    const extra = String(m[4] || "").toLowerCase();
    return {
      met,
      pins,
      goals,
      pinsNeed,
      goalsNeed,
      pinsMet: pinsNeed ? pins >= pinsNeed : true,
      goalsMet: goalsNeed ? goals >= goalsNeed : true,
      perimeterMet: !extra.includes("on perimeter"),
      noViolationsMet: !extra.includes("auton violation"),
      mode: mode ? (mode[1].toLowerCase() === "sig" ? "Signature" : "Standard") : "",
    };
  };

  const Criteria = ({ ok, children }) => (
    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-md border text-[11px] font-semibold ${
      ok
        ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800"
        : "bg-slate-50 text-slate-500 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700"
    }`}>
      {ok ? <Check size={12} /> : <X size={12} />} {children}
    </span>
  );

  const AllianceCard = ({ label, color, data, teams }) => {
    if (!data) return null;
    const isRed = color === "red";
    return (
      <div className={`rounded-xl border p-3 ${isRed ? "border-red-200 bg-red-50/40 dark:border-red-900 dark:bg-red-950/20" : "border-blue-200 bg-blue-50/40 dark:border-blue-900 dark:bg-blue-950/20"}`}>
        <div className="flex items-center gap-2 flex-wrap">
          <span className={`text-xs font-bold uppercase tracking-wide ${isRed ? "text-red-700 dark:text-red-300" : "text-blue-700 dark:text-blue-300"}`}>{label}</span>
          {teams?.length ? <span className="font-mono text-xs text-slate-500 dark:text-slate-400">{teams.join(" + ")}</span> : null}
          <span className={`ml-auto inline-flex items-center px-2 py-0.5 rounded-md border text-xs font-bold ${
            data.met
              ? "bg-emerald-100 text-emerald-700 border-emerald-300 dark:bg-emerald-900/40 dark:text-emerald-200 dark:border-emerald-700"
              : "bg-slate-100 text-slate-600 border-slate-300 dark:bg-slate-700 dark:text-slate-300 dark:border-slate-600"
          }`}>
            {data.met ? "AWP MET" : "AWP NOT MET"}
          </span>
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <Criteria ok={data.pinsMet}>{data.pins} Pin Halves {data.pinsNeed ? `(${data.pinsNeed}+ needed)` : ""}</Criteria>
          <Criteria ok={data.goalsMet}>{data.goals} Goals with 2+ Pin Halves {data.goalsNeed ? `(${data.goalsNeed}+ needed)` : ""}</Criteria>
          <Criteria ok={data.perimeterMet}>Robots off Field Perimeter</Criteria>
          <Criteria ok={data.noViolationsMet}>No auton violations</Criteria>
        </div>
      </div>
    );
  };

  if (!entries.length) {
    return <Empty title="No AWP checks saved" sub="Saved AWP checks from qualification matches will appear here." />;
  }

  return (
    <div className="space-y-3">
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4">
        <div className="flex items-center gap-2">
          <ClipboardCheck size={20} className="text-emerald-600" />
          <div>
            <h2 className="font-bold text-slate-900 dark:text-slate-100">Autonomous Win Points</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">{entries.length} saved AWP {entries.length === 1 ? "check" : "checks"}. Each entry shows the match and which criteria were met.</p>
          </div>
        </div>
      </div>

      <AWPAnalytics fieldLog={fieldLog} />
      {canSeeFieldComparison && <FieldComparison matches={matches} viols={viols} fieldLog={fieldLog} fieldNames={fieldNames} />}
      {entries.map((e) => {
        const red = parseAwpSide(e.note, "Red");
        const blue = parseAwpSide(e.note, "Blue");
        const match = e.matchId ? matches[e.matchId] : null;
        const matchLabel = e.matchRef || (match ? fmtMatch({ phase: match.phase, num: match.num }) : "Match not recorded");
        const mode = red?.mode || blue?.mode || "";
        return (
          <div key={e.id} className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-3">
            <div className="flex items-center gap-2 flex-wrap mb-3">
              <span className="font-mono font-bold text-slate-900 dark:text-slate-100">{matchLabel}</span>
              {mode && <span className="text-[11px] px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-600 text-slate-500 dark:text-slate-300">{mode} criteria</span>}
              <span className="ml-auto text-[11px] text-slate-400">{fmtTime(e.createdAt)}</span>
            </div>
            <div className="grid sm:grid-cols-2 gap-2">
              <AllianceCard label="Red alliance" color="red" data={red} teams={match?.red || []} />
              <AllianceCard label="Blue alliance" color="blue" data={blue} teams={match?.blue || []} />
            </div>
            {e.by && <div className="mt-2 text-[11px] text-slate-400">Saved by {e.by}</div>}
          </div>
        );
      })}
    </div>
  );
}

/* ============================ FIELD LOG (timeouts / faults / replays) ============================ */
const FIELD_KINDS = [{ key: "timeout", label: "Timeout" }, { key: "field_fault", label: "Field fault" }, { key: "replay", label: "Match replay" }, { key: "other", label: "Other" }];
const kindLabel = (k) => k === "awp" ? "AWP" : (FIELD_KINDS.find((x) => x.key === k) || {}).label || "Other";
const kindColor = (k) => k === "field_fault" ? "bg-red-100 text-red-700 border-red-300 dark:bg-red-900/40 dark:text-red-200 dark:border-red-700"
  : k === "replay" ? "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-900/40 dark:text-amber-200 dark:border-amber-700"
  : k === "timeout" ? "bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-900/40 dark:text-blue-200 dark:border-blue-700"
  : k === "awp" ? "bg-emerald-100 text-emerald-700 border-emerald-300 dark:bg-emerald-900/40 dark:text-emerald-200 dark:border-emerald-700"
  : "bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-700 dark:text-slate-200 dark:border-slate-600";

function FieldLogView({ entries, onAdd, onRemove, meName, canDelete, fieldNames = DEFAULT_FIELD_NAMES }) {
  const [kind, setKind] = useState("timeout");
  const [field, setField] = useState("");
  const [matchRef, setMatchRef] = useState("");
  const [note, setNote] = useState("");
  const [replayReason, setReplayReason] = useState("");
  const [busy, setBusy] = useState(false);
  const add = async () => {
    if (busy) return; setBusy(true);
    try {
      const savedNote = kind === "replay" ? (note.trim() ? `${replayReason}: ${note.trim()}` : replayReason) : note.trim();
      await onAdd({ kind, field: field.trim(), matchRef: matchRef.trim(), note: savedNote });
      setField(""); setMatchRef(""); setNote(""); setReplayReason(""); setKind("timeout");
    }
    catch (e) { alert("Could not save: " + (e.message || e)); }
    setBusy(false);
  };
  return (
    <>
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-3 mb-4 space-y-2">
        <div className="flex gap-2">
          <select value={kind} onChange={(e) => { setKind(e.target.value); setReplayReason(""); }} className="flex-1 px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-sm">
            {FIELD_KINDS.map((k) => <option key={k.key} value={k.key}>{k.label}</option>)}
          </select>
          <input value={field} onChange={(e) => setField(e.target.value)} placeholder="Field (opt)" className="w-28 px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 text-sm" />
          <input value={matchRef} onChange={(e) => setMatchRef(e.target.value)} placeholder="Match (opt)" className="w-28 px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 text-sm" />
        </div>
        {kind === "replay" && <select value={replayReason} onChange={(event) => setReplayReason(event.target.value)} className="w-full px-3 py-2.5 rounded-lg border border-amber-300 dark:border-amber-700 bg-white dark:bg-slate-800 text-sm font-semibold"><option value="">Select replay reason</option>{REPLAY_REASONS.map((reason) => <option key={reason} value={reason}>{reason}</option>)}</select>}
        <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} placeholder={kind === "replay" ? (replayReason === "Other" ? "Explain the replay reason" : "Additional replay details optional") : "What happened…"} className="w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 text-sm" />
        <button onClick={add} disabled={busy || (kind === "replay" && (!replayReason || (replayReason === "Other" && !note.trim())))} className="w-full py-2.5 rounded-lg bg-[#D7212B] text-white font-semibold disabled:bg-slate-300">{busy ? "Saving…" : "Log it"}</button>
      </div>
      {entries.length === 0 ? (
        <Empty title="Nothing logged yet" sub="Timeouts, field faults, and replays you log will appear here." />
      ) : (
        <ul className="space-y-2">
          {entries.map((e) => (
            <li key={e.id} className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-3">
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-bold border ${kindColor(e.kind)}`}>{kindLabel(e.kind)}</span>
                {e.field && <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{fieldDisplayName(e.field, fieldNames)}</span>}
                {e.matchRef && <span className="font-mono text-xs font-semibold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">{e.matchRef}</span>}
                <span className="text-[11px] text-slate-400 ml-auto">{fmtTime(e.createdAt)}</span>
                {(e.by === meName || canDelete) && <button onClick={() => { if (confirm("Remove this entry?")) onRemove(e.id); }} className="refos-destructive-icon"><Trash2 size={14} /></button>}
              </div>
              {e.note && <p className="text-sm text-slate-700 dark:text-slate-200 mt-1.5">{e.note}</p>}
              {e.by && <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1"><UserCircle2 size={12} /> {e.by}</p>}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

/* ============================ FEATURES & HELP ============================ */
function QuickStartModal({ step, setStep, onClose }) {
  const pages = [
    { Icon: MapPin, title: "Know where to go", text: "Your current volunteer assignment appears near the top of the workspace. Assignments are directions only and never limit the matches, teams, or tools you can view." },
    { Icon: LifeBuoy, title: "Ask the crew for help", text: "Use Request Help from Settings when you need an Admin, field support, a rules answer, medical assistance, or volunteer coverage. Include your location so someone can respond quickly." },
    { Icon: CloudOff, title: "Keep working offline", text: "Violations and inspection pictures are saved safely on this device when the connection drops. Ref OS uploads queued work automatically after the device reconnects." },
  ];
  const page = pages[Math.max(0, Math.min(step, pages.length - 1))];
  const PageIcon = page.Icon;
  return (
    <div className="fixed inset-0 z-[110] bg-black/55 flex items-end sm:items-center justify-center p-0 sm:p-4" onClick={onClose}>
      <div className="w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl bg-white dark:bg-slate-800 shadow-2xl overflow-hidden" onClick={(event) => event.stopPropagation()}>
        <div className="px-5 pt-5 flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wide text-slate-400">Quick Start · {step + 1} of {pages.length}</span>
          <button onClick={onClose} aria-label="Close Quick Start" className="text-slate-400 p-1"><X size={22}/></button>
        </div>
        <div className="px-6 py-8 text-center">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-red-50 dark:bg-red-950/35 text-[#D7212B] grid place-items-center"><PageIcon size={32}/></div>
          <h2 className="mt-5 text-xl font-bold text-slate-900 dark:text-slate-100">{page.title}</h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{page.text}</p>
          <div className="mt-6 flex justify-center gap-2">{pages.map((_, index) => <span key={index} className={`h-2 rounded-full transition-all ${index === step ? "w-7 bg-[#D7212B]" : "w-2 bg-slate-200 dark:bg-slate-600"}`}/>)}</div>
        </div>
        <div className="px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] flex gap-3">
          {step > 0 && <button onClick={() => setStep(step - 1)} className="px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-600 font-bold text-slate-700 dark:text-slate-200">Back</button>}
          <button onClick={() => step < pages.length - 1 ? setStep(step + 1) : onClose()} className="flex-1 px-4 py-3 rounded-xl bg-[#D7212B] text-white font-bold">{step < pages.length - 1 ? "Next" : "Start using Ref OS"}</button>
        </div>
      </div>
    </div>
  );
}

function FeaturesGuide({ isHighlander = true }) {
  const Section = ({ icon: Ic, title, children }) => (
    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4 mb-3">
      <h3 className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 mb-2">{Ic && <Ic size={17} className="text-[#D7212B]" />}{title}</h3>
      <div className="text-sm text-slate-600 dark:text-slate-300 space-y-2 leading-relaxed">{children}</div>
    </div>
  );
  const Li = ({ children }) => <li className="flex gap-2"><span className="text-[#D7212B] mt-0.5">•</span><span>{children}</span></li>;

  return (
    <>
      <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
        Ref OS is an operations app for VEX robotics events. {isHighlander ? `This v${APP_VERSION} release includes the Override quick reference and links to the official manual.` : "This event has its own roster, matches, roles, rules, and settings. An Admin can import rules and Tournament Manager data."}
      </p>

      <Section icon={KeyRound} title="Login, access codes & roles">
        <p>Ref-OS supports the normal role passwords plus event access codes and QR login. Role access is enforced by Supabase on the server, not only by hiding buttons in the interface.</p>
        <ul className="space-y-1.5">
          <Li><b>Referee / crew</b> — teams, matches, violations, robot photos, rules, watchlist, field operations, judging nominations, and bracket advancement.</Li>
          <Li><b>Inspection</b> — Rules and Robots only. Inspectors can take robot pictures without access to other event tabs.</Li>
          <Li><b>Judge Advisor</b> — Judging plus view access to Alliances and the elimination bracket. Judge Advisors do not get referee violation tools or bracket editing.</Li>
          <Li><b>Emcee / announcer</b> — teams, matches, scores, rules, alliances, bracket information, and judging nominations without exposing referee disciplinary information.</Li>
          <Li><b>Admin</b> — all normal event access plus the Event Command Center, setup, imports, exports, role access code management, diagnostics, data clearing, and alliance selection controls.</Li>
          {isHighlander && <Li><b>Permanent Admin keypad code</b> — the fixed event Admin code can be entered directly on the keypad. Generated volunteer codes use the pattern number, letter A-D, number, number.</Li>}
          <Li><b>QR login</b> — admins can generate a QR login card for a role access code. QR creation and QR decoding are local to Ref-OS; the actual login still verifies access with Supabase.</Li>
        </ul>
        <p>After login, enter your first and last name. Use the checkboxes to optionally add a nickname or phone number. Referee sign-ins must choose Skills Referee, Match Referee, or Both. Skills-only referees start new violations in Skills; other contexts remain available. Ref OS uses your nickname when provided, otherwise your full name. The full name appears in the Event Contact Directory and on official violation and judging exports.</p>
      </Section>

      <Section icon={Download} title="Microsoft Store apps">
        <p>In Admin mode, open <b>Event Command Center → Event Setup &amp; Management → Microsoft Store</b> to find both Windows apps.</p>
        <ul className="space-y-1.5">
          <Li><b>Ref-OS Connect</b> syncs Tournament Manager and hosts the local Venue Server. Keep it running while syncing TM.</Li>
          <Li><b>Ref-OS Judging Portal</b> manages judge groups, individual codes, conflicts, interviews, private notes and live nominations. Judges sign in through the standalone Judging Portal.</Li>
        </ul>
      </Section>

      <Section icon={Contact} title="Volunteer profiles & contact directory">
        <ul className="space-y-1.5">
          <Li><b>Nickname</b> — the short name shown throughout matches, teams, activity, presence, and normal event workflows.</Li>
          <Li><b>First and last name</b> — required for the shared Event Contact Directory and official violation and judging exports.</Li>
          <Li><b>Phone number</b> — optional. When provided, it is added to the volunteer's directory entry.</Li>
          <Li><b>Automatic updates</b> — editing a profile updates the volunteer's full name, nickname, role, and optional phone number in the shared directory.</Li>
          <Li><b>Admin contacts</b> — Admins can add other event contacts with email, location, notes, and a custom display order.</Li>
        </ul>
      </Section>

      <Section icon={Bell} title="Push alerts & help requests">
        <ul className="space-y-1.5">
          <Li><b>Enable push alerts</b> — every role can subscribe from the Access section. Installed iPhone and iPad devices, Android devices, tablets, and computers can receive alerts when Ref OS is not open.</Li>
          <Li><b>Request Help</b> — alert the event crew for an Admin, field issue, rules question, medical assistance, or volunteer replacement.</Li>
          <Li><b>Locations</b> — identify Field 1, Field 2, Field 3, Pit Floor, Competition Floor, Skills, Judging, or another location.</Li>
          <Li><b>Acknowledgment</b> — one Admin can acknowledge a request for the crew so everyone knows it is being handled.</Li>
          <Li><b>Code requests</b> — volunteers can ask an Admin to regenerate their own role code, and the replacement appears without closing the app.</Li>
          <Li><b>Admin alerts</b> — help requests and replacement code requests notify subscribed Admin devices by push notification.</Li>
          <Li><b>Event alert counter</b> — Admin tools shows total sent alerts and requests. Admins can reset the count after testing.</Li>
        </ul>
      </Section>

      <Section icon={ShieldAlert} title="Security & permissions">
        <ul className="space-y-1.5">
          <Li><b>Database enforced permissions</b> — Supabase Row Level Security restricts event data reads and writes by the signed-in role.</Li>
          <Li><b>Server validated credentials</b> — role passwords and access codes are verified by server-side RPCs instead of being compared in the browser.</Li>
          <Li><b>Private robot photos</b> — robot images are stored privately and opened with signed URLs for authorized event members.</Li>
          <Li><b>Disabled access codes</b> — disabling a generated code blocks future logins with that code. It does not automatically kick out volunteers who are already signed in.</Li>
        </ul>
      </Section>

      <Section icon={BarChart3} title="Event Command Center (Admin)">
        <p>The Event Command Center is the main Admin operations screen. Most event management tools that used to live directly in the gear menu are now organized here.</p>
        <ul className="space-y-1.5">
          <Li><b>Event overview</b> — quick counts for matches, violations, replays, field faults, volunteer presence, and event activity.</Li>
          <Li><b>Key Volunteer Status</b> — see volunteers online now and the known volunteer roster with role and online or offline status.</Li>
          <Li><b>Announcements</b> — send up to 500 characters to everyone or selected connected devices, and mark important messages urgent. Open Announcements to read or dismiss messages without leaving your match. Targeting controls delivery, not confidentiality.</Li>
          <Li><b>Shared countdown</b> — create or clear an event countdown that syncs across devices.</Li>
          <Li><b>Field Name Configurator</b> — replace Field 1, Field 2, and Field 3 with the competition field names shown throughout Ref OS without changing the imported schedule.</Li>
          <Li><b>Event Contact Directory</b> — shared names, roles, phone numbers, email, locations, and notes for event contacts. Admins can edit and reorder it.</Li>
          <Li><b>Role access codes</b> — generate, display, print, QR encode, or disable event role codes.</Li>
          <Li><b>Staff submission QR / PDF</b> — in Cloud mode, view or save the existing event-wide staff QR PDF, or explicitly request a new code. The QR covers all divisions and stays valid until an Admin or Developer replaces or disables it. It opens Sportsmanship and Energy nominations and private field notes to judges. Staff enter their name and position without profile setup. Sessions have no automatic time limit; staff can sign out when finished. Admins can disable codes at any time.</Li>
          <Li><b>Pre Event System Test</b> — checks browser storage, service worker readiness, database read/write, realtime sync, Tournament Manager parsing, PDF generation, and other event-critical functions.</Li>
          <Li><b>Two Device Sync Test</b> — verifies that two Ref-OS devices can exchange a live probe and acknowledgement through the event backend.</Li>
          <Li><b>Event Diagnostic Report</b> — displays the app, device, event, storage, network, and sync snapshot and can copy or download the report as JSON.</Li>
          <Li><b>Failed Sync Items</b> — permanent offline write failures are retained so an Admin can retry or discard them instead of silently losing the entry.</Li>
          <Li><b>Reset Volunteer Sign Ins</b> — signs out every event member, clears volunteer profiles and stale assignments, and requires a fresh profile with first and last name on the next login without deleting event records.</Li>
          <Li><b>Rankings tab</b> — Admins can review qualification order and Skills Challenge scores, with a button to import skills standings. The TM Sync Center imports both types of rankings separately.</Li>
          <Li><b>Event setup, TM Sync Center, exports, backup, Activity feed, violation rankings, and Clear event data</b> are also accessed from the Command Center.</Li>
        </ul>
      </Section>

      <Section icon={CloudOff} title="Offline & live sync">
        <p>If Wi-Fi drops, supported entries are queued on the device and automatically retried when connectivity returns. Pending items show their saving state so volunteers do not need to enter them twice.</p>
        <ul className="space-y-1.5">
          <Li><b>Offline queue</b> — temporary failures remain queued locally until they can sync.</Li>
          <Li><b>Cached teams</b> — every successful team roster sync is saved on the device. If the network drops, Ref-OS keeps the last synced roster visible and searchable instead of replacing it with an empty list.</Li>
          <Li><b>Cached matches</b> — every successful match schedule sync is saved on the device. Previously loaded qualification and elimination matches remain available while offline.</Li>
          <Li><b>Permanent failures</b> — rejected writes are moved into Failed Sync Items for Admin review.</Li>
          <Li><b>Realtime updates</b> — shared event data and event settings update across connected devices through Supabase realtime.</Li>
          <Li><b>Cross device Undo</b> — undoing a new violation cancels its pending upload, removes the cloud record, and removes it from every connected device.</Li>
        </ul>
      </Section>

      <Section icon={ListOrdered} title="Matches & logging violations">
        <p>The fastest referee workflow is <b>Matches</b>: open a match, tap the team involved, then complete the violation form.</p>
        <ul className="space-y-1.5">
          <Li>Choose <b>Minor</b>, <b>Major</b>, or <b>Inspection</b>, select the applicable rule, add notes, and attach robot photos when useful.</Li>
          <Li><b>Duplicate protection</b> warns before adding the same team, rule, and match combination twice.</Li>
          <Li><b>Undo</b> appears for eight seconds after a new violation is saved. Ref OS confirms the action before removing it everywhere.</Li>
          <Li><b>Mobile form controls</b> keep Save and Cancel visible while the violation details scroll above them.</Li>
          <Li><b>Field filters</b>, match jumping, replay flags, field faults, timeouts, watchlist information, and match violation history are available from the match workflow.</Li>
          <Li><b>Elimination priority</b> — when elimination matches exist, the Matches view prioritizes them while qualifications remain available.</Li>
          <Li><b>Timeouts</b> are available for elimination matches and are tracked by alliance across the elimination bracket.</Li>
        </ul>
      </Section>

      <Section icon={Clock} title="AWP checks & analytics">
        <ul className="space-y-1.5">
          <Li><b>Qualification AWP check</b> — record what was observed for Red and Blue at the end of autonomous. Ref-OS evaluates the event checklist but does not change the official Tournament Manager score.</Li>
          <Li><b>AWP history</b> — Admins can review saved AWP checks and analytics from Event Command Center.</Li>
          <Li><b>AWP analytics</b> — review overall, Red, and Blue success rates and the success rate for Pins, Goals, Field Perimeter, and autonomous violation criteria.</Li>
        </ul>
      </Section>

      <Section icon={Users} title="Teams, watchlist & robot scanner">
        <ul className="space-y-1.5">
          <Li><b>Teams</b> — search teams, open their full history, add teams, review Tournament Manager rank, and start a new log from the team record.</Li>
          <Li><b>Team scanner</b> — use the camera OCR scanner to recognize a team number and jump to the team record.</Li>
          <Li><b>Watchlist</b> — add shared watch notes to teams. Watched teams are flagged and their notes appear during relevant matches.</Li>
          <Li><b>Required inspection pictures</b> — capture the views selected in Event Setup & Settings. Defaults are Front, Side, Back, and Inspection Tag. Completion appears on each team card; a tag photo follows an inspection pass.</Li>
          <Li><b>Take pictures in order</b> — open a separate camera dialog that starts with the views required for this event and then offers optional views. The red camera button names the next picture.</Li>
          <Li><b>Lexan Diagram</b> — this view counts toward completion when selected as required in Event Setup & Settings.</Li>
          <Li><b>Pictures on violation forms</b> — compact bordered thumbnails show each view name and identify the views required for this event.</Li>
          <Li><b>Offline picture queue</b> — required pictures remain visible as queued and upload automatically after connectivity returns.</Li>
        </ul>
      </Section>

      <Section icon={BookOpen} title="Rules, favorites & recent rules">
        <p>The Rules tab and violation rule picker use the same searchable rule reference.</p>
        <ul className="space-y-1.5">
          <Li><b>Favorites</b> — star frequently used rules so they appear in a Favorites group when no search is active.</Li>
          <Li><b>Recently used</b> — recently selected rules are shown automatically for faster repeat access.</Li>
          <Li><b>Offline rule index</b> — the event rule index is bundled with Ref-OS, so rule codes, descriptions, categories, favorites, recent rules, and referee notes remain available when Supabase or Wi-Fi is unavailable.</Li>
          <Li><b>Referee guidance</b> — rules with supplemental guidance can be opened for violation notes, escalation guidance, and event-specific interpretation.</Li>
          <Li><b>Official VEX game manuals</b> — read and search the current manuals on manuals.vex.com.</Li>
          <Li><b>Quick Reference links</b> — select a rule inside the manual's Quick Reference Guide to jump directly to that rule in the manual.</Li>
        </ul>
        <p>Favorites and recently used rules are stored on the local browser or device.</p>
      </Section>

      <Section icon={Flag} title="Field log">
        <p>The Field Log is the referee-facing running list for operational entries such as timeouts, field faults, replays, and other field notes. Internal Ref-OS sync, announcement, access-code, diagnostic, and settings records are intentionally hidden from this view.</p>
      </Section>

      <Section icon={Trophy} title="Judging">
        <ul className="space-y-1.5">
          <Li><b>Sportsmanship and Energy nominations</b> — record the team, match, observed criteria, specific example, and supporting details.</Li>
          <Li><b>Judge Advisor workflow</b> — Judge Advisors can manage judging information without receiving referee disciplinary views.</Li>
          <Li><b>Official form export</b> — Ref-OS can generate a combined PDF using the supplied official nomination forms.</Li>
          <Li><b>Alliance visibility</b> — Judge Advisors can view the Alliances section and bracket but cannot edit alliance selection or advance the bracket.</Li>
        </ul>
      </Section>

      <Section icon={Trophy} title="Alliance import & elimination bracket">
        <ul className="space-y-1.5">
          <Li><b>Import alliances</b> — finalize alliance selection in Tournament Manager, export Match List and Results as CSV, then use Import Alliances on the Alliances page. An Admin reviews the preview before applying it.</Li>
          <Li><b>Supported file</b> — a complete Round of 16 with Round 6, Instances 1–8 is required. The import replaces the existing Round of 16 and all 16 alliance assignments.</Li>
          <Li><b>Bracket permissions</b> — Referees and Admins can select winners in permitted bracket controls. Judge Advisor and Emcee access is view only.</Li>
          <Li><b>Tournament Manager source of truth</b> — after a Round of 16 bracket is imported, Ref-OS preserves the imported alliances instead of overwriting them from rankings.</Li>
        </ul>
      </Section>

      <Section icon={BarChart3} title="Tournament Manager Sync Center">
        <ul className="space-y-1.5">
          <Li><b>Teams</b> — import or update the event roster from Tournament Manager CSV.</Li>
          <Li><b>Matches</b> — import the qualification and elimination schedule and update existing matches in place.</Li>
          <Li><b>Rankings</b> — import qualification rankings using TeamNum and store the rank on each team.</Li>
          <Li><b>Alliances</b> — import the official elimination bracket. Round 6 is treated as Round of 16 and its Instance value determines the R16 matchup.</Li>
          <Li><b>Change preview</b> — before a Tournament Manager import writes anything, Ref-OS compares the file with the current event and shows what will be added, changed, or left untouched. If no differences are found, the import is blocked as unnecessary.</Li>
          <Li><b>Scores</b> — when elimination scores are present, Ref-OS prioritizes elimination score updates and leaves qualification score importing alone. Qualification records update when qualification results are imported without elimination results.</Li>
        </ul>
      </Section>

      <Section icon={BarChart3} title="Exports, analytics & backup">
        <ul className="space-y-1.5">
          <Li><b>Event Report PDF</b> — includes event overview, AWP analytics, field comparison, violation summary, alliance selections, and judging totals.</Li>
          <Li><b>Violation export</b> — violation data can be exported and the official Match Anomaly Log PDF can be filled from Ref OS data using the submitter's full name.</Li>
          <Li><b>Judging export</b> — create the combined official Energy and Sportsmanship nomination PDF using the submitter's full name.</Li>
          <Li><b>Field comparison</b> — Admin view comparing matches, violations, replays, and field faults by field.</Li>
          <Li><b>Backup all JSON</b> — download a snapshot of the event data for event-day insurance.</Li>
          <Li><b>Clear event data</b> — Admins can selectively clear supported event data, including judging, alliances, watchlist, and team robot pictures. Clearing robot pictures keeps the roster and violation attachments and cancels picture uploads queued on the Admin's device.</Li>
        </ul>
      </Section>

      <Section icon={Info} title="Install & device settings">
        <ul className="space-y-1.5">
          <Li><b>Install Ref-OS</b> — add the deployed HTTPS site to the device home screen for an app-like PWA experience.</Li>
          <Li><b>Dark / Light mode</b> and <b>Text size</b> are saved per device.</Li>
          <Li><b>Release identification</b> — login, settings, diagnostics, and this guide display v{APP_VERSION} Official Release.</Li>
          <Li><b>Mobile navigation</b> — phones use the compact Go to section menu instead of forcing the full desktop navigation across the screen.</Li>
          <Li><b>Device readiness</b> — event staff can approve modern devices by running the Pre Event System Test before use.</Li>
        </ul>
      </Section>

      <Section icon={Pencil} title="Editing & correcting records">
        <p>Synced violations can be reopened, edited, and deleted according to the signed in role. Editing keeps the existing record and reopens the form with its current information so corrections can be made without creating a second violation. Newly saved violations also include a confirmed Undo action that removes the entry across connected devices.</p>
      </Section>

      <p className="text-center text-xs text-slate-400 mt-4 mb-2">
        Made by Maharshi Patel · <a href="https://www.instagram.com/mpatel_ref/" target="_blank" rel="noopener noreferrer" className="underline">@mpatel_ref</a> · v{APP_VERSION}
      </p>
    </>
  );
}

/* ============================ RULEBOOK (reference) ============================ */
// Referee notes per rule (shown in a popup when a rule is tapped in the Rules tab).
// Keyed by rule code. Fill these in as needed; rules without an entry show a default message.
const RULE_NOTES = {
  "SC8": "Autonomous Win Point (v2.1): standard events require 6+ Scored Pin Halves and 2+ Goals with at least 2 Scored Pin Halves each. Worlds-qualifying events require 7+ Pin Halves and 3+ qualifying Goals. Neither Robot may touch the Field Perimeter, and any autonomous Violation voids the AWP. Opposing-side Quadrants do not count.",
  "SG1": "Match won't start until every condition is met. If a robot can't get legal in time, it's removed from the field (R2d and GG2 then apply) \u2014 no DQ, but log a Minor and it can't play that match.",
  "SG2": "Incidental / insignificant in-match issues are Minor; escalate to Major only in extreme cases.\nTypical Minors: loose wires; broken zip ties or rubber bands; bent or broken parts not used for strategic gain.",
  "SG4": "Match-affecting impact is hard to judge, so most are Minor. Blatantly intentional or clearly match-affecting cases (especially in elims) can be escalated to Major at head-ref discretion.",
  "SG7": "Any violation (Major or Minor) awards the Autonomous Bonus to the opponents (see SG8b for the exception).\nIntentional / strategic / egregious cases \u2014 e.g., deliberately contacting an opposing robot while on foam on the opponents' side, or SG7e interactions \u2014 are Major and should be a DQ.\nDeliberate defensive auton (SG7a) may also be recorded as G1.",
  "SG8": "The Midfield and auton-line objects are shared, so robot-to-robot contact (incidental and intentional) is expected and should almost never be a violation \u2014 teams own their robots' actions and shouldn't claim GG14 on their own tippy robot.\nBut the Midfield isn't a free-for-all: head refs may still act on teams exploiting the rule, and reckless / unsafe play aimed at destruction, damage, tipping, entanglement, trapping, or forcing a penalty is still prohibited.",
  "SG9": "Incidental, unintentional or inconsequential contact is typically Minor. Intentional, strategic or egregious interactions are Major, as is any addition or removal of Placed Scoring Objects on an opposing Alliance Goal. Repeated Minors can escalate after warnings. See v2.1 and its linked Q&A 3249 for removal from your own Alliance Goals.",
  "SG10": "For each independent removal interaction from a neutral Goal, use 10 points per Pin for 1–3 Pins, or 50 points total for 4+ Pins. Separate Violations can stack and cumulatively become Match Affecting. Evaluate both Alliances simultaneously by hypothetically subtracting the attributed points; do not alter the recorded score. Referees use their best educated Pin count. Intentional, strategic or egregious Violations are Major; repeated Minors can escalate. See the v2.1 Significant Q&As on this rule.",
  "SG11": "During Driver Control, Drive Team Members may introduce Match Loads through their Alliance-colored Loaders and raise/lower those Loaders. Introduce objects through the top or back; momentary contact with both a Robot and a person is allowed before release. After release, people may not touch the object again. Only Robots may remove loads, through the bottom opening. Keep bodies above the Loader plastic’s bottom edge; unsafe handling may invoke S1 or G1. VEX U uses VUG4.",
  "SG12": "Most are Minor; repeated Minors can escalate to Major, especially after warnings.\nv2.0: the Endgame restriction is now no Placing Scoring Objects on the Midfield Goal (the old vertical-expansion height cap in the Midfield was removed).\nA Midfield-Goal placement that changes the outcome in the offender's favor is Match Affecting.",
  "SG13": "Egregious cases are Major; repeated Minors can escalate to Major, especially after warnings.\n(Protects Load Zones from opponent interference during driver control; doesn't apply during auton. v2.0 also bars adding objects to, or removing them from, an opposing alliance's Loaders.)",
  "G1": "Any G1 can be treated as a Major, handled case-by-case. Teams at risk usually get a 'final warning,' though the head ref isn't required to give one.",
  "G2": "Reviewed case-by-case. By definition it becomes match-affecting the moment an adult-built or adult-programmed robot scores in a match.",
  "G3": "Common sense applies. Obvious typos aren't taken literally; understand the realities of the V5 system; if you have to ask whether something violates S1 / G1 / T1, it's probably outside the spirit. Teams get benefit of the doubt for accidental / edge cases, but not repeated or strategic infractions. If no rule makes a part legal, it isn't.",
  "G4": "Report suspected violations to the Judge Advisor, Head Referee, or Event Partner to investigate with VEX. The team may be removed from further matches, have skills scores removed, and/or be removed from judged-award consideration. Handled case-by-case with VEX (per G1 / G2).",
  "G5": "A team that circumvents a robot rule for competitive advantage should get an immediate DQ for the current match.",
  "GG1": "Major violations don't have to be match-affecting, and may also invoke G1, G2, or G4.",
  "GG8": "Major should be rare (robots shouldn't be designed to detach parts). Minors are usually from gameplay damage, like a wheel falling off.",
  "GG11": "Intent is that robots obey the tournament software. Temporarily unplugging the cable for mid-match troubleshooting with an Event Partner or technical staff present is not a violation.",
  "GG13": "Minor SG-rule violations in auton generally only affect the auton outcome and shouldn't count toward repeat tracking. If the head ref judges an SG/GG auton violation to be intentional / strategic, record it as Minor or Major and count it toward repeats.",
  "GG14": "A Major here doesn't have to be match-affecting \u2014 intentional / egregious tipping, entanglement, or damage may be Major at head-ref discretion. Repeated violations within a match or tournament could become a G1 and/or S1.",
  "GG16": "Usually the head ref just doesn't enforce the penalty on the forced opponent, and it's a Minor for the team that forced it. But if the forced situation ends up match-affecting in favor of the team that forced it, it's a Major for that team.",
  "GG17": "No holding an opponent longer than a 3-count in driver control. Head refs count out loud; the count pauses/ends when the robots separate (~2 ft / one tile), when the held robot gets trapped or pinned by a different robot, or when an escape route opens. After a count ends you can't immediately re-hold the same robot \u2014 that resumes at a 5-count.\nWhen judging if a hold was match-affecting, weigh the full context: the first 3 seconds are legal, so only the extra time counts; how much extra time; how far/long they separated before returning; and what both robots were doing overall. Holding is inherently defensive, so GG15 may also apply on judgment calls.",
};

// the Highlander-specific referee notes only. qaUrl comes from officialResources.js.
export function RuleBook({ rules, hasBundledManual = false, showGameManual = true, qaUrl = "", online = true, accent = "" }) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);
  const noRules = !rules.length;
  const q = query.trim().toUpperCase();
  const filtered = q ? rules.filter((r) => r.code.toUpperCase().includes(q) || (r.desc || "").toUpperCase().includes(q)) : rules;
  const groups = [];
  const idx = {};
  for (const r of filtered) {
    if (!(r.category in idx)) { idx[r.category] = groups.length; groups.push({ cat: r.category, items: [] }); }
    groups[idx[r.category]].items.push(r);
  }
  return (
    <>
      {showGameManual&&<div className="mb-3"><OfficialManualsLink/></div>}
      {qaUrl && <div className="mb-4">
        {qaUrl && (online ? (
          <a href={qaUrl} target="_blank" rel="noopener noreferrer" className="block w-full rounded-xl border border-slate-200 bg-white p-4 text-left shadow-sm transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-white" style={{ backgroundColor: accent || "#2563EB" }}><MessageCircleQuestion size={21} /></span>
              <span className="min-w-0 flex-1">
                <span className="block font-bold text-slate-900 dark:text-slate-100">Official Q&amp;A</span>
                <span className="block text-xs text-slate-500 dark:text-slate-400">Opens the official VEX Q&amp;A in a new tab</span>
              </span>
              <ExternalLink size={18} className="shrink-0 text-slate-400" />
            </div>
          </a>
        ) : (
          <div role="note" aria-disabled="true" className="w-full rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-left dark:border-slate-600 dark:bg-slate-800/60">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-slate-300 text-white dark:bg-slate-600"><MessageCircleQuestion size={21} /></span>
              <span className="min-w-0 flex-1">
                <span className="block font-bold text-slate-500 dark:text-slate-300">Official Q&amp;A</span>
                <span className="block text-xs text-slate-500 dark:text-slate-400">Official Q&amp;A requires an internet connection.</span>
              </span>
            </div>
          </div>
        ))}
      </div>}
      {noRules && <Empty title="No rulebook loaded" sub="Ask an Admin to import this event’s rule CSV." />}
      {!noRules && <>
      <div className="relative mb-4">
        <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search rules — code or wording"
          className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-slate-300" />
      </div>
      {groups.length === 0 ? (
        <Empty title="No rules match" sub="Try a different word or code." />
      ) : (
        <div className="space-y-4">
          {groups.map((g) => (
            <div key={g.cat}>
              <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-2 px-1">{g.cat}</h2>
              <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 divide-y divide-slate-100 dark:divide-slate-700">
                {g.items.map((r) => {
                  const note = hasBundledManual ? RULE_NOTES[r.code] : null;
                  return (
                    <div key={r.code} className="flex items-stretch hover:bg-slate-50 dark:hover:bg-slate-700">
                    <div className="min-w-0 flex-1 px-4 py-2.5 flex gap-3 items-baseline">
                      <span className="font-mono font-bold text-slate-900 dark:text-slate-100 w-16 shrink-0">{fmtRule(r.code)}</span>
                      <span className="text-sm text-slate-600 dark:text-slate-300 flex-1">{r.desc}</span>
                    </div>
                    {note && <button onClick={() => setSelected(r)} className="shrink-0 border-l border-slate-100 px-3 text-[10px] font-bold text-slate-500 hover:text-[#D7212B] dark:border-slate-700 dark:text-slate-400" aria-label={`Open notes for ${r.code}`}>Notes</button>}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
      </>}
      {selected && createPortal(
        <div className="fixed inset-0 z-[155] bg-black/40 flex items-start sm:items-center justify-center p-0 sm:p-4" onClick={() => setSelected(null)}>
          <div className="bg-white dark:bg-slate-800 w-full h-full sm:h-auto sm:max-w-lg sm:rounded-2xl sm:max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 bg-white dark:bg-slate-800 px-4 py-3 flex items-center gap-2 border-b border-slate-200 dark:border-slate-700">
              <button onClick={() => setSelected(null)} className="refos-back-button shrink-0" aria-label="Back to Rules"><ChevronLeft size={19} /> Back</button>
              <span className="font-mono font-bold text-slate-900 dark:text-slate-100">{fmtRule(selected.code)}</span>
              <span className="text-sm text-slate-500 dark:text-slate-400 truncate">{selected.desc}</span>
            </div>
            <div className="p-4">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-2">Violation notes</h3>
              {RULE_NOTES[selected.code] ? (
                <div className="text-sm text-slate-700 dark:text-slate-200 space-y-2 leading-relaxed whitespace-pre-line">{RULE_NOTES[selected.code]}</div>
              ) : (
                <p className="text-sm text-slate-400 italic">No notes for this rule yet.</p>
              )}
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}

/* ---------- shared bits ---------- */
const Label = ({ children }) => <label className="block text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1.5">{children}</label>;
const Empty = ({ title, sub }) => (
  <div className="text-center py-14 px-6"><p className="font-semibold text-slate-700 dark:text-slate-200">{title}</p><p className="text-sm text-slate-400 mt-1">{sub}</p></div>
);














