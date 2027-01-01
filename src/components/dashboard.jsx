import React, { useEffect, useState } from 'react';
import { Bookmark, CalendarDays, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, CircleCheck, Clock3, Flame, Flag, FolderOpen, NotebookPen, Smile, Sparkles, Target } from 'lucide-react';
import { WIDGET_TYPES } from '../config/widgetConfig';
import { CATEGORY_COLORS, flattenCategories } from '../utils/categoryUtils';
import { formatDateKey, getLocalDateKey, parseLocalDateKey } from '../utils/dateUtils';
import { getHabitSchedule, getHabitScheduleLabel, toggleHabitCompletion } from '../utils/habitUtils';

const emptyStats = () => ({
  widgets: 0,
  goals: 0,
  completedGoals: 0,
  tasks: 0,
  completedTasks: 0,
  journalEntries: 0,
  markedDays: 0,
  bookmarks: 0,
  focusAreas: 0,
  habits: 0,
  habitCheckIns: 0,
  projects: 0,
  milestones: 0,
  completedMilestones: 0,
  moodCheckIns: 0,
  activityByDate: {}
});

const normalizeActivityDate = (value) => {
  if (typeof value !== 'string') return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : getLocalDateKey(date);
};

const normalizeCalendarDate = (value) => {
  if (typeof value !== 'string') return null;
  const match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(value);
  if (!match) return null;

  const [, year, zeroBasedMonth, day] = match.map(Number);
  if (zeroBasedMonth < 0 || zeroBasedMonth > 11 || day < 1 || day > 31) return null;
  const date = new Date(year, zeroBasedMonth, day, 12);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== zeroBasedMonth ||
    date.getDate() !== day
  ) return null;
  return getLocalDateKey(date);
};

const normalizeHeatmapCalendarDate = (value) => {
  if (typeof value !== 'string') return null;
  const match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(value);
  if (!match) return null;

  const [, year, zeroBasedMonth, day] = match.map(Number);
  if (zeroBasedMonth < 0 || zeroBasedMonth > 11 || day < 1 || day > 31) return null;
  // Preserve the heatmap's previous calendar-mark date mapping.
  const date = new Date(year, zeroBasedMonth + 1, day, 12);
  if (date.getDate() !== day || date.getMonth() !== (zeroBasedMonth + 1) % 12) return null;
  return getLocalDateKey(date);
};

const recordActivity = (stats, value, normalize = normalizeActivityDate) => {
  const dateKey = normalize(value);
  if (dateKey) {
    stats.activityByDate[dateKey] = (stats.activityByDate[dateKey] || 0) + 1;
  }
};

const summarizeWidgets = (widgets) => widgets.reduce((stats, widget) => {
  switch (widget.type) {
    case WIDGET_TYPES.GOAL_MONITOR: {
      const goals = widget.data?.goals || [];
      stats.goals += goals.length;
      stats.completedGoals += goals.filter(goal => goal.target > 0 && goal.current >= goal.target).length;
      goals.filter(goal => goal.target > 0 && goal.current >= goal.target)
        .forEach(goal => recordActivity(stats, goal.completedAt));
      break;
    }
    case WIDGET_TYPES.CHECKLIST: {
      const tasks = widget.data?.items || [];
      stats.tasks += tasks.length;
      stats.completedTasks += tasks.filter(task => task.completed).length;
      break;
    }
    case WIDGET_TYPES.JOURNAL: {
      const entries = widget.data?.entries || [];
      stats.journalEntries += entries.length;
      entries.forEach(entry => recordActivity(stats, entry.date));
      break;
    }
    case WIDGET_TYPES.CALENDAR: {
      const markedDates = widget.data?.markedDates || {};
      stats.markedDays += Object.keys(markedDates).length;
      Object.keys(markedDates).forEach(date => recordActivity(stats, date, normalizeHeatmapCalendarDate));
      break;
    }
    case WIDGET_TYPES.BOOKMARKS:
      stats.bookmarks += (widget.data?.links || []).length;
      break;
    case WIDGET_TYPES.FOCUS:
      stats.focusAreas += widget.data?.focus ? 1 : 0;
      break;
    case WIDGET_TYPES.HABIT_TRACKER: {
      const habits = widget.data?.habits || [];
      stats.habits += habits.length;
      stats.habitCheckIns += habits.reduce(
        (total, habit) => total + (habit.completedDates || []).length,
        0
      );
      habits.forEach(habit => (habit.completedDates || []).forEach(date => recordActivity(stats, date)));
      break;
    }
    case WIDGET_TYPES.PROJECT_MILESTONES: {
      const projects = widget.data?.projects || [];
      stats.projects += projects.length;
      projects.forEach(project => {
        const milestones = project.milestones || [];
        stats.milestones += milestones.length;
        stats.completedMilestones += milestones.filter(milestone => milestone.completed).length;
        milestones.filter(milestone => milestone.completed)
          .forEach(milestone => recordActivity(stats, milestone.completedAt));
      });
      break;
    }
    case WIDGET_TYPES.MOOD_TRACKER: {
      const entries = widget.data?.entries || [];
      stats.moodCheckIns += entries.length;
      entries.forEach(entry => recordActivity(stats, entry.date));
      break;
    }
    default:
      break;
  }
  return stats;
}, { ...emptyStats(), widgets: widgets.length });

const addStats = (left, right) => {
  const sum = { ...left, activityByDate: { ...left.activityByDate } };
  Object.entries(right).forEach(([key, value]) => {
    if (key === 'activityByDate') {
      Object.entries(value).forEach(([date, count]) => {
        sum.activityByDate[date] = (sum.activityByDate[date] || 0) + count;
      });
    } else {
      sum[key] += value;
    }
  });
  return sum;
};

const isValidDateKey = (value) => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = parseLocalDateKey(value);
  return getLocalDateKey(date) === value;
};

const getEventDateKey = (value) => {
  if (isValidDateKey(value)) return value;
  if (typeof value !== 'string') return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : getLocalDateKey(date);
};

const getCategoryColorName = (category) => {
  if (Object.hasOwn(CATEGORY_COLORS, category.color)) return category.color;
  const colorNames = Object.keys(CATEGORY_COLORS);
  const hash = [...category.id].reduce((value, character) => value + character.charCodeAt(0), 0);
  return colorNames[hash % colorNames.length];
};

const getCalendarEvents = (categories, widgetsById, month) => {
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const monthPrefix = `${year}-${String(monthIndex + 1).padStart(2, '0')}-`;
  const eventsByDate = {};
  const flexibleHabits = [];
  const addEvent = (category, dateKey, event) => {
    if (!dateKey?.startsWith(monthPrefix)) return;
    (eventsByDate[dateKey] ||= []).push({
      ...event,
      dateKey,
      categoryName: category.name,
      categoryId: category.id,
      categoryColor: getCategoryColorName(category)
    });
  };

  categories.forEach(category => {
    (widgetsById[category.id] || []).forEach(widget => {
      if (widget.type === WIDGET_TYPES.CHECKLIST) {
        (widget.data?.items || []).forEach(task => {
          addEvent(category, getEventDateKey(task.dueDate), {
            type: 'task',
            title: task.text,
            completed: Boolean(task.completed)
          });
        });
      } else if (widget.type === WIDGET_TYPES.HABIT_TRACKER) {
        (widget.data?.habits || []).forEach(habit => {
          const schedule = getHabitSchedule(habit);
          if (schedule.type === 'weekdays' || schedule.type === 'monthlyDays' || schedule.type === 'interval') {
            const lastDay = new Date(year, monthIndex + 1, 0).getDate();
            for (let day = 1; day <= lastDay; day += 1) {
              const date = new Date(year, monthIndex, day, 12);
              let isScheduled = false;
              if (schedule.type === 'weekdays') {
                isScheduled = (schedule.days || []).map(Number).includes(date.getDay());
              } else if (schedule.type === 'monthlyDays') {
                isScheduled = (schedule.days || []).map(Number).includes(day);
              } else if (isValidDateKey(schedule.startDate)) {
                const start = parseLocalDateKey(schedule.startDate);
                const elapsedDays = (Date.UTC(year, monthIndex, day) - Date.UTC(
                  start.getFullYear(),
                  start.getMonth(),
                  start.getDate()
                )) / 86400000;
                const interval = Math.max(1, Number(schedule.interval) || 1) *
                  (schedule.unit === 'weeks' ? 7 : 1);
                isScheduled = elapsedDays >= 0 && elapsedDays % interval === 0;
              }
              if (isScheduled) {
                addEvent(category, getLocalDateKey(date), {
                  type: 'habit',
                  title: habit.name,
                  details: getHabitScheduleLabel(habit)
                });
              }
            }
          } else {
            flexibleHabits.push({
              categoryId: category.id,
              categoryName: category.name,
              categoryColor: getCategoryColorName(category),
              name: habit.name,
              scheduleLabel: getHabitScheduleLabel(habit)
            });
          }
        });
      } else if (widget.type === WIDGET_TYPES.PROJECT_MILESTONES) {
        (widget.data?.projects || []).forEach(project => {
          (project.milestones || []).forEach(milestone => {
            addEvent(category, getEventDateKey(milestone.dueDate), {
              type: 'milestone',
              title: `${project.name}: ${milestone.title}`,
              completed: Boolean(milestone.completed)
            });
          });
        });
      } else if (widget.type === WIDGET_TYPES.CALENDAR) {
        Object.entries(widget.data?.markedDates || {}).forEach(([date, marked]) => {
          const dateKey = normalizeCalendarDate(date);
          if (!dateKey) return;
          const title = marked?.note || marked?.emoji || 'Calendar note';
          addEvent(category, dateKey, {
            type: 'note',
            title,
            details: marked?.emoji && !title.includes(marked.emoji) ? marked.emoji : ''
          });
        });
      } else if (widget.type === WIDGET_TYPES.JOURNAL) {
        (widget.data?.entries || []).forEach(entry => {
          addEvent(category, getEventDateKey(entry.date), {
            type: 'journal',
            title: entry.title || 'Journal entry'
          });
        });
      } else if (widget.type === WIDGET_TYPES.MOOD_TRACKER) {
        (widget.data?.entries || []).forEach(entry => {
          addEvent(category, getEventDateKey(entry.date), {
            type: 'mood',
            title: entry.mood || entry.note || 'Mood check-in'
          });
        });
      } else if (widget.type === WIDGET_TYPES.GOAL_MONITOR) {
        (widget.data?.goals || []).forEach(goal => {
          if (goal.target > 0 && goal.current >= goal.target && goal.completedAt) {
            addEvent(category, getEventDateKey(goal.completedAt), {
              type: 'goal',
              title: `Goal completed: ${goal.name}`,
              completed: true
            });
          }
        });
      }
    });
  });

  return { eventsByDate, flexibleHabits };
};

const ProgressMetric = ({ icon: Icon, label, completed, total, theme, compact = false }) => {
  const isComplete = total > 0 && completed >= total;
  const isInProgress = total > 0 && !isComplete;
  const status = isComplete ? 'complete' : isInProgress ? 'in progress' : 'no items yet';
  const statusClass = isComplete
    ? theme === 'dark' ? 'bg-emerald-950 text-emerald-300' : 'bg-emerald-100 text-emerald-800'
    : isInProgress
      ? theme === 'dark' ? 'bg-sky-950 text-sky-300' : 'bg-sky-100 text-sky-800'
      : theme === 'dark' ? 'bg-gray-800 text-gray-400' : 'bg-gray-100 text-gray-600';
  const barClass = isComplete
    ? 'bg-emerald-500'
    : isInProgress
      ? 'bg-sky-500'
      : theme === 'dark' ? 'bg-gray-600' : 'bg-gray-300';
  const percentage = total > 0 ? Math.min((completed / total) * 100, 100) : 0;

  if (compact) {
    return (
      <div className="min-w-0">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1">
          <span className="min-w-0 flex items-center gap-1.5 text-xs font-semibold">
            {React.createElement(Icon, { size: 14, className: 'text-blue-500 flex-shrink-0' })}
            <span className="min-w-0 truncate">{label}</span>
          </span>
          <span className="whitespace-nowrap text-right text-xs font-bold tabular-nums">
            {completed}/{total}
          </span>
          <div
            className={`col-span-2 w-full rounded-full overflow-hidden h-1.5 ${
              theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'
            }`}
            role="progressbar"
            aria-label={`${label} progress`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percentage}
            aria-valuetext={`${completed} of ${total}, ${status}`}
          >
            <div className={`h-full rounded-full transition-all ${barClass}`} style={{ width: `${percentage}%` }} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-w-0 rounded-xl border-2 p-4 ${
      theme === 'dark' ? 'bg-gray-900 border-gray-700' : 'bg-white/80 border-amber-200'
    }`}>
      <div className="flex items-center justify-between gap-2">
        <span className="min-w-0 flex items-center gap-2 font-bold break-words text-sm">
          {React.createElement(Icon, {
            size: 18,
            className: 'text-blue-500 flex-shrink-0'
          })}
          {label}
        </span>
        <span className={`rounded-full px-2 py-0.5 text-[10px] whitespace-nowrap font-semibold sm:text-xs ${statusClass}`}>
          {status}
        </span>
      </div>
      <p className="text-2xl font-black mt-2 tabular-nums">
        {completed}<span className="text-sm font-semibold text-gray-500"> / {total}</span>
      </p>
      <div
        className={`w-full rounded-full overflow-hidden mt-2 h-2.5 ${
          theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'
        }`}
        role="progressbar"
        aria-label={`${label} progress`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percentage}
        aria-valuetext={`${completed} of ${total}, ${status}`}
      >
        <div className={`h-full rounded-full transition-all ${barClass}`} style={{ width: `${percentage}%` }} />
      </div>
    </div>
  );
};

const CountPill = ({ icon: Icon, label, value, theme }) => (
  <div className={`max-w-full flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs ${
    theme === 'dark' ? 'bg-gray-800 border-gray-700 text-gray-300' : 'bg-white/70 border-gray-200 text-gray-700'
  }`}>
    {React.createElement(Icon, {
      size: 14,
      className: 'text-blue-500 flex-shrink-0',
      'aria-hidden': true
    })}
    <span className="font-black tabular-nums">{value}</span>
    <span>{label}</span>
  </div>
);

const CategoryStats = ({ stats, theme, compact = false }) => {
  const counts = (
    <div className="flex flex-wrap gap-1.5 mt-3">
      <CountPill icon={FolderOpen} label="widgets" value={stats.widgets} theme={theme} />
      <CountPill icon={NotebookPen} label="journal" value={stats.journalEntries} theme={theme} />
      <CountPill icon={CalendarDays} label="days marked" value={stats.markedDays} theme={theme} />
      <CountPill icon={Bookmark} label="resources" value={stats.bookmarks} theme={theme} />
      <CountPill icon={Sparkles} label="focus" value={stats.focusAreas} theme={theme} />
      <CountPill icon={Flame} label="habits" value={stats.habits} theme={theme} />
      <CountPill icon={CheckCircle2} label="check-ins" value={stats.habitCheckIns} theme={theme} />
      <CountPill icon={FolderOpen} label="projects" value={stats.projects} theme={theme} />
      <CountPill icon={Smile} label="mood" value={stats.moodCheckIns} theme={theme} />
    </div>
  );

  return (
    <div className="mt-4 min-w-0">
      <div className={compact ? 'space-y-2' : 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2'}>
        <ProgressMetric icon={Target} label="goals" completed={stats.completedGoals} total={stats.goals} theme={theme} compact />
        <ProgressMetric icon={CircleCheck} label="tasks" completed={stats.completedTasks} total={stats.tasks} theme={theme} compact />
        <ProgressMetric icon={Flag} label="milestones" completed={stats.completedMilestones} total={stats.milestones} theme={theme} compact />
      </div>
      {compact ? (
        <details className="mt-2">
          <summary className="w-fit cursor-pointer text-xs font-semibold text-blue-600 dark:text-blue-300">
            more stats
          </summary>
          {counts}
        </details>
      ) : counts}
    </div>
  );
};

const SubcategoryCard = ({ subcategory, stats, theme, onSelect }) => (
  <article className={`min-w-0 rounded-lg border-2 p-3 sm:p-4 ${
    theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-amber-50 border-amber-100'
  }`}>
    <button
      type="button"
      onClick={onSelect}
      aria-label={`Open ${subcategory.name} widgets`}
      className="w-full min-w-0 flex items-center justify-between gap-2 text-left font-black hover:text-blue-500 transition-colors"
    >
      <span className="min-w-0 flex items-center gap-2">
        <CheckCircle2 size={17} className="text-blue-500 flex-shrink-0" />
        <span className="min-w-0 break-words">{subcategory.name}</span>
      </span>
      <ChevronRight size={18} className="flex-shrink-0 text-gray-500" />
    </button>
    <CategoryStats stats={stats} theme={theme} compact />
  </article>
);

const ActivityHeatmap = ({ activityByDate, theme }) => {
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  const monday = new Date(today);
  monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
  const start = new Date(monday);
  start.setDate(monday.getDate() - 357);

  const days = Array.from({ length: 364 }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    const dateKey = getLocalDateKey(date);
    return {
      date,
      dateKey,
      count: activityByDate[dateKey] || 0,
      isFuture: date > today
    };
  });
  const activeDays = days.filter(day => !day.isFuture && day.count > 0).length;
  const levelClasses = theme === 'dark'
    ? ['bg-gray-700', 'bg-sky-950', 'bg-sky-800', 'bg-sky-500']
    : ['bg-gray-200', 'bg-sky-100', 'bg-sky-300', 'bg-sky-500'];

  return (
    <section className={`rounded-xl border-2 p-4 sm:p-5 mb-7 ${
      theme === 'dark' ? 'bg-gray-900 border-gray-700' : 'bg-white/80 border-amber-200'
    }`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
        <div>
          <h2 className="font-black flex items-center gap-2">
            <CalendarDays size={18} className="text-blue-500" />
            your rhythm
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            {activeDays
              ? `${activeDays} active days in the last 52 weeks · darker squares mean more check-ins, notes, or completions`
              : 'Your check-ins and notes will build a picture here.'}
          </p>
        </div>
        <div className="flex items-center gap-1.5 text-[10px] text-gray-500" aria-label="Activity levels: low to high">
          <span>less</span>
          {levelClasses.map(color => (
            <span key={color} className={`w-3 h-3 rounded-sm ${color}`} aria-hidden="true" />
          ))}
          <span>more</span>
        </div>
      </div>
      <div className="overflow-x-auto pb-1">
        <div className="grid w-full min-w-[40rem] grid-flow-col grid-rows-7 auto-cols-[minmax(0.5rem,1fr)] gap-1" aria-label="Activity over the last 52 weeks">
          {days.map(({ date, dateKey, count, isFuture }) => {
            const level = count === 0 ? 0 : count === 1 ? 1 : count <= 3 ? 2 : 3;
            const label = `${date.toLocaleDateString(undefined, {
              month: 'short',
              day: 'numeric',
              year: 'numeric'
            })}: ${count} ${count === 1 ? 'activity' : 'activities'}`;
            return (
              <span
                key={dateKey}
                role="img"
                title={isFuture ? undefined : label}
                aria-label={isFuture ? undefined : label}
                className={`w-full aspect-square rounded-sm ${isFuture ? 'bg-transparent' : levelClasses[level]}`}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
};

const DashboardCalendar = ({ categories, widgetsById, theme }) => {
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1, 12);
  });
  const [selectedDate, setSelectedDate] = useState(() => getLocalDateKey());
  const { eventsByDate, flexibleHabits } = getCalendarEvents(categories, widgetsById, currentMonth);
  const flexibleHabitGroups = categories
    .map(category => ({
      category,
      habits: flexibleHabits.filter(habit => habit.categoryId === category.id)
    }))
    .filter(group => group.habits.length > 0);
  const firstDay = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1, 12).getDay();
  const calendarDays = Array.from({ length: 42 }, (_, index) => {
    const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), index - firstDay + 1, 12);
    const dateKey = getLocalDateKey(date);
    return {
      date,
      dateKey,
      isCurrentMonth: date.getMonth() === currentMonth.getMonth(),
      events: eventsByDate[dateKey] || []
    };
  });
  const selectedEvents = eventsByDate[selectedDate] || [];
  const todayKey = getLocalDateKey();
  const monthEventCount = Object.values(eventsByDate).reduce((total, events) => total + events.length, 0);
  const habitReminderCount = Object.values(eventsByDate).reduce(
    (total, events) => total + events.filter(event => event.type === 'habit').length,
    0
  );
  const nextEventDate = Object.keys(eventsByDate)
    .filter(dateKey => dateKey >= todayKey)
    .sort()[0];
  const nextEvent = nextEventDate ? eventsByDate[nextEventDate]?.[0] : null;
  const summaryText = eventsByDate[todayKey]?.length
    ? `Today: ${eventsByDate[todayKey].slice(0, 2).map(event => event.title).join(', ')}`
    : nextEvent
      ? `Next: ${nextEvent.title} · ${formatDateKey(nextEventDate)}`
      : flexibleHabits.length
        ? `${flexibleHabits.length} flexible habit goal${flexibleHabits.length === 1 ? '' : 's'}`
        : 'No upcoming events';
  const dateLabel = isValidDateKey(selectedDate)
    ? parseLocalDateKey(selectedDate).toLocaleDateString(undefined, {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    })
    : '';
  const moveMonth = (amount) => {
    const nextMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + amount, 1, 12);
    setCurrentMonth(nextMonth);
    setSelectedDate(getLocalDateKey(nextMonth));
  };
  const dayClass = theme === 'dark'
    ? 'border-gray-700 bg-gray-950/60 hover:bg-gray-800'
    : 'border-gray-200 bg-white hover:bg-blue-50';
  const quietClass = theme === 'dark' ? 'text-gray-400' : 'text-gray-500';

  return (
    <details open className={`group rounded-xl border-2 p-4 sm:p-5 mb-7 ${
      theme === 'dark' ? 'bg-gray-900 border-gray-700' : 'bg-white/80 border-amber-200'
    }`}>
      <summary className="flex cursor-pointer list-none flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <span className="flex min-w-0 items-center gap-3">
            <CalendarDays size={20} className="flex-shrink-0 text-blue-500" />
            <span className="min-w-0">
              <span className="block font-black">your calendar</span>
              <span className={`block truncate text-sm ${quietClass}`}>{summaryText}</span>
            </span>
        </span>
        <span className="flex items-center justify-between gap-3 text-xs sm:justify-end">
            <span className="font-semibold">
              {monthEventCount} this month{habitReminderCount ? ` · ${habitReminderCount} habit reminders` : ''}
            </span>
            <span className="rounded-full border px-2 py-1 font-bold text-blue-600 dark:text-blue-300">
              <span className="group-open:hidden">open</span>
              <span className="hidden group-open:inline">close</span>
            </span>
        </span>
      </summary>

      <div className="mt-4 border-t border-gray-200 pt-4 dark:border-gray-700">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-4">
            <p className={`text-sm ${quietClass}`}>Tasks, scheduled habits, milestones, notes, and check-ins.</p>
            <div className="flex items-center justify-between gap-3 sm:justify-end">
              <button
                type="button"
                onClick={() => moveMonth(-1)}
                className={`rounded-lg border p-2 ${theme === 'dark' ? 'border-gray-700 hover:bg-gray-800' : 'border-gray-300 hover:bg-gray-100'}`}
                aria-label="Previous month"
              >
                <ChevronLeft size={18} />
              </button>
              <h3 className="min-w-40 text-center font-black">
                {currentMonth.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
              </h3>
              <button
                type="button"
                onClick={() => moveMonth(1)}
                className={`rounded-lg border p-2 ${theme === 'dark' ? 'border-gray-700 hover:bg-gray-800' : 'border-gray-300 hover:bg-gray-100'}`}
                aria-label="Next month"
              >
                <ChevronRight size={18} />
              </button>
            </div>
        </div>

      <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div key={day} className={`py-1 text-center text-xs font-bold ${quietClass}`}>{day}</div>
        ))}
        {calendarDays.map(({ date, dateKey, isCurrentMonth, events }) => {
          const isToday = dateKey === getLocalDateKey();
          const isSelected = dateKey === selectedDate;
          const eventSummary = events.slice(0, 3).map(event => `${event.type}: ${event.title}`).join(', ');
          return (
            <button
              key={dateKey}
              type="button"
              onClick={() => setSelectedDate(dateKey)}
              aria-pressed={isSelected}
              aria-label={`${date.toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}${events.length ? `, ${events.length} ${events.length === 1 ? 'event' : 'events'}: ${eventSummary}` : ', no events'}`}
              title={events.length ? eventSummary : undefined}
              className={`min-h-14 rounded-lg border p-1.5 text-left transition-colors sm:min-h-20 sm:p-2 ${
                isSelected
                  ? 'border-blue-500 ring-2 ring-blue-400'
                  : isToday
                    ? theme === 'dark' ? 'border-blue-400' : 'border-blue-500'
                    : dayClass
              } ${!isCurrentMonth ? 'opacity-40' : ''}`}
            >
              <span className="flex items-center justify-between gap-1">
                <span className={`text-xs font-bold sm:text-sm ${isToday ? 'text-blue-500' : ''}`}>{date.getDate()}</span>
                {events.length > 0 && (
                  <span className={`rounded-full px-1.5 text-[10px] font-black ${theme === 'dark' ? 'bg-gray-700 text-gray-100' : 'bg-gray-100 text-gray-700'}`}>
                    {events.length}
                  </span>
                )}
              </span>
              <span className="mt-1 flex flex-wrap gap-1" aria-hidden="true">
                {events.slice(0, 4).map((event, index) => (
                  <span
                    key={`${event.type}-${event.title}-${index}`}
                    className={`h-1.5 w-1.5 rounded-full ${CATEGORY_COLORS[event.categoryColor]?.dot || 'bg-gray-500'}`}
                  />
                ))}
              </span>
              {events[0] && (
                <span className={`mt-1 hidden truncate text-[10px] font-semibold sm:block ${quietClass}`}>
                  {events[0].title}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className={`mt-4 rounded-lg border p-3 sm:p-4 ${theme === 'dark' ? 'border-gray-700 bg-gray-950/50' : 'border-gray-200 bg-white/70'}`}>
        <h3 className="font-black">{dateLabel}</h3>
        {selectedEvents.length ? (
          <ul className="mt-3 space-y-2">
            {selectedEvents.map((event, index) => (
              <li
                key={`${event.type}-${event.title}-${index}`}
                className={`flex min-w-0 items-start gap-2 rounded-lg border px-3 py-2 text-sm ${
                  CATEGORY_COLORS[event.categoryColor]?.[theme === 'dark' ? 'dark' : 'light'] || ''
                }`}
              >
                <span className={`mt-0.5 h-2.5 w-2.5 flex-shrink-0 rounded-full ${CATEGORY_COLORS[event.categoryColor]?.dot || 'bg-gray-500'}`} aria-hidden="true" />
                <span className={`min-w-0 flex-1 break-words ${event.completed ? 'line-through opacity-60' : ''}`}>
                  <span className="font-bold">{event.title}</span>
                  {event.details && <span className="ml-1 opacity-75">· {event.details}</span>}
                  <span className="ml-1 text-xs opacity-70">· {event.categoryName}</span>
                </span>
              </li>
            ))}
          </ul>
        ) : <p className={`mt-2 text-sm ${quietClass}`}>Nothing scheduled for this day.</p>}
      </div>

      {flexibleHabitGroups.length > 0 && (
        <div className={`mt-3 rounded-lg border p-3 ${theme === 'dark' ? 'border-purple-900 bg-gray-900/70' : 'border-purple-200 bg-white/90'}`}>
          <p className="text-sm font-bold">Flexible habit goals</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {flexibleHabitGroups.map(({ category, habits }) => {
              const categoryColor = CATEGORY_COLORS[getCategoryColorName(category)];
              return (
                <section
                  key={category.id}
                  className={`rounded-lg border p-3 ${
                    categoryColor[theme === 'dark' ? 'dark' : 'light']
                  }`}
                >
                  <h4 className="font-bold">
                    {category.emoji && <span className="mr-1.5" aria-hidden="true">{category.emoji}</span>}
                    {category.name}
                  </h4>
                  <ul className="mt-1 list-disc space-y-1 pl-5 text-xs">
                    {habits.map((habit, index) => (
                      <li key={`${habit.categoryName}-${habit.name}-${index}`}>
                        <span className="font-semibold">{habit.name}</span>
                        <span className="opacity-75"> · {habit.scheduleLabel}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>
        </div>
      )}
      </div>
    </details>
  );
};

const getTaskDueLabel = (dueDate, today) => {
  if (!dueDate) return { text: 'no due date', tone: 'neutral' };
  if (dueDate < today) return { text: `overdue · ${formatDateKey(dueDate)}`, tone: 'overdue' };
  if (dueDate === today) return { text: 'due today', tone: 'today' };
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  if (dueDate === getLocalDateKey(tomorrow)) return { text: 'tomorrow', tone: 'upcoming' };
  return { text: formatDateKey(dueDate), tone: 'upcoming' };
};

const HomeTaskBoard = ({
  categories,
  widgetsById,
  onToggleTask,
  onToggleHabit,
  onSelectCategory,
  onSelectSubcategory,
  theme
}) => {
  const today = getLocalDateKey();
  const widgetsFor = categoryId => widgetsById[categoryId] || [];
  const taskGroupsFor = (categoryId) => widgetsFor(categoryId)
    .filter(widget => widget.type === WIDGET_TYPES.CHECKLIST)
    .flatMap(widget => (widget.data?.items || [])
      .filter(task => !task.completed)
      .map(task => ({ widgetId: widget.id, task })))
    .sort((left, right) => {
      if (!left.task.dueDate) return right.task.dueDate ? 1 : 0;
      if (!right.task.dueDate) return -1;
      return left.task.dueDate.localeCompare(right.task.dueDate);
    });
  const habitGroupsFor = categoryId => widgetsFor(categoryId)
    .filter(widget => widget.type === WIDGET_TYPES.HABIT_TRACKER)
    .flatMap(widget => (widget.data?.habits || [])
      .map(habit => ({ widgetId: widget.id, habit })));

  const taskCategories = categories.map(category => ({
    category,
    majorTasks: taskGroupsFor(category.id),
    majorHabits: habitGroupsFor(category.id),
    subcategoryTasks: category.subcategories.map(subcategory => ({
      ...subcategory,
      tasks: taskGroupsFor(subcategory.id),
      habits: habitGroupsFor(subcategory.id)
    }))
  })).filter(({ majorTasks, majorHabits, subcategoryTasks }) =>
    majorTasks.length > 0 || majorHabits.length > 0 ||
    subcategoryTasks.some(subcategory => subcategory.tasks.length > 0 || subcategory.habits.length > 0)
  );

  const renderTasks = (categoryId, tasks) => (
    tasks.length ? (
      <ul className="space-y-2">
        {tasks.map(({ widgetId, task }) => {
          const due = getTaskDueLabel(task.dueDate, today);
          const dueClass = due.tone === 'overdue'
            ? theme === 'dark' ? 'bg-red-950 text-red-200 border-red-800' : 'bg-red-100 text-red-800 border-red-300'
            : due.tone === 'today'
              ? theme === 'dark' ? 'bg-amber-950 text-amber-200 border-amber-800' : 'bg-amber-100 text-amber-900 border-amber-300'
              : theme === 'dark' ? 'bg-gray-800 text-gray-200 border-gray-600' : 'bg-gray-100 text-gray-700 border-gray-300';
          return (
            <li key={`${widgetId}-${task.id}`} className={`flex min-w-0 items-start gap-3 rounded-lg border p-3 ${theme === 'dark' ? 'border-gray-600 bg-gray-800' : 'border-gray-200 bg-white'}`}>
              <input
                type="checkbox"
                checked={false}
                onChange={() => onToggleTask(categoryId, widgetId, task.id)}
                aria-label={`Mark task complete: ${task.text}`}
                className="mt-1 h-4 w-4 flex-shrink-0 accent-blue-600"
              />
              <span className="min-w-0 flex-1 break-words font-medium">{task.text}</span>
              <span className={`flex-shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-bold ${dueClass}`}>
                {due.text}
              </span>
            </li>
          );
        })}
      </ul>
    ) : <p className="text-sm text-gray-500">No open tasks.</p>
  );

  const renderHabits = (categoryId, habits) => (
    habits.length ? (
      <ul className="space-y-2">
        {habits.map(({ widgetId, habit }) => {
          const isCompleted = (habit.completedDates || []).includes(today);
          return (
            <li key={`${widgetId}-${habit.id}`} className={`flex min-w-0 items-start gap-3 rounded-lg border p-3 ${theme === 'dark' ? 'border-gray-600 bg-gray-800' : 'border-gray-200 bg-white'}`}>
              <input
                type="checkbox"
                checked={isCompleted}
                onChange={() => onToggleHabit(categoryId, widgetId, habit.id)}
                aria-label={`${isCompleted ? 'Mark habit incomplete' : 'Mark habit complete'}: ${habit.name}`}
                className="mt-1 h-4 w-4 flex-shrink-0 accent-orange-600"
              />
              <span className={`min-w-0 flex-1 break-words font-medium ${isCompleted ? 'text-gray-500 line-through' : ''}`}>
                {habit.name}
              </span>
              <span className="flex-shrink-0 text-xs text-gray-500">
                {isCompleted ? 'done today' : getHabitScheduleLabel(habit)}
              </span>
            </li>
          );
        })}
      </ul>
    ) : <p className="text-sm text-gray-500">No habits tracked.</p>
  );

  return (
    <section className={`rounded-xl border-2 p-5 md:p-6 ${theme === 'dark' ? 'bg-gray-900 border-gray-700' : 'bg-white/80 border-amber-200'}`}>
      <div className="mb-5 flex items-center gap-3">
        <div className={`rounded-lg p-2 ${theme === 'dark' ? 'bg-blue-950 text-blue-200' : 'bg-blue-100 text-blue-800'}`}>
          <Clock3 size={20} />
        </div>
        <div>
          <h2 className="text-xl font-black">your day</h2>
          <p className="text-sm text-gray-500">Tasks and habits, grouped by category. Check them off here to update their widgets.</p>
        </div>
      </div>

      <div className="space-y-4">
        {taskCategories.map(({ category, majorTasks, majorHabits, subcategoryTasks }) => {
          const taskCount = majorTasks.length + subcategoryTasks.reduce(
            (total, subcategory) => total + subcategory.tasks.length,
            0
          );
          const habitCount = majorHabits.length + subcategoryTasks.reduce(
            (total, subcategory) => total + subcategory.habits.length,
            0
          );
          return (
            <details key={category.id} open className={`rounded-lg border-2 p-4 ${theme === 'dark' ? 'border-gray-700 bg-gray-950/60' : 'border-gray-200 bg-white'}`}>
              <summary className="cursor-pointer list-none">
                <span className="flex items-center justify-between gap-3">
                  <span className="text-lg font-black">{category.name}</span>
                  <span className="text-right text-xs font-semibold text-gray-500">
                    {taskCount} open {taskCount === 1 ? 'task' : 'tasks'} · {habitCount} {habitCount === 1 ? 'habit' : 'habits'}
                  </span>
                </span>
              </summary>
              <div className="mt-4 space-y-4">
                <div>
                  <p className="mb-2 text-xs font-bold uppercase tracking-wide text-gray-500">
                    <button onClick={() => onSelectCategory(category.id)} className="hover:text-blue-500">{category.name} dashboard</button>
                  </p>
                  {majorTasks.length > 0 && renderTasks(category.id, majorTasks)}
                </div>
                {majorHabits.length > 0 && (
                  <div>
                    <p className="mb-2 text-xs font-bold uppercase tracking-wide text-gray-500">habits</p>
                    {renderHabits(category.id, majorHabits)}
                  </div>
                )}
                {subcategoryTasks.map(subcategory => (
                  <div key={subcategory.id} className={`space-y-4 border-l-2 pl-4 ${theme === 'dark' ? 'border-blue-700' : 'border-blue-200'}`}>
                    <p className="mb-2 text-xs font-bold uppercase tracking-wide text-gray-500">
                      <button onClick={() => onSelectSubcategory(subcategory.id)} className="hover:text-blue-500">
                        {subcategory.name}
                      </button>
                    </p>
                    {subcategory.tasks.length > 0 && renderTasks(subcategory.id, subcategory.tasks)}
                    {subcategory.habits.length > 0 && (
                      <div>
                        <p className="mb-2 text-xs font-bold uppercase tracking-wide text-gray-500">habits</p>
                        {renderHabits(subcategory.id, subcategory.habits)}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </details>
          );
        })}
        {!taskCategories.length && (
          <p className="text-sm text-gray-500">
            {categories.length ? 'No open tasks across your categories.' : 'Add a major category to organize your tasks.'}
          </p>
        )}
      </div>
    </section>
  );
};

export const Dashboard = ({
  categories,
  scopeCategoryId = null,
  onSelectCategory,
  onSelectSubcategory,
  onOpenCategoryWidgets,
  onToggleTask,
  onToggleHabit,
  theme
}) => {
  const [statsById, setStatsById] = useState({});
  const [widgetsById, setWidgetsById] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [collapsedSubcategories, setCollapsedSubcategories] = useState(() => new Set());

  const toggleSubcategories = (categoryId) => {
    setCollapsedSubcategories(current => {
      const next = new Set(current);
      if (next.has(categoryId)) next.delete(categoryId);
      else next.add(categoryId);
      return next;
    });
  };

  useEffect(() => {
    let isCurrent = true;

    const loadStats = async () => {
      setIsLoading(true);
      const entries = await Promise.all(flattenCategories(categories).map(async category => {
        try {
          const result = await window.storage.get(`widgets_${category.id}`);
          const widgets = result ? JSON.parse(result.value) : [];
          if (!Array.isArray(widgets)) {
            throw new Error(`Invalid widget data for category "${category.name}"`);
          }
          return [category.id, widgets, summarizeWidgets(widgets)];
        } catch (error) {
          console.error(`Error loading dashboard stats for ${category.name}:`, error);
          return [category.id, [], emptyStats()];
        }
      }));

      if (isCurrent) {
        setWidgetsById(Object.fromEntries(entries.map(([id, widgets]) => [id, widgets])));
        setStatsById(Object.fromEntries(entries.map(([id, , stats]) => [id, stats])));
        setIsLoading(false);
      }
    };

    loadStats();
    return () => {
      isCurrent = false;
    };
  }, [categories]);

  const aggregateCategory = (category) =>
    category.subcategories.reduce(
      (aggregate, subcategory) => addStats(aggregate, statsById[subcategory.id] || emptyStats()),
      statsById[category.id] || emptyStats()
    );

  const scopeCategory = categories.find(category => category.id === scopeCategoryId);
  const calendarCategories = scopeCategory
    ? [scopeCategory, ...scopeCategory.subcategories]
    : flattenCategories(categories);
  const total = scopeCategory
    ? aggregateCategory(scopeCategory)
    : categories.reduce(
      (aggregate, category) => addStats(aggregate, aggregateCategory(category)),
      emptyStats()
    );
  const handleTaskToggle = async (categoryId, widgetId, taskId) => {
    const categoryWidgets = widgetsById[categoryId] || [];
    const nextWidgets = categoryWidgets.map(widget => widget.id === widgetId
      ? {
        ...widget,
        data: {
          ...widget.data,
          items: (widget.data?.items || []).map(task => task.id === taskId
            ? { ...task, completed: !task.completed }
            : task)
        }
      }
      : widget);
    if (!await onToggleTask(categoryId, widgetId, taskId)) return;
    setWidgetsById(current => ({ ...current, [categoryId]: nextWidgets }));
    setStatsById(current => ({ ...current, [categoryId]: summarizeWidgets(nextWidgets) }));
  };
  const handleHabitToggle = async (categoryId, widgetId, habitId) => {
    const categoryWidgets = widgetsById[categoryId] || [];
    const nextWidgets = categoryWidgets.map(widget => widget.id === widgetId
      ? {
        ...widget,
        data: {
          ...widget.data,
          habits: (widget.data?.habits || []).map(habit => habit.id === habitId
            ? toggleHabitCompletion(habit)
            : habit)
        }
      }
      : widget);
    if (!await onToggleHabit(categoryId, widgetId, habitId)) return;
    setWidgetsById(current => ({ ...current, [categoryId]: nextWidgets }));
    setStatsById(current => ({ ...current, [categoryId]: summarizeWidgets(nextWidgets) }));
  };
  const cardClass = theme === 'dark'
    ? 'bg-gray-900 border-gray-700'
    : 'bg-white/80 border-amber-200';

  return (
    <div className="h-full overflow-y-auto p-5 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-7">
          <p className="text-sm font-bold uppercase tracking-widest text-blue-500">
            {scopeCategory ? 'major category' : 'your overview'}
          </p>
          <h1 className="text-3xl md:text-4xl font-black mt-1">
            {scopeCategory ? `${scopeCategory.name} overview` : 'dashboard'}
          </h1>
          <p className={`mt-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
            {scopeCategory
              ? `Progress across ${scopeCategory.name} and its subcategories.`
              : 'A full-year activity view and a task list for every part of your life.'}
          </p>
        </div>

        {scopeCategory && <section className="mb-4">
          <h2 className="sr-only">Progress at a glance</h2>
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-3">
            <ProgressMetric icon={Target} label="goals reached" completed={total.completedGoals} total={total.goals} theme={theme} />
            <ProgressMetric icon={CircleCheck} label="tasks done" completed={total.completedTasks} total={total.tasks} theme={theme} />
            <ProgressMetric icon={Flag} label="milestones complete" completed={total.completedMilestones} total={total.milestones} theme={theme} />
          </div>
          <div className="flex flex-wrap gap-2 mt-3">
            <CountPill icon={FolderOpen} label="widgets" value={total.widgets} theme={theme} />
            <CountPill icon={NotebookPen} label="journal entries" value={total.journalEntries} theme={theme} />
            <CountPill icon={CalendarDays} label="days marked" value={total.markedDays} theme={theme} />
            <CountPill icon={Bookmark} label="resources" value={total.bookmarks} theme={theme} />
            <CountPill icon={Sparkles} label="active focus" value={total.focusAreas} theme={theme} />
            <CountPill icon={Flame} label="habits tracked" value={total.habits} theme={theme} />
            <CountPill icon={CheckCircle2} label="habit check-ins" value={total.habitCheckIns} theme={theme} />
            <CountPill icon={FolderOpen} label="projects" value={total.projects} theme={theme} />
            <CountPill icon={Smile} label="mood check-ins" value={total.moodCheckIns} theme={theme} />
          </div>
        </section>}

        {!isLoading && <ActivityHeatmap activityByDate={total.activityByDate} theme={theme} />}

        {!isLoading && (
          <DashboardCalendar
            categories={calendarCategories}
            widgetsById={widgetsById}
            theme={theme}
          />
        )}

        {isLoading ? (
          <p className="text-center py-12 text-gray-500">loading your stats...</p>
        ) : !scopeCategory ? (
          <HomeTaskBoard
            categories={categories}
            widgetsById={widgetsById}
            onToggleTask={handleTaskToggle}
            onToggleHabit={handleHabitToggle}
            onSelectCategory={onSelectCategory}
            onSelectSubcategory={onSelectSubcategory}
            theme={theme}
          />
        ) : categories.length === 0 ? (
          <div className={`rounded-xl border-2 p-8 text-center ${cardClass}`}>
            <p className="font-bold mb-4">Add a major category to start organizing your widgets.</p>
          </div>
        ) : scopeCategory ? (
          <div className="space-y-5">
            <section className={`rounded-xl border-2 p-5 md:p-6 ${cardClass}`}>
              <button
                type="button"
                onClick={() => toggleSubcategories(scopeCategory.id)}
                aria-expanded={!collapsedSubcategories.has(scopeCategory.id)}
                className="w-full flex items-center justify-between gap-3 mb-4 text-left"
              >
                <span className="flex items-center gap-2 text-xl font-black">
                  {collapsedSubcategories.has(scopeCategory.id)
                    ? <ChevronRight size={20} />
                    : <ChevronDown size={20} />}
                  subcategories
                </span>
                <span className="text-sm font-bold text-gray-500">{scopeCategory.subcategories.length}</span>
              </button>
              {scopeCategory.subcategories.length > 0 ? (
                <div className={`grid min-w-0 md:grid-cols-2 gap-3 ${collapsedSubcategories.has(scopeCategory.id) ? 'hidden' : ''}`}>
                  {scopeCategory.subcategories.map(subcategory => (
                    <SubcategoryCard
                      key={subcategory.id}
                      subcategory={subcategory}
                      stats={statsById[subcategory.id] || emptyStats()}
                      theme={theme}
                      onSelect={() => onSelectSubcategory(subcategory.id)}
                    />
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">
                  No subcategories yet. Add one from the category navigation.
                </p>
              )}
            </section>

            <section className={`rounded-xl border-2 p-5 md:p-6 ${cardClass}`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-black">widgets in {scopeCategory.name}</h2>
                  <p className="text-sm text-gray-500 mt-1">
                    {statsById[scopeCategory.id]?.widgets || 0} widgets directly in this major category
                  </p>
                </div>
                <button
                  onClick={() => onOpenCategoryWidgets(scopeCategory.id)}
                  className={`px-4 py-2.5 rounded-lg border-2 font-bold transition-colors ${
                    theme === 'dark'
                      ? 'bg-blue-600 border-blue-400 text-white hover:bg-blue-500'
                      : 'bg-blue-100 border-blue-300 text-blue-900 hover:bg-blue-200'
                  }`}
                >
                  {statsById[scopeCategory.id]?.widgets ? 'open category widgets' : 'add category widgets'}
                </button>
              </div>
            </section>
          </div>
        ) : (
          <div className="space-y-5">
            {categories.map(category => {
              const stats = aggregateCategory(category);
              const subcategoriesCollapsed = collapsedSubcategories.has(category.id);
              return (
                <section key={category.id} className={`min-w-0 rounded-xl border-2 p-5 md:p-6 ${cardClass}`}>
                  <div className="flex items-center justify-between gap-3">
                    <button
                      onClick={() => onSelectCategory(category.id)}
                      className="text-left text-xl md:text-2xl font-black hover:text-blue-500 transition-colors"
                    >
                      {category.name}
                    </button>
                    {category.subcategories.length > 0 && (
                      <button
                        type="button"
                        onClick={() => toggleSubcategories(category.id)}
                        aria-expanded={!subcategoriesCollapsed}
                        aria-label={`${subcategoriesCollapsed ? 'Show' : 'Hide'} ${category.name} subcategories`}
                        className="flex items-center gap-1 px-2 py-1 rounded-lg text-sm font-bold text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-800"
                      >
                        {subcategoriesCollapsed ? <ChevronRight size={18} /> : <ChevronDown size={18} />}
                        {category.subcategories.length}
                      </button>
                    )}
                  </div>
                  <CategoryStats stats={stats} theme={theme} />

                  {category.subcategories.length > 0 && !subcategoriesCollapsed && (
                    <div className="mt-5 grid min-w-0 md:grid-cols-2 gap-3">
                      {category.subcategories.map(subcategory => (
                        <SubcategoryCard
                          key={subcategory.id}
                          subcategory={subcategory}
                          stats={statsById[subcategory.id] || emptyStats()}
                          theme={theme}
                          onSelect={() => onSelectSubcategory(subcategory.id)}
                        />
                      ))}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
};
