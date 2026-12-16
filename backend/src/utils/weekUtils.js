/**
 * Computes Monday-to-Sunday week boundaries for a given date and timezone offset.
 * @param {Date|string|number} dateInput
 * @param {number} tzOffsetMinutes - Same sign convention as Date.prototype.getTimezoneOffset() (e.g. -330 for +05:30)
 */
export function getWeekBounds(dateInput, tzOffsetMinutes = 0) {
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) {
    throw new Error('Invalid date provided to getWeekBounds');
  }

  const offsetMs = tzOffsetMinutes * 60_000;
  // Shift timestamp so UTC methods reflect the user's local wall-clock time
  const shifted = new Date(date.getTime() - offsetMs);

  const utcDay = shifted.getUTCDay(); // 0=Sun, 1=Mon, ..., 6=Sat
  const daysSinceMonday = (utcDay + 6) % 7;

  const mondayShiftedMs = Date.UTC(
    shifted.getUTCFullYear(),
    shifted.getUTCMonth(),
    shifted.getUTCDate() - daysSinceMonday,
    0,
    0,
    0,
    0
  );

  const sundayShiftedMs = Date.UTC(
    shifted.getUTCFullYear(),
    shifted.getUTCMonth(),
    shifted.getUTCDate() - daysSinceMonday + 6,
    23,
    59,
    59,
    999
  );

  const mondayShiftedDate = new Date(mondayShiftedMs);
  const sundayShiftedDate = new Date(sundayShiftedMs);

  const weekKey = formatUTCDateKey(mondayShiftedDate);
  const weekEndKey = formatUTCDateKey(sundayShiftedDate);

  return {
    weekKey,
    weekEndKey,
    weekStart: new Date(mondayShiftedMs + offsetMs),
    weekEnd: new Date(sundayShiftedMs + offsetMs),
  };
}

function formatUTCDateKey(date) {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function groupTasksByWeek(tasks, tzOffsetMinutes = 0) {
  const weekMap = new Map();

  for (const task of tasks) {
    const bounds = getWeekBounds(task.dueDate, tzOffsetMinutes);
    if (!weekMap.has(bounds.weekKey)) {
      weekMap.set(bounds.weekKey, {
        weekKey: bounds.weekKey,
        weekEndKey: bounds.weekEndKey,
        weekStart: bounds.weekStart.toISOString(),
        weekEnd: bounds.weekEnd.toISOString(),
        openCount: 0,
        completedCount: 0,
        totalCount: 0,
        tasks: [],
      });
    }

    const group = weekMap.get(bounds.weekKey);
    group.tasks.push(task);
    group.totalCount += 1;
    if (task.status === 'completed') {
      group.completedCount += 1;
    } else {
      group.openCount += 1;
    }
  }

  return Array.from(weekMap.values()).sort((a, b) =>
    a.weekKey.localeCompare(b.weekKey)
  );
}
