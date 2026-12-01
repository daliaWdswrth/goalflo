import React, { useState } from 'react';
import { getLocalDateKey, getWeekDateKeys, getWeeklyStreak } from '../../utils/dateUtils';
import { createId } from '../../utils/idUtils';

export const HabitTrackerEditor = ({ data, theme, inputClass, onUpdate }) => {
  const [newHabitName, setNewHabitName] = useState('');
  const [newWeeklyTarget, setNewWeeklyTarget] = useState(5);
  const habits = data.habits || [];
  const todayKey = getLocalDateKey();
  const currentWeekDates = getWeekDateKeys();

  const addHabit = () => {
    if (!newHabitName.trim()) return;
    const newHabit = {
      id: createId(),
      name: newHabitName.trim(),
      weeklyTarget: newWeeklyTarget,
      completedDates: []
    };
    onUpdate({ ...data, habits: [...habits, newHabit] });
    setNewHabitName('');
    setNewWeeklyTarget(5);
  };

  const updateHabit = (habitId, update) => {
    onUpdate({
      ...data,
      habits: habits.map(habit => habit.id === habitId ? update(habit) : habit)
    });
  };

  const toggleToday = (habit) => {
    const completedDates = new Set(habit.completedDates || []);
    if (completedDates.has(todayKey)) completedDates.delete(todayKey);
    else completedDates.add(todayKey);
    updateHabit(habit.id, current => ({
      ...current,
      completedDates: [...completedDates].sort()
    }));
  };

  const deleteHabit = (habitId) => {
    onUpdate({ ...data, habits: habits.filter(habit => habit.id !== habitId) });
  };

  return (
    <div className="space-y-4">
      <div className={`p-4 rounded-xl border-2 ${theme === 'dark' ? 'bg-gray-800/50 border-gray-700' : 'bg-orange-50 border-orange-200'}`}>
        <h4 className="font-bold mb-3">add a habit</h4>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={newHabitName}
            onChange={event => setNewHabitName(event.target.value)}
            onKeyDown={event => event.key === 'Enter' && addHabit()}
            placeholder="e.g. morning walk"
            className={`flex-1 min-w-0 px-4 py-2.5 rounded-lg border-2 ${inputClass}`}
            aria-label="Habit name"
          />
          <label className="flex items-center gap-2 text-sm font-semibold">
            <span>days per week</span>
            <select
              value={newWeeklyTarget}
              onChange={event => setNewWeeklyTarget(Number(event.target.value))}
              className={`px-2 py-2 rounded-lg border-2 ${inputClass}`}
              aria-label="Weekly habit target"
            >
              {[1, 2, 3, 4, 5, 6, 7].map(target => (
                <option key={target} value={target}>{target}</option>
              ))}
            </select>
          </label>
          <button
            onClick={addHabit}
            className="px-5 py-2.5 bg-orange-300 text-orange-900 rounded-lg border-2 border-orange-400 font-bold hover:bg-orange-400"
          >
            add
          </button>
        </div>
        <p className="text-xs text-gray-500 mt-2">
          weeks run Monday–Sunday; streaks count consecutive weeks meeting the target
        </p>
      </div>

      {habits.length === 0 ? (
        <p className="text-center text-gray-500 py-5">add a habit to start building a streak</p>
      ) : (
        <div className="space-y-3">
          {habits.map(habit => {
            const completedDates = habit.completedDates || [];
            const weeklyTarget = Math.min(7, Math.max(1, Number(habit.weeklyTarget) || 1));
            const completedThisWeek = completedDates.filter(date => currentWeekDates.has(date)).length;
            const completedToday = completedDates.includes(todayKey);
            const streak = getWeeklyStreak(completedDates, weeklyTarget);

            return (
              <section
                key={habit.id}
                className={`p-4 rounded-xl border-2 ${theme === 'dark' ? 'bg-gray-800/50 border-gray-700' : 'bg-white border-gray-200'}`}
              >
                <div className="flex items-start gap-3">
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold break-words">{habit.name}</h4>
                    <p className="text-sm text-gray-500 mt-1">
                      {completedThisWeek}/{weeklyTarget} days this week · {streak} week{streak === 1 ? '' : 's'} streak
                    </p>
                  </div>
                  <button
                    onClick={() => deleteHabit(habit.id)}
                    className="text-red-500 font-bold text-lg"
                    aria-label={`Delete ${habit.name}`}
                  >
                    ×
                  </button>
                </div>
                <div className={`w-full rounded-full h-2.5 my-3 ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'}`}>
                  <div
                    className="bg-orange-400 h-full rounded-full transition-all"
                    style={{ width: `${Math.min((completedThisWeek / weeklyTarget) * 100, 100)}%` }}
                  />
                </div>
                <button
                  onClick={() => toggleToday(habit)}
                  aria-pressed={completedToday}
                  className={`w-full py-2 rounded-lg border-2 font-bold ${
                    completedToday
                      ? 'bg-green-200 border-green-300 text-green-900'
                      : theme === 'dark' ? 'border-gray-600 hover:bg-gray-700' : 'border-gray-300 hover:bg-gray-100'
                  }`}
                >
                  {completedToday ? 'done today · undo' : 'mark done today'}
                </button>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
};
