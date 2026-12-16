export function getLocalWeekKey(dateInput = new Date()) {
  const d = new Date(dateInput);
  const day = d.getDay(); // 0=Sun, 1=Mon
  const daysSinceMonday = (day + 6) % 7;
  const monday = new Date(d.getFullYear(), d.getMonth(), d.getDate() - daysSinceMonday);
  return formatYMD(monday);
}

export function formatYMD(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseYMD(ymd) {
  const [y, m, d] = ymd.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function formatWeekRange(weekKey, weekEndKey) {
  const start = parseYMD(weekKey);
  const end = parseYMD(weekEndKey);

  const sameMonth = start.getMonth() === end.getMonth() && start.getFullYear() === end.getFullYear();
  const sameYear = start.getFullYear() === end.getFullYear();

  const startStr = start.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
  });
  const endStr = end.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    ...(sameYear ? {} : { year: 'numeric' }),
  });

  if (sameMonth) {
    const monthName = end.toLocaleDateString(undefined, { month: 'short' });
    return `${start.getDate()} – ${end.getDate()} ${monthName} ${end.getFullYear()}`;
  }
  return `${startStr} – ${endStr}, ${end.getFullYear()}`;
}

export function getRelativeWeekLabel(weekKey, now = new Date()) {
  const currentWeekKey = getLocalWeekKey(now);
  if (weekKey === currentWeekKey) return 'This Week';

  const currentMonday = parseYMD(currentWeekKey);
  const targetMonday = parseYMD(weekKey);
  const diffDays = Math.round((targetMonday - currentMonday) / (1000 * 60 * 60 * 24));

  if (diffDays === 7) return 'Next Week';
  if (diffDays === -7) return 'Last Week';
  if (diffDays > 7) return `In ${Math.round(diffDays / 7)} Weeks`;
  if (diffDays < -7) return `${Math.round(Math.abs(diffDays) / 7)} Weeks Ago`;
  return 'Week';
}

export function formatTaskDateTime(dueDateStr) {
  const d = new Date(dueDateStr);
  const datePart = d.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
  const timePart = d.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  });
  return `${datePart} · ${timePart}`;
}

export function toDateInputValue(dateInput) {
  const d = new Date(dateInput);
  return formatYMD(d);
}

export function toTimeInputValue(dateInput) {
  const d = new Date(dateInput);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function combineDateAndTime(dateStr, timeStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const [hh, mm] = (timeStr || '09:00').split(':').map(Number);
  return new Date(y, m - 1, d, hh, mm, 0, 0).toISOString();
}
