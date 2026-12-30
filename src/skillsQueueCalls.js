// Calls reuse the queue's atomic Team sent action; no team number is required.
export const skillsCallLabel = name => /^\d+$/.test(String(name).trim()) ? `Skills Field ${String(name).trim()}` : String(name || 'Skills field');
export function skillsQueueCalls(board) {
  const rows = board.recentCalls || (board.activity || []).filter(row => row.action === 'sent');
  return [...rows].sort((a,b) => Date.parse(b.created_at)-Date.parse(a.created_at) || Number(b.id)-Number(a.id)).slice(0,5);
}
export function activeSkillsCall(call, now) {
  const age = now-Date.parse(call?.created_at);
  return Number.isFinite(age) && age >= -5000 && age < 30000;
}

// Use server-aligned time and the saved interval, rather than starting a new
// countdown whenever a device refreshes or opens the skills line.
export function nextSkillsCallSeconds(call, intervalSeconds, now) {
  const last = Date.parse(call?.created_at);
  if (!Number.isFinite(last) || !Number.isFinite(now)) return 0;
  return Math.max(0, Math.ceil((last + intervalSeconds * 1000 - now) / 1000));
}

export function skillsCallCountdown(nextCallAt, now) {
  const due = Date.parse(nextCallAt);
  if (!Number.isFinite(due) || !Number.isFinite(now)) return null;
  return Math.max(0, Math.ceil((due - now) / 1000));
}
export function formatSkillsCallCountdown(seconds) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}
