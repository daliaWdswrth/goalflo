import React from 'react';
import { formatDateKey, getLocalDateKey } from '../../utils/dateUtils';

const MOODS = [
  { value: 'great', emoji: '😄', label: 'great' },
  { value: 'good', emoji: '🙂', label: 'good' },
  { value: 'okay', emoji: '😐', label: 'okay' },
  { value: 'low', emoji: '😕', label: 'low' },
  { value: 'rough', emoji: '😞', label: 'rough' }
];

export const MoodTrackerEditor = ({ data, theme, inputClass, onUpdate }) => {
  const entries = data.entries || [];
  const todayKey = getLocalDateKey();
  const todayEntry = entries.find(entry => entry.date === todayKey);
  const orderedEntries = [...entries].sort((left, right) => right.date.localeCompare(left.date));

  const updateToday = (changes) => {
    const currentEntry = todayEntry || {
      date: todayKey,
      mood: 'okay',
      energy: 3,
      note: ''
    };
    const updatedEntry = { ...currentEntry, ...changes };
    const nextEntries = todayEntry
      ? entries.map(entry => entry.date === todayKey ? updatedEntry : entry)
      : [updatedEntry, ...entries];
    onUpdate({ ...data, entries: nextEntries });
  };

  const moodFor = (value) => MOODS.find(mood => mood.value === value);

  return (
    <div className="space-y-5">
      <section className={`p-4 rounded-xl border-2 ${theme === 'dark' ? 'bg-gray-800/50 border-gray-700' : 'bg-rose-50 border-rose-200'}`}>
        <h4 className="font-bold">today's check-in</h4>
        <p className="text-sm text-gray-500 mt-1 mb-3">
          {todayEntry ? 'edit today’s mood and energy' : 'choose a mood to start today’s check-in'}
        </p>

        <div className="grid grid-cols-5 gap-2">
          {MOODS.map(mood => (
            <button
              key={mood.value}
              onClick={() => updateToday({ mood: mood.value })}
              aria-pressed={todayEntry?.mood === mood.value}
              className={`flex flex-col items-center gap-1 p-2 rounded-lg border-2 text-sm ${
                todayEntry?.mood === mood.value
                  ? 'bg-rose-200 border-rose-400'
                  : theme === 'dark' ? 'border-gray-600 hover:bg-gray-700' : 'border-gray-200 hover:bg-white'
              }`}
            >
              <span className="text-2xl">{mood.emoji}</span>
              <span>{mood.label}</span>
            </button>
          ))}
        </div>

        <label className="block font-semibold text-sm mt-4">
          energy: {todayEntry?.energy || 3}/5
          <input
            type="range"
            min="1"
            max="5"
            value={todayEntry?.energy || 3}
            onChange={event => updateToday({ energy: Number(event.target.value) })}
            className="w-full mt-2"
            aria-label="Today's energy level"
          />
        </label>

        <textarea
          value={todayEntry?.note || ''}
          onChange={event => updateToday({ note: event.target.value })}
          placeholder="optional note"
          rows="2"
          className={`w-full px-3 py-2 mt-3 rounded-lg border-2 resize-y ${inputClass}`}
          aria-label="Today's mood note"
        />
      </section>

      <section>
        <h4 className="font-bold mb-2">recent check-ins</h4>
        {orderedEntries.length === 0 ? (
          <p className="text-sm text-gray-500">your saved check-ins will appear here</p>
        ) : (
          <div className="space-y-2">
            {orderedEntries.slice(0, 7).map(entry => {
              const mood = moodFor(entry.mood);
              return (
                <div
                  key={entry.date}
                  className={`flex items-start gap-3 p-3 rounded-lg border-2 ${theme === 'dark' ? 'bg-gray-800/50 border-gray-700' : 'bg-white border-gray-200'}`}
                >
                  <span className="text-2xl" aria-hidden="true">{mood?.emoji || '🙂'}</span>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold">
                      {formatDateKey(entry.date)} · {mood?.label || 'mood'} · energy {entry.energy || 3}/5
                    </p>
                    {entry.note && <p className="text-sm text-gray-500 mt-1 whitespace-pre-wrap">{entry.note}</p>}
                  </div>
                  {entry.date !== todayKey && (
                    <button
                      onClick={() => onUpdate({ ...data, entries: entries.filter(item => item.date !== entry.date) })}
                      className="text-red-500 font-bold"
                      aria-label={`Delete mood check-in for ${formatDateKey(entry.date)}`}
                    >
                      ×
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
