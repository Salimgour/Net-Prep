export function formatDateISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getTodayISO(): string {
  return formatDateISO(new Date());
}

export function parseISODateParts(iso: string): { year: number; month: number; day: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  return { year, month, day };
}

export function isoToUtcMs(iso: string): number {
  const parts = parseISODateParts(iso);
  if (!parts) return NaN;
  return Date.UTC(parts.year, parts.month - 1, parts.day);
}

export function diffDaysISO(fromISO: string, toISO: string): number {
  const a = isoToUtcMs(fromISO);
  const b = isoToUtcMs(toISO);
  if (Number.isNaN(a) || Number.isNaN(b)) return 0;
  return Math.round((b - a) / 86400000);
}

export function addDaysISO(iso: string, deltaDays: number): string {
  const ms = isoToUtcMs(iso);
  if (Number.isNaN(ms)) return iso;
  const d = new Date(ms + deltaDays * 86400000);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

const MONTH_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const WEEKDAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function formatReadableDate(iso: string, includeWeekday = false): string {
  const parts = parseISODateParts(iso);
  if (!parts) return iso;
  const utcDate = new Date(Date.UTC(parts.year, parts.month - 1, parts.day));
  const monthName = MONTH_SHORT[parts.month - 1];
  if (!includeWeekday) {
    return `${monthName} ${parts.day}, ${parts.year}`;
  }
  const weekday = WEEKDAY_SHORT[utcDate.getUTCDay()];
  return `${weekday}, ${monthName} ${parts.day}, ${parts.year}`;
}

export function formatShortDate(iso: string): string {
  const parts = parseISODateParts(iso);
  if (!parts) return iso;
  return `${MONTH_SHORT[parts.month - 1]} ${parts.day}`;
}

export function formatMonthLabel(monthKey: string): string {
  const match = /^(\d{4})-(\d{2})$/.exec(monthKey);
  if (!match) return monthKey;
  const year = match[1];
  const monthIdx = Number(match[2]) - 1;
  if (monthIdx < 0 || monthIdx > 11) return monthKey;
  return `${MONTH_SHORT[monthIdx]} ${year}`;
}

/**
 * Returns Monday-Sunday ISO dates for the week containing `anchorISO`.
 */
export function getWeekDatesISO(anchorISO: string): string[] {
  const ms = isoToUtcMs(anchorISO);
  if (Number.isNaN(ms)) return [];
  const d = new Date(ms);
  const utcDay = d.getUTCDay(); // 0=Sun..6=Sat
  const offsetFromMon = utcDay === 0 ? -6 : 1 - utcDay;
  const mondayISO = addDaysISO(anchorISO, offsetFromMon);
  return Array.from({ length: 7 }, (_, i) => addDaysISO(mondayISO, i));
}

export function getLastNDaysISO(anchorISO: string, count: number): string[] {
  return Array.from({ length: count }, (_, idx) =>
    addDaysISO(anchorISO, idx - (count - 1))
  );
}

export function getMonthGrid(year: number, month1To12: number): {
  leadingBlanks: number;
  days: string[];
} {
  const firstDay = new Date(Date.UTC(year, month1To12 - 1, 1));
  const leadingBlanks = firstDay.getUTCDay(); // Sun=0..Sat=6
  const daysInMonth = new Date(Date.UTC(year, month1To12, 0)).getUTCDate();
  const days = Array.from({ length: daysInMonth }, (_, idx) => {
    const m = String(month1To12).padStart(2, "0");
    const d = String(idx + 1).padStart(2, "0");
    return `${year}-${m}-${d}`;
  });
  return { leadingBlanks, days };
}

import type { WeekdayCode } from "@/types/tracker";

export function getWeekdayCode(iso: string): WeekdayCode | null {
  const parts = parseISODateParts(iso);
  if (!parts) return null;
  const utcDate = new Date(Date.UTC(parts.year, parts.month - 1, parts.day));
  return WEEKDAY_SHORT[utcDate.getUTCDay()] as WeekdayCode;
}

export function formatMinutesToHours(minutes: number): string {
  const safe = Math.max(0, Math.round(minutes));
  const hrs = Math.floor(safe / 60);
  const mins = safe % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}
