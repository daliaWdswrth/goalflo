import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export const CalendarPreview = ({ data, theme }) => {
  const [currentMonth, setCurrentMonth] = useState(() => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();

  const changeMonth = (offset) => {
    setCurrentMonth(current => new Date(current.getFullYear(), current.getMonth() + offset, 1));
  };
  
  const days = [];
  for (let i = 0; i < firstDay; i++) {
    days.push(<div key={`empty-${i}`} />);
  }
  
  for (let day = 1; day <= daysInMonth; day++) {
    const dateKey = `${year}-${month}-${day}`;
    const dayData = data.markedDates?.[dateKey];
    const isMarked = !!dayData;
    const dateLabel = new Date(year, month, day).toLocaleDateString(undefined, {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
    days.push(
      <div
        key={day}
        role="img"
        aria-label={`${dateLabel}${dayData?.emoji ? `, ${dayData.emoji}` : ''}${dayData?.note ? ', has a note' : ''}`}
        title={`${dateLabel}${dayData?.note ? ' · has a note' : ''}`}
        className={`aspect-square rounded flex items-center justify-center text-[10px] sm:text-xs font-bold transition-all border-2 relative ${
          isMarked 
            ? 'bg-blue-300 text-blue-900 border-blue-400' 
            : theme === 'dark' ? 'text-gray-400 border-gray-700' : 'text-gray-600 border-gray-300'
        } ${dayData?.note ? 'border-b-4 border-b-amber-500' : ''}`}
      >
        {dayData?.emoji ? (
          <span className="text-base sm:text-lg">{dayData.emoji}</span>
        ) : (
          day
        )}
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-1 mb-1 sm:mb-2">
        <button
          type="button"
          aria-label="Previous month"
          onClick={event => {
            event.stopPropagation();
            changeMonth(-1);
          }}
          className={`p-1 rounded border transition-colors ${
            theme === 'dark'
              ? 'border-gray-600 text-gray-300 hover:bg-gray-700'
              : 'border-gray-300 text-gray-700 hover:bg-gray-100'
          }`}
        >
          <ChevronLeft size={14} />
        </button>
        <h4 className="min-w-0 text-center text-[10px] sm:text-xs font-bold">
          {currentMonth.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
        </h4>
        <button
          type="button"
          aria-label="Next month"
          onClick={event => {
            event.stopPropagation();
            changeMonth(1);
          }}
          className={`p-1 rounded border transition-colors ${
            theme === 'dark'
              ? 'border-gray-600 text-gray-300 hover:bg-gray-700'
              : 'border-gray-300 text-gray-700 hover:bg-gray-100'
          }`}
        >
          <ChevronRight size={14} />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-0.5 sm:gap-1 mb-1 sm:mb-2">
        {['su', 'mo', 'tu', 'we', 'th', 'fr', 'sa'].map((d, i) => (
          <div key={i} className="text-center font-bold text-gray-500 text-[9px] sm:text-xs">{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-0.5 sm:gap-1">
        {days}
      </div>
      <div className="flex items-center justify-end gap-1 mt-1 text-[9px] text-gray-500">
        <span className="h-1 w-3 rounded-sm bg-amber-500" aria-hidden="true" />
        <span>has note</span>
      </div>
    </div>
  );
};