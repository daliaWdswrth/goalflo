import React from 'react';
import { formatDateKey, getLocalDateKey } from '../../utils/dateUtils';

const MOOD_EMOJIS = {
  great: '😄',
  good: '🙂',
  okay: '😐',
  low: '😕',
  rough: '😞'
};

export const MoodTrackerPreview = ({ data }) => {
  const entries = [...(data.entries || [])].sort((left, right) => right.date.localeCompare(left.date));
  const latestEntry = entries[0];
  if (!latestEntry) {
    return <div className="text-gray-400 text-sm italic">no check-ins yet</div>;
  }

  return (
    <div className="flex items-start gap-3">
      <span className="text-3xl" aria-hidden="true">{MOOD_EMOJIS[latestEntry.mood] || '🙂'}</span>
      <div className="min-w-0">
        <p className="font-semibold capitalize">{latestEntry.mood} · energy {latestEntry.energy || 3}/5</p>
        <p className="text-xs text-gray-500">{formatDateKey(latestEntry.date)}{latestEntry.date === getLocalDateKey() ? ' · today' : ''}</p>
        {latestEntry.note && <p className="text-sm text-gray-500 mt-1 line-clamp-2">{latestEntry.note}</p>}
      </div>
    </div>
  );
};
