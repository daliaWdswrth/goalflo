import React from 'react';
import { getHabitMetrics, toggleHabitCompletion } from '../../utils/habitUtils';
import { getLocalDateKey } from '../../utils/dateUtils';

export const HabitTrackerPreview = ({ data, theme, onUpdate }) => {
  const habits = data.habits || [];
  const todayKey = getLocalDateKey();
  const toggleHabit = habitId => {
    onUpdate?.({
      ...data,
      habits: habits.map(habit => habit.id === habitId
        ? toggleHabitCompletion(habit)
        : habit)
    });
  };

  if (habits.length === 0) {
    return <div className="text-sm italic text-gray-500">no habits yet</div>;
  }

  return (
    <div className="space-y-2.5">
      {habits.slice(0, 3).map(habit => {
        const metrics = getHabitMetrics(habit);
        const isDoneToday = (habit.completedDates || []).includes(todayKey);
        return (
          <div key={habit.id} className={`min-w-0 rounded-lg border px-2.5 py-2 ${theme === 'dark' ? 'border-orange-900 bg-orange-950/30' : 'border-orange-200/70 bg-orange-50/70'}`}>
            <div className="flex items-center justify-between gap-2 text-sm">
              <label
                className="flex min-w-0 items-center gap-2"
                onClick={event => event.stopPropagation()}
              >
                <input
                  type="checkbox"
                  checked={isDoneToday}
                  disabled={!onUpdate}
                  onClick={event => event.stopPropagation()}
                  onChange={event => {
                    event.stopPropagation();
                    toggleHabit(habit.id);
                  }}
                  aria-label={`${isDoneToday ? 'Mark habit incomplete' : 'Mark habit complete'}: ${habit.name}`}
                  className="h-4 w-4 flex-shrink-0 cursor-pointer accent-orange-600 disabled:cursor-default"
                />
                <span className="truncate font-semibold">{habit.name}</span>
              </label>
              <span className={`flex-shrink-0 text-xs font-bold ${theme === 'dark' ? 'text-orange-200' : 'text-orange-800'}`}>
                {metrics.completed}/{metrics.target || '—'}
              </span>
            </div>
            <p className="mt-1 truncate text-xs text-gray-600">{metrics.scheduleLabel} · {metrics.periodLabel}</p>
          </div>
        );
      })}
      {habits.length > 3 && (
        <p className="text-xs italic text-gray-500">+{habits.length - 3} more habits</p>
      )}
    </div>
  );
};
