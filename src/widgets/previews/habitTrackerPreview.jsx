import React from 'react';
import { getHabitMetrics } from '../../utils/habitUtils';
import { getLocalDateKey } from '../../utils/dateUtils';

export const HabitTrackerPreview = ({ data, theme }) => {
  const habits = data.habits || [];
  const todayKey = getLocalDateKey();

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
              <span className="truncate font-semibold">{habit.name}</span>
              <span className={`flex-shrink-0 text-xs font-bold ${theme === 'dark' ? 'text-orange-200' : 'text-orange-800'}`}>
                {isDoneToday ? '✓ ' : ''}{metrics.completed}/{metrics.target || '—'}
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
