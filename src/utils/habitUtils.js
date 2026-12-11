import { getLocalDateKey, getMondayOfWeek, getWeekDateKeys, parseLocalDateKey } from './dateUtils';

const clamp = (value, min, max) => Math.min(max, Math.max(min, Number(value) || min));

export const getHabitSchedule = (habit) => {
  const schedule = habit.schedule;
  if (schedule?.type) return schedule;
  return { type: 'weeklyTarget', target: clamp(habit.weeklyTarget, 1, 7) };
};

const getDayDifference = (from, to) => {
  const fromDate = parseLocalDateKey(from);
  const toDate = parseLocalDateKey(to);
  return Math.round((Date.UTC(toDate.getFullYear(), toDate.getMonth(), toDate.getDate()) -
    Date.UTC(fromDate.getFullYear(), fromDate.getMonth(), fromDate.getDate())) / 86400000);
};

const shiftWeekdays = (days, offset) =>
  [...new Set(days.map(Number)
    .filter(day => day >= 0 && day <= 6)
    .map(day => ((day + offset) % 7 + 7) % 7))]
    .sort((left, right) => left - right);

const getWeekdayOffset = (days, date) => {
  const selectedDays = [...new Set(days.map(Number).filter(day => day >= 0 && day <= 6))];
  if (!selectedDays.length || selectedDays.includes(date.getDay())) return 0;

  const dateKey = getLocalDateKey(date);
  const candidates = selectedDays.flatMap(day => [-7, 0, 7].map(weekOffset => {
    const candidate = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12);
    candidate.setDate(candidate.getDate() + day - date.getDay() + weekOffset);
    return getLocalDateKey(candidate);
  }));
  const closestDate = candidates.reduce((closest, candidate) =>
    Math.abs(getDayDifference(candidate, dateKey)) < Math.abs(getDayDifference(closest, dateKey))
      ? candidate
      : closest
  );
  return getDayDifference(closestDate, dateKey);
};

const getMonthlyDayOffset = (days, date) => {
  const dateKey = getLocalDateKey(date);
  const scheduledDates = getMonthDates(date, days);
  if (!scheduledDates.length || scheduledDates.includes(dateKey)) return 0;
  const closestDate = scheduledDates.reduce((closest, candidate) =>
    Math.abs(getDayDifference(candidate, dateKey)) < Math.abs(getDayDifference(closest, dateKey))
      ? candidate
      : closest
  );
  return getDayDifference(closestDate, dateKey);
};

export const toggleHabitCompletion = (habit, date = new Date()) => {
  const dateKey = getLocalDateKey(date);
  const completedDates = new Set(habit.completedDates || []);
  if (completedDates.has(dateKey)) {
    completedDates.delete(dateKey);
    return { ...habit, completedDates: [...completedDates].sort() };
  }

  completedDates.add(dateKey);
  const schedule = getHabitSchedule(habit);
  let updatedSchedule = schedule;

  if (schedule.type === 'interval') {
    const startDate = schedule.startDate || dateKey;
    const elapsedDays = getDayDifference(startDate, dateKey);
    const intervalDays = clamp(schedule.interval, 1, 365) * (schedule.unit === 'weeks' ? 7 : 1);
    if (elapsedDays < 0 || elapsedDays % intervalDays !== 0) {
      updatedSchedule = { ...schedule, startDate: dateKey };
    }
  } else if (schedule.type === 'weekdays') {
    const offset = getWeekdayOffset(schedule.days || [], date);
    if (offset) updatedSchedule = { ...schedule, days: shiftWeekdays(schedule.days || [], offset) };
  } else if (schedule.type === 'monthlyDays') {
    const offset = getMonthlyDayOffset(schedule.days || [], date);
    if (offset) {
      updatedSchedule = {
        ...schedule,
        days: [...new Set(schedule.days.map(day => Math.max(1, Math.min(31, Number(day) + offset))))]
          .sort((left, right) => left - right)
      };
    }
  }

  return {
    ...habit,
    schedule: updatedSchedule,
    completedDates: [...completedDates].sort()
  };
};

export const getHabitScheduleLabel = (habit) => {
  const schedule = getHabitSchedule(habit);
  switch (schedule.type) {
    case 'weekdays': {
      const names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const selected = (schedule.days || []).map(day => names[day]).filter(Boolean);
      return selected.length ? selected.join(', ') : 'choose weekdays';
    }
    case 'interval':
      return `Every ${clamp(schedule.interval, 1, 365)} ${schedule.unit === 'weeks' ? 'week' : 'day'}${Number(schedule.interval) === 1 ? '' : 's'}`;
    case 'monthlyTarget':
      return `${clamp(schedule.target, 1, 31)} time${Number(schedule.target) === 1 ? '' : 's'} per month`;
    case 'monthlyDays':
      return `Monthly on ${(schedule.days || []).map(day => day).join(', ') || 'selected days'}`;
    default:
      return `${clamp(schedule.target ?? habit.weeklyTarget, 1, 7)} days per week`;
  }
};

const getWeekDates = (date) => {
  const monday = getMondayOfWeek(date);
  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(monday);
    day.setDate(monday.getDate() + index);
    return getLocalDateKey(day);
  });
};

const getMonthDates = (date, days) => {
  const year = date.getFullYear();
  const month = date.getMonth();
  const lastDay = new Date(year, month + 1, 0).getDate();
  return [...new Set(days.map(Number))]
    .filter(day => day >= 1 && day <= lastDay)
    .map(day => getLocalDateKey(new Date(year, month, day, 12)))
    .sort();
};

const countCompleted = (dateKeys, completedDates) =>
  dateKeys.filter(dateKey => completedDates.has(dateKey)).length;

const getWeekdayStreak = (days, completedDates, today) => {
  const selectedDays = [...new Set(days.map(Number).filter(day => day >= 0 && day <= 6))];
  if (selectedDays.length === 0) return 0;
  let cursor = getMondayOfWeek(today);
  let currentWeekDates = getWeekDates(today).filter(dateKey =>
    selectedDays.includes(parseLocalDateKey(dateKey).getDay())
  );
  if (!currentWeekDates.every(dateKey => completedDates.has(dateKey))) {
    cursor.setDate(cursor.getDate() - 7);
  }

  let streak = 0;
  for (let week = 0; week < 520; week += 1) {
    const weekDates = getWeekDates(cursor).filter(dateKey =>
      selectedDays.includes(parseLocalDateKey(dateKey).getDay())
    );
    if (!weekDates.every(dateKey => completedDates.has(dateKey))) break;
    streak += 1;
    cursor.setDate(cursor.getDate() - 7);
  }
  return streak;
};

const getMonthStart = (date, offset = 0) => new Date(date.getFullYear(), date.getMonth() + offset, 1, 12);

const getMonthlyStreak = (isMonthComplete, today) => {
  let cursor = getMonthStart(today);
  if (!isMonthComplete(cursor)) cursor = getMonthStart(today, -1);
  let streak = 0;
  for (let month = 0; month < 120; month += 1) {
    if (!isMonthComplete(cursor)) break;
    streak += 1;
    cursor = getMonthStart(cursor, -1);
  }
  return streak;
};

const getDateNumber = (dateKey) => {
  const [year, month, day] = dateKey.split('-').map(Number);
  return Date.UTC(year, month - 1, day) / 86400000;
};

const getIntervalDates = (schedule, todayKey) => {
  const startDate = schedule.startDate || todayKey;
  const interval = clamp(schedule.interval, 1, 365);
  const step = interval * (schedule.unit === 'weeks' ? 7 : 1);
  const elapsedDays = getDateNumber(todayKey) - getDateNumber(startDate);
  const lastIndex = Math.floor(elapsedDays / step);
  if (lastIndex < 0) {
    return { previousDueDate: null, nextDueDate: startDate, cycleDates: [] };
  }
  const dateAtIndex = index => {
    const date = parseLocalDateKey(startDate);
    date.setDate(date.getDate() + index * step);
    return getLocalDateKey(date);
  };
  const previousDueDate = dateAtIndex(lastIndex);
  return {
    previousDueDate,
    nextDueDate: dateAtIndex(lastIndex + 1),
    cycleDates: Array.from({ length: Math.min(lastIndex + 1, 520) }, (_, index) =>
      dateAtIndex(lastIndex - index)
    )
  };
};

export const getHabitMetrics = (habit, today = new Date()) => {
  const schedule = getHabitSchedule(habit);
  const completedDates = new Set(habit.completedDates || []);
  const weekDates = getWeekDateKeys(today);
  const todayKey = getLocalDateKey(today);

  switch (schedule.type) {
    case 'weekdays': {
      const days = [...new Set((schedule.days || []).map(Number).filter(day => day >= 0 && day <= 6))];
      const scheduledDates = getWeekDates(today).filter(dateKey => days.includes(parseLocalDateKey(dateKey).getDay()));
      return {
        completed: countCompleted(scheduledDates, completedDates),
        target: scheduledDates.length,
        periodLabel: 'this week',
        streak: getWeekdayStreak(days, completedDates, today),
        streakLabel: 'week',
        scheduleLabel: getHabitScheduleLabel(habit)
      };
    }
    case 'interval': {
      const { previousDueDate, nextDueDate, cycleDates } = getIntervalDates(schedule, todayKey);
      const done = previousDueDate ? completedDates.has(previousDueDate) : false;
      let streak = 0;
      for (const dateKey of cycleDates) {
        if (!completedDates.has(dateKey)) break;
        streak += 1;
      }
      return {
        completed: done ? 1 : 0,
        target: 1,
        periodLabel: 'last cycle',
        streak,
        streakLabel: 'cycle',
        scheduleLabel: getHabitScheduleLabel(habit),
        nextDueDate
      };
    }
    case 'monthlyTarget': {
      const target = clamp(schedule.target, 1, 31);
      const isMonthComplete = monthStart => {
        const dates = [...completedDates].filter(dateKey => {
          const date = parseLocalDateKey(dateKey);
          return date.getFullYear() === monthStart.getFullYear() && date.getMonth() === monthStart.getMonth();
        });
        return dates.length >= target;
      };
      const completedThisMonth = [...completedDates].filter(dateKey => {
        const date = parseLocalDateKey(dateKey);
        return date.getFullYear() === today.getFullYear() && date.getMonth() === today.getMonth();
      }).length;
      return {
        completed: completedThisMonth,
        target,
        periodLabel: 'this month',
        streak: getMonthlyStreak(isMonthComplete, today),
        streakLabel: 'month',
        scheduleLabel: getHabitScheduleLabel(habit)
      };
    }
    case 'monthlyDays': {
      const days = [...new Set((schedule.days || []).map(Number).filter(day => day >= 1 && day <= 31))];
      const isMonthComplete = monthStart => {
        const dates = getMonthDates(monthStart, days);
        return dates.length === 0 || dates.every(dateKey => completedDates.has(dateKey));
      };
      const scheduledDates = getMonthDates(today, days);
      return {
        completed: countCompleted(scheduledDates, completedDates),
        target: scheduledDates.length,
        periodLabel: 'this month',
        streak: getMonthlyStreak(isMonthComplete, today),
        streakLabel: 'month',
        scheduleLabel: getHabitScheduleLabel(habit)
      };
    }
    default: {
      const target = clamp(schedule.target ?? habit.weeklyTarget, 1, 7);
      return {
        completed: [...completedDates].filter(dateKey => weekDates.has(dateKey)).length,
        target,
        periodLabel: 'this week',
        streak: getWeeklyStreakForTarget(completedDates, target, today),
        streakLabel: 'week',
        scheduleLabel: getHabitScheduleLabel(habit)
      };
    }
  }
};

const getWeeklyStreakForTarget = (completedDates, target, today) => {
  const completedWeeks = new Map();
  completedDates.forEach(dateKey => {
    const weekKey = getLocalDateKey(getMondayOfWeek(parseLocalDateKey(dateKey)));
    completedWeeks.set(weekKey, (completedWeeks.get(weekKey) || 0) + 1);
  });
  let cursor = getMondayOfWeek(today);
  if ((completedWeeks.get(getLocalDateKey(cursor)) || 0) < target) cursor.setDate(cursor.getDate() - 7);
  let streak = 0;
  for (let week = 0; week < 520; week += 1) {
    if ((completedWeeks.get(getLocalDateKey(cursor)) || 0) < target) break;
    streak += 1;
    cursor.setDate(cursor.getDate() - 7);
  }
  return streak;
};
