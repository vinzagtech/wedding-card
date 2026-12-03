// Date helpers. All wedding times are Indian local time (IST, UTC+05:30).
import { LOCALES } from '../i18n/strings.js';

/** "2027-02-14" -> a Date at midnight UTC of that calendar day (no timezone drift when formatting). */
function utcDay(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

/** Absolute instant for an IST date + time. */
export function istInstant(date, time = '00:00') {
  return new Date(`${date}T${time}:00+05:30`);
}

const fmt = (lang, opts) => new Intl.DateTimeFormat(`${LOCALES[lang] || 'en-IN'}-u-nu-latn`, opts);

/** "Sunday, 14 February 2027" in the chosen language. */
export function longDate(iso, lang = 'en') {
  if (!iso) return '';
  return fmt(lang, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(utcDay(iso));
}

/** "14 February 2027" */
export function mediumDate(iso, lang = 'en') {
  if (!iso) return '';
  return fmt(lang, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(utcDay(iso));
}

/** "Sunday" */
export function weekday(iso, lang = 'en') {
  if (!iso) return '';
  return fmt(lang, { weekday: 'long', timeZone: 'UTC' }).format(utcDay(iso));
}

/** "10:30 AM" */
export function time12(t, lang = 'en') {
  if (!t) return '';
  return fmt(lang, { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' })
    .format(istInstant('2027-01-01', t));
}

/** "14 · 02 · 2027" */
export function dotDate(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-');
  return `${d} · ${m} · ${y}`;
}

const pad = (n) => String(n).padStart(2, '0');
function calStamp(date, time, addMinutes = 0) {
  const d = new Date(istInstant(date, time).getTime() + addMinutes * 60000 + 5.5 * 3600000);
  return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00`;
}

export function googleCalendarUrl({ title, date, time, minutes = 120, location, details }) {
  const q = new URLSearchParams({
    action: 'TEMPLATE', text: title,
    dates: `${calStamp(date, time)}/${calStamp(date, time, minutes)}`,
    ctz: 'Asia/Kolkata', location: location || '', details: details || ''
  });
  return `https://calendar.google.com/calendar/render?${q}`;
}

export function icsDataUrl({ title, date, time, minutes = 120, location, details }) {
  const esc = (s) => String(s || '').replace(/[,;\\]/g, (c) => '\\' + c).replace(/\n/g, '\\n');
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Wedding//Invite//EN', 'BEGIN:VEVENT',
    `UID:${date}-${time}-${Math.random().toString(36).slice(2)}@wedding`,
    `DTSTART;TZID=Asia/Kolkata:${calStamp(date, time)}`,
    `DTEND;TZID=Asia/Kolkata:${calStamp(date, time, minutes)}`,
    `SUMMARY:${esc(title)}`, `LOCATION:${esc(location)}`, `DESCRIPTION:${esc(details)}`,
    'END:VEVENT', 'END:VCALENDAR'
  ].join('\r\n');
  return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics);
}

export const appleDevice = typeof navigator !== 'undefined' &&
  (/iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));
