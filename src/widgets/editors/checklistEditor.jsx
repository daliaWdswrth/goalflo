import React from 'react';
import { useState } from 'react';
import { formatDateKey } from '../../utils/dateUtils';
import { createId } from '../../utils/idUtils';

export const ChecklistEditor = ({ data, onUpdate, theme, inputClass }) => {
  const [newItem, setNewItem] = useState('');
  const [newDueDate, setNewDueDate] = useState('');
  const [showCompleted, setShowCompleted] = useState(false);

  const addItem = () => {
    if (newItem.trim()) {
      const items = [
        ...(data.items || []),
        { id: createId(), text: newItem.trim(), completed: false, ...(newDueDate ? { dueDate: newDueDate } : {}) }
      ];
      onUpdate({ ...data, items });
      setNewItem('');
      setNewDueDate('');
    }
  };

  const toggleItem = (id) => {
    const items = allItems.map(item =>
      item.id === id ? { ...item, completed: !item.completed } : item
    );
    onUpdate({ ...data, items });
  };

  const deleteItem = (id) => {
    const items = allItems.filter(item => item.id !== id);
    onUpdate({ ...data, items });
  };

  const updateDueDate = (id, dueDate) => {
    const items = allItems.map(item => {
      if (item.id !== id) return item;
      const updatedItem = { ...item };
      if (dueDate) updatedItem.dueDate = dueDate;
      else delete updatedItem.dueDate;
      return updatedItem;
    });
    onUpdate({ ...data, items });
  };

  const deleteAllCompleted = () => {
    const items = allItems.filter(item => !item.completed);
    onUpdate({ ...data, items });
    setShowCompleted(false);
  };

  const allItems = data.items || [];
  const uncompletedItems = allItems.filter(i => !i.completed);
  const completedItems = allItems.filter(i => i.completed);

  return (
    <div className="space-y-4">
      <div className={`grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_auto] gap-2 p-3 rounded-lg border-2 ${theme === 'dark' ? 'border-gray-600 bg-gray-800' : 'border-gray-200 bg-white'}`}>
        <input
          type="text"
          value={newItem}
          onChange={(e) => setNewItem(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addItem()}
          placeholder="add a new task..."
          className={`px-4 py-2.5 rounded-lg border-2 ${inputClass} min-w-0`}
        />
        <div className="flex gap-2">
          <label className="flex-1 min-w-0 text-xs font-semibold text-gray-500">
            due date (optional)
            <input
              type="date"
              value={newDueDate}
              onChange={event => setNewDueDate(event.target.value)}
              className={`block w-full mt-1 px-2 py-2 rounded-lg border-2 text-sm ${inputClass}`}
            />
          </label>
          <button
            onClick={addItem}
            className="self-end px-5 py-2.5 bg-pink-300 text-pink-900 rounded-lg border-2 border-pink-400 font-bold hover:bg-pink-400 transition-all flex-shrink-0"
          >
            add
          </button>
        </div>
      </div>

      {/* Active Tasks */}
      <div>
        <h4 className="font-bold mb-2 text-sm">active tasks</h4>
        <div className="space-y-2">
          {uncompletedItems.map(item => (
            <div
              key={item.id}
              className={`flex items-start gap-3 p-3 rounded-lg border-2 transition-all ${
                theme === 'dark' ? 'bg-gray-800/50 border-gray-700' : 'bg-white border-gray-200'
              }`}
            >
              <input
                type="checkbox"
                checked={item.completed}
                onChange={() => toggleItem(item.id)}
                className="w-5 h-5 rounded cursor-pointer mt-0.5 flex-shrink-0"
              />
              <span className="flex-1 break-words overflow-wrap-anywhere word-break">
                {item.text}
              </span>
              <label className="text-xs text-gray-500 flex flex-col gap-1">
                due
                <input
                  type="date"
                  value={item.dueDate || ''}
                  onChange={event => updateDueDate(item.id, event.target.value)}
                  aria-label={`Due date for ${item.text}`}
                  className={`max-w-36 px-2 py-1 rounded border ${theme === 'dark' ? 'bg-gray-800 border-gray-500 text-white' : 'bg-white border-gray-300'}`}
                />
              </label>
              <button
                onClick={() => deleteItem(item.id)}
                className="text-red-500 hover:text-red-600 transition-colors font-bold text-lg flex-shrink-0"
              >
                ×
              </button>
            </div>
          ))}
          {uncompletedItems.length === 0 && (
            <div className="text-gray-400 text-sm italic text-center py-4">no active tasks</div>
          )}
        </div>
      </div>

      {/* Completed Tasks Section */}
      {completedItems.length > 0 && (
        <div>
          <div className="flex justify-between items-center mb-2 gap-2">
            <button
              onClick={() => setShowCompleted(!showCompleted)}
              className={`flex-1 py-2 rounded-lg border-2 font-bold transition-all ${
                theme === 'dark' 
                  ? 'bg-gray-700 border-gray-600 hover:bg-gray-600' 
                  : 'bg-gray-100 border-gray-300 hover:bg-gray-200'
              }`}
            >
              {showCompleted ? '↑ hide' : '↓ show'} completed tasks ({completedItems.length})
            </button>
            {showCompleted && (
              <button
                onClick={deleteAllCompleted}
                className="px-4 py-2 bg-red-300 text-red-900 rounded-lg border-2 border-red-400 font-bold hover:bg-red-400 transition-all flex-shrink-0"
              >
                clear all
              </button>
            )}
          </div>
          
          {showCompleted && (
            <div className="space-y-2">
              {completedItems.map(item => (
                <div
                  key={item.id}
                  className={`flex items-start gap-3 p-3 rounded-lg border-2 transition-all ${
                    theme === 'dark' ? 'bg-gray-800/50 border-gray-700' : 'bg-white border-gray-200'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={item.completed}
                    onChange={() => toggleItem(item.id)}
                    className="w-5 h-5 rounded cursor-pointer mt-0.5 flex-shrink-0"
                  />
                  <span className="flex-1 line-through text-gray-500 break-words overflow-wrap-anywhere word-break">
                    {item.text}
                  </span>
                  {item.dueDate && (
                    <span className="text-xs text-gray-500 flex-shrink-0">due {formatDateKey(item.dueDate)}</span>
                  )}
                  <button
                    onClick={() => deleteItem(item.id)}
                    className="text-red-500 hover:text-red-600 transition-colors font-bold text-lg flex-shrink-0"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};