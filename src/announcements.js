// Keep the shared field-log format compatible with Cloud and venue sync.
export function readAnnouncement(entry) {
  try {
    const value = JSON.parse(entry.note);
    if (value?.type === 'refos-announcement' && value.version === 1 && typeof value.message === 'string') return { ...entry, message: value.message, urgent: value.urgent === true, recipients: Array.isArray(value.recipients) ? value.recipients.filter(r => r && typeof r.id === 'string') : [] };
  } catch {}
  return { ...entry, message: entry.note || '', urgent: false, recipients: [] };
}
export function announcementForDevice(entry, deviceId) {
  const value = readAnnouncement(entry);
  return !value.recipients.length || value.recipients.some(recipient => recipient.id === deviceId);
}
export function announcementPayload({ message, urgent = false, recipients = [] }) {
  const text = String(message || '').trim();
  if (!text || text.length > 500) throw new Error('Enter an announcement of 1 to 500 characters.');
  return JSON.stringify({ type: 'refos-announcement', version: 1, message: text, urgent: Boolean(urgent), recipients: recipients.map(({ id, name }) => ({ id, name })) });
}
