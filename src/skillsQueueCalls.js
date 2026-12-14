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
