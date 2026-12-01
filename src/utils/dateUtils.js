export const getLocalDateKey = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const parseLocalDateKey = (dateKey) => {
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Date(year, month - 1, day, 12);
};

export const getMondayOfWeek = (date = new Date()) => {
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  return monday;
};

export const getWeekDateKeys = (date = new Date()) => {
  const monday = getMondayOfWeek(date);
  return new Set(Array.from({ length: 7 }, (_, index) => {
    const weekDay = new Date(monday);
    weekDay.setDate(monday.getDate() + index);
    return getLocalDateKey(weekDay);
  }));
};

export const getWeeklyStreak = (completedDates, weeklyTarget, today = new Date()) => {
  const target = Math.max(1, Number(weeklyTarget) || 1);
  const completedWeeks = new Map();
  const uniqueDates = new Set(completedDates || []);

  uniqueDates.forEach(dateKey => {
    const weekKey = getLocalDateKey(getMondayOfWeek(parseLocalDateKey(dateKey)));
    completedWeeks.set(weekKey, (completedWeeks.get(weekKey) || 0) + 1);
  });

  const currentWeek = getMondayOfWeek(today);
  let cursor = new Date(currentWeek);
  const currentWeekKey = getLocalDateKey(currentWeek);
  if ((completedWeeks.get(currentWeekKey) || 0) < target) {
    cursor.setDate(cursor.getDate() - 7);
  }

  let streak = 0;
  for (let week = 0; week < 520; week += 1) {
    if ((completedWeeks.get(getLocalDateKey(cursor)) || 0) < target) break;
    streak += 1;
    cursor.setDate(cursor.getDate() - 7);
  }
  return streak;
};

export const formatDateKey = (dateKey) =>
  parseLocalDateKey(dateKey).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
