import React, { useState } from 'react';
import { getLocalDateKey, formatDateKey } from '../../utils/dateUtils';
import { createId } from '../../utils/idUtils';
import { getHabitMetrics, getHabitSchedule } from '../../utils/habitUtils';

const WEEKDAYS = [
  { value: 1, label: 'Mon' },
  { value: 2, label: 'Tue' },
  { value: 3, label: 'Wed' },
  { value: 4, label: 'Thu' },
  { value: 5, label: 'Fri' },
  { value: 6, label: 'Sat' },
  { value: 0, label: 'Sun' }
];

const createEmptyForm = () => ({
  name: '',
  scheduleType: 'weeklyTarget',
  weeklyTarget: 5,
  weekdays: [1, 3, 5],
  interval: 2,
  intervalUnit: 'days',
  startDate: getLocalDateKey(),
  monthlyTarget: 8,
  monthlyDays: [1, 15]
});

export const HabitTrackerEditor = ({ data, theme, inputClass, onUpdate }) => {
  const [form, setForm] = useState(createEmptyForm);
  const [editingHabitId, setEditingHabitId] = useState(null);
  const habits = data.habits || [];
  const todayKey = getLocalDateKey();
  const updateForm = (updates) => setForm(current => ({ ...current, ...updates }));

  const resetForm = () => {
    setForm(createEmptyForm());
    setEditingHabitId(null);
  };

  const saveHabit = () => {
    if (!form.name.trim()) return;

    let schedule;
    switch (form.scheduleType) {
      case 'weekdays':
        schedule = { type: form.scheduleType, days: form.weekdays };
        break;
      case 'interval':
        schedule = {
          type: form.scheduleType,
          interval: Math.max(1, Math.min(365, Number(form.interval) || 1)),
          unit: form.intervalUnit,
          startDate: form.startDate || todayKey
        };
        break;
      case 'monthlyTarget':
        schedule = { type: form.scheduleType, target: Math.max(1, Math.min(31, Number(form.monthlyTarget) || 1)) };
        break;
      case 'monthlyDays':
        schedule = { type: form.scheduleType, days: form.monthlyDays };
        break;
      default:
        schedule = { type: 'weeklyTarget', target: Math.max(1, Math.min(7, Number(form.weeklyTarget) || 1)) };
    }

    if ((schedule.type === 'weekdays' || schedule.type === 'monthlyDays') && schedule.days.length === 0) return;

    if (editingHabitId) {
      onUpdate({
        ...data,
        habits: habits.map(habit => habit.id === editingHabitId
          ? {
            ...habit,
            name: form.name.trim(),
            schedule,
            weeklyTarget: schedule.type === 'weeklyTarget' ? schedule.target : habit.weeklyTarget
          }
          : habit)
      });
    } else {
      onUpdate({
        ...data,
        habits: [...habits, {
          id: createId(),
          name: form.name.trim(),
          schedule,
          weeklyTarget: schedule.type === 'weeklyTarget' ? schedule.target : 1,
          completedDates: []
        }]
      });
    }
    resetForm();
  };

  const startEditing = (habit) => {
    const schedule = getHabitSchedule(habit);
    setForm({
      ...createEmptyForm(),
      name: habit.name,
      scheduleType: schedule.type,
      weeklyTarget: schedule.target ?? habit.weeklyTarget ?? 5,
      weekdays: schedule.type === 'weekdays' ? schedule.days || [] : [1, 3, 5],
      interval: schedule.interval || 2,
      intervalUnit: schedule.unit || 'days',
      startDate: schedule.startDate || todayKey,
      monthlyTarget: schedule.target || 8,
      monthlyDays: schedule.type === 'monthlyDays' ? schedule.days || [] : [1, 15]
    });
    setEditingHabitId(habit.id);
  };

  const toggleToday = (habit) => {
    const completedDates = new Set(habit.completedDates || []);
    if (completedDates.has(todayKey)) completedDates.delete(todayKey);
    else completedDates.add(todayKey);
    onUpdate({
      ...data,
      habits: habits.map(current => current.id === habit.id
        ? { ...current, completedDates: [...completedDates].sort() }
        : current)
    });
  };

  const deleteHabit = (habitId) => {
    onUpdate({ ...data, habits: habits.filter(habit => habit.id !== habitId) });
    if (editingHabitId === habitId) resetForm();
  };

  const toggleDay = (field, day) => {
    const values = form[field];
    updateForm({
      [field]: values.includes(day)
        ? values.filter(value => value !== day)
        : [...values, day].sort((left, right) => left - right)
    });
  };

  const renderScheduleControls = () => {
    if (form.scheduleType === 'weekdays') {
      return (
        <fieldset>
          <legend className="mb-2 text-sm font-semibold">choose the days you plan to do this</legend>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
            {WEEKDAYS.map(day => (
              <label key={day.value} className={`flex cursor-pointer items-center justify-center gap-1 rounded-lg border-2 px-2 py-2 text-sm font-semibold ${form.weekdays.includes(day.value) ? 'border-orange-500 bg-orange-200 text-orange-950' : theme === 'dark' ? 'border-gray-600 bg-gray-800' : 'border-gray-300 bg-white'}`}>
                <input
                  type="checkbox"
                  checked={form.weekdays.includes(day.value)}
                  onChange={() => toggleDay('weekdays', day.value)}
                  className="sr-only"
                  aria-label={day.label}
                />
                {day.label}
              </label>
            ))}
          </div>
          {form.weekdays.length === 0 && <p role="alert" className="mt-1 text-xs text-red-500">Choose at least one weekday.</p>}
        </fieldset>
      );
    }

    if (form.scheduleType === 'interval') {
      return (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <label className="text-sm font-semibold">
            repeat every
            <input
              type="number"
              min="1"
              max="365"
              value={form.interval}
              onChange={event => updateForm({ interval: event.target.value })}
              className={`mt-1 w-full rounded-lg border-2 px-3 py-2 ${inputClass}`}
              aria-label="Repeat interval"
            />
          </label>
          <label className="text-sm font-semibold">
            interval unit
            <select
              value={form.intervalUnit}
              onChange={event => updateForm({ intervalUnit: event.target.value })}
              className={`mt-1 w-full rounded-lg border-2 px-3 py-2 ${inputClass}`}
              aria-label="Interval unit"
            >
              <option value="days">days</option>
              <option value="weeks">weeks</option>
            </select>
          </label>
          <label className="text-sm font-semibold">
            start date
            <input
              type="date"
              value={form.startDate}
              onChange={event => updateForm({ startDate: event.target.value })}
              className={`mt-1 w-full rounded-lg border-2 px-3 py-2 ${inputClass}`}
              aria-label="Repeat start date"
            />
          </label>
        </div>
      );
    }

    if (form.scheduleType === 'monthlyTarget') {
      return (
        <label className="block text-sm font-semibold">
          times per month
          <input
            type="number"
            min="1"
            max="31"
            value={form.monthlyTarget}
            onChange={event => updateForm({ monthlyTarget: event.target.value })}
            className={`mt-1 w-full max-w-36 rounded-lg border-2 px-3 py-2 ${inputClass}`}
            aria-label="Monthly habit target"
          />
        </label>
      );
    }

    if (form.scheduleType === 'monthlyDays') {
      return (
        <fieldset>
          <legend className="mb-2 text-sm font-semibold">choose dates in the month</legend>
          <div className="grid grid-cols-7 gap-1.5 sm:grid-cols-10">
            {Array.from({ length: 31 }, (_, index) => index + 1).map(day => (
              <label key={day} className={`flex cursor-pointer items-center justify-center rounded-lg border-2 py-1.5 text-xs font-bold ${form.monthlyDays.includes(day) ? 'border-orange-500 bg-orange-200 text-orange-950' : theme === 'dark' ? 'border-gray-600 bg-gray-800' : 'border-gray-300 bg-white'}`}>
                <input
                  type="checkbox"
                  checked={form.monthlyDays.includes(day)}
                  onChange={() => toggleDay('monthlyDays', day)}
                  className="sr-only"
                  aria-label={`Day ${day} of the month`}
                />
                {day}
              </label>
            ))}
          </div>
          <p className="mt-2 text-xs text-gray-500">Dates that do not occur in a month, such as the 31st in February, are skipped.</p>
          {form.monthlyDays.length === 0 && <p role="alert" className="mt-1 text-xs text-red-500">Choose at least one day of the month.</p>}
        </fieldset>
      );
    }

    return (
      <label className="block text-sm font-semibold">
        days per week
        <select
          value={form.weeklyTarget}
          onChange={event => updateForm({ weeklyTarget: Number(event.target.value) })}
          className={`mt-1 w-full max-w-36 rounded-lg border-2 px-3 py-2 ${inputClass}`}
          aria-label="Weekly habit target"
        >
          {[1, 2, 3, 4, 5, 6, 7].map(target => (
            <option key={target} value={target}>{target}</option>
          ))}
        </select>
      </label>
    );
  };

  return (
    <div className="space-y-4">
      <section className={`rounded-xl border-2 p-4 ${theme === 'dark' ? 'border-orange-800 bg-orange-950/25' : 'border-orange-200 bg-orange-50'}`}>
        <h3 className="mb-3 font-bold">{editingHabitId ? 'edit habit' : 'add a habit'}</h3>
        <div className="space-y-3">
          <label className="block text-sm font-semibold">
            habit name
            <input
              type="text"
              value={form.name}
              onChange={event => updateForm({ name: event.target.value })}
              onKeyDown={event => event.key === 'Enter' && saveHabit()}
              placeholder="e.g. morning walk"
              className={`mt-1 w-full rounded-lg border-2 px-4 py-2.5 ${inputClass}`}
              aria-label="Habit name"
            />
          </label>
          <label className="block text-sm font-semibold">
            schedule
            <select
              value={form.scheduleType}
              onChange={event => updateForm({ scheduleType: event.target.value })}
              className={`mt-1 w-full rounded-lg border-2 px-3 py-2 ${inputClass}`}
              aria-label="Habit schedule"
            >
              <option value="weeklyTarget">weekly goal</option>
              <option value="weekdays">specific weekdays</option>
              <option value="interval">repeat every N days or weeks</option>
              <option value="monthlyTarget">monthly target</option>
              <option value="monthlyDays">specific dates each month</option>
            </select>
          </label>
          <div className={`rounded-lg border p-3 ${theme === 'dark' ? 'border-orange-900 bg-gray-900/50' : 'border-orange-200 bg-white/80'}`}>
            {renderScheduleControls()}
          </div>
          <div className="flex justify-end gap-2">
            {editingHabitId && (
              <button type="button" onClick={resetForm} className={`rounded-lg border-2 px-4 py-2 font-bold ${theme === 'dark' ? 'border-gray-600' : 'border-gray-300'}`}>
                cancel
              </button>
            )}
            <button
              type="button"
              onClick={saveHabit}
              disabled={!form.name.trim() || ((form.scheduleType === 'weekdays' && !form.weekdays.length) || (form.scheduleType === 'monthlyDays' && !form.monthlyDays.length))}
              className="rounded-lg border-2 border-orange-500 bg-orange-500 px-5 py-2.5 font-bold text-white transition-colors hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {editingHabitId ? 'save habit' : 'add habit'}
            </button>
          </div>
        </div>
        <p className="mt-3 text-xs text-gray-600">Choose a schedule that feels realistic; you can change it whenever your routine changes.</p>
      </section>

      {habits.length === 0 ? (
        <p className="py-5 text-center text-gray-500">add a habit to start tracking your routine</p>
      ) : (
        <div className="space-y-3">
          {habits.map(habit => {
            const metrics = getHabitMetrics(habit);
            const completedToday = (habit.completedDates || []).includes(todayKey);
            const progress = metrics.target > 0 ? Math.min((metrics.completed / metrics.target) * 100, 100) : 0;
            return (
              <section key={habit.id} className={`rounded-xl border-2 p-4 ${theme === 'dark' ? 'border-orange-900 bg-gray-900/70' : 'border-orange-200 bg-white'}`}>
                <div className="flex items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <h4 className="break-words font-bold">{habit.name}</h4>
                    <p className={`mt-1 text-xs font-semibold ${theme === 'dark' ? 'text-orange-300' : 'text-orange-700'}`}>{metrics.scheduleLabel}</p>
                    <p className="mt-1 text-sm text-gray-600">
                      {metrics.completed}/{metrics.target || '—'} {metrics.periodLabel} · {metrics.streak} {metrics.streakLabel}{metrics.streak === 1 ? '' : 's'} streak
                    </p>
                    {metrics.nextDueDate && (
                      <p className="mt-1 text-xs text-gray-500">
                        next due {formatDateKey(metrics.nextDueDate)}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-shrink-0 gap-2">
                    <button type="button" onClick={() => startEditing(habit)} className={`rounded border-2 px-2.5 py-1 text-sm font-bold ${theme === 'dark' ? 'border-orange-800 hover:bg-orange-950' : 'border-orange-300 hover:bg-orange-50'}`}>
                      edit
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteHabit(habit.id)}
                      className="text-lg font-bold text-red-500"
                      aria-label={`Delete ${habit.name}`}
                    >
                      ×
                    </button>
                  </div>
                </div>
                <div className={`my-3 h-2.5 w-full rounded-full ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'}`}>
                  <div className="h-full rounded-full bg-orange-400 transition-all" style={{ width: `${progress}%` }} />
                </div>
                <button
                  type="button"
                  onClick={() => toggleToday(habit)}
                  aria-pressed={completedToday}
                  className={`w-full rounded-lg border-2 py-2 font-bold ${completedToday ? 'border-green-300 bg-green-200 text-green-900' : theme === 'dark' ? 'border-gray-600 hover:bg-gray-800' : 'border-gray-300 hover:bg-gray-100'}`}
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
