import React from 'react';
import { formatDateKey } from '../../utils/dateUtils';

export const ChecklistPreview = ({ data, theme, onUpdate }) => {
  const allItems = data.items || [];
  const uncompletedItems = allItems.filter(i => !i.completed).slice(0, 5);
  const completedItems = allItems.filter(i => i.completed);
  const totalUncompleted = allItems.filter(i => !i.completed).length;
  const toggleItem = (itemId) => {
    onUpdate?.({
      ...data,
      items: allItems.map(item => item.id === itemId
        ? { ...item, completed: !item.completed }
        : item)
    });
  };
  
  if (allItems.length === 0) {
    return <div className="text-gray-400 text-sm italic">no tasks yet</div>;
  }

  return (
    <div className="space-y-2">
      {uncompletedItems.map(item => (
        <div key={item.id} className="flex items-start gap-2 min-w-0">
          <input
            type="checkbox"
            checked={false}
            disabled={!onUpdate}
            onClick={event => event.stopPropagation()}
            onChange={() => toggleItem(item.id)}
            aria-label={`Mark task complete: ${item.text}`}
            className="mt-0.5 h-5 w-5 flex-shrink-0 cursor-pointer accent-blue-600 disabled:cursor-default"
          />
          <span className="text-sm flex-1 break-words leading-relaxed overflow-wrap-anywhere word-break min-w-0" style={{ wordBreak: 'break-word' }}>
            {item.text}
            {item.dueDate && (
              <span className={`block text-[10px] font-semibold ${theme === 'dark' ? 'text-amber-200' : 'text-amber-800'}`}>
                due {formatDateKey(item.dueDate)}
              </span>
            )}
          </span>
        </div>
      ))}
      {totalUncompleted === 0 && (
        <div className="text-gray-400 text-sm italic">all tasks completed! 🎉</div>
      )}
      {totalUncompleted > 5 && (
        <p className="text-xs text-gray-500 italic">+{totalUncompleted - 5} more tasks</p>
      )}
      {completedItems.length > 0 && (
        <details className="pt-1">
          <summary className="cursor-pointer text-xs font-semibold text-gray-500">
            completed tasks ({completedItems.length})
          </summary>
          <div className="mt-2 space-y-2">
            {completedItems.map(item => (
              <div key={item.id} className="flex min-w-0 items-start gap-2">
                <input
                  type="checkbox"
                  checked
                  disabled={!onUpdate}
                  onClick={event => event.stopPropagation()}
                  onChange={() => toggleItem(item.id)}
                  aria-label={`Mark task incomplete: ${item.text}`}
                  className="mt-0.5 h-5 w-5 flex-shrink-0 cursor-pointer accent-blue-600 disabled:cursor-default"
                />
                <span className="min-w-0 flex-1 break-words text-sm leading-relaxed text-gray-500 line-through">
                  {item.text}
                  {item.dueDate && (
                    <span className="block text-[10px] font-semibold no-underline">
                      due {formatDateKey(item.dueDate)}
                    </span>
                  )}
                </span>
              </div>
            ))}
          </div>
        </details>
      )}
    </div>
  );
};