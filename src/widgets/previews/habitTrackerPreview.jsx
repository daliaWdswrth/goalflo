import React from 'react';
import { getLocalDateKey, getWeekDateKeys, getWeeklyStreak } from '../../utils/dateUtils';

export const HabitTrackerPreview = ({ data }) => {
  const habits = data.habits || [];
  const todayKey = getLocalDateKey();
  const weekDates = getWeekDateKeys();

  if (habits.length === 0) {
    return <div className="text-gray-400 text-sm italic">no habits yet</div>;
  }

  return (
    <div className="space-y-2">
      {habits.slice(0, 3).map(habit => {
        const target = Math.min(7, Math.max(1, Number(habit.weeklyTarget) || 1));
        const completedDates = habit.completedDates || [];
        const completed = completedDates.filter(date => weekDates.has(date)).length;
        const isDoneToday = completedDates.includes(todayKey);
        const streak = getWeeklyStreak(completedDates, target);
        return (
          <div key={habit.id} className="flex items-center justify-between gap-2 text-sm">
            <span className="truncate font-medium">{habit.name}</span>
            <span className="flex-shrink-0 text-xs text-gray-500">
              {isDoneToday ? '✓ ' : ''}{completed}/{target} · {streak}w
            </span>
          </div>
        );
      })}
      {habits.length > 3 && (
        <p className="text-xs text-gray-500 italic">+{habits.length - 3} more habits</p>
      )}
    </div>
  );
};
