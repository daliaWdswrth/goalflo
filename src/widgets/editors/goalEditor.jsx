import React, { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { createId } from '../../utils/idUtils';

const isGoalComplete = (goal) => Number(goal.target) > 0 && Number(goal.current) >= Number(goal.target);

const formatCompletionDate = (completedAt) => {
  if (!completedAt) return 'completion date not recorded';
  const date = new Date(completedAt);
  return Number.isNaN(date.getTime())
    ? 'completion date not recorded'
    : `completed ${date.toLocaleDateString()}`;
};

export const GoalMonitorEditor = ({ data, onUpdate, theme, inputClass }) => {
  const [newGoal, setNewGoal] = useState({ name: '', target: 100, current: 0, metricType: 'slider' });
  const [completedExpanded, setCompletedExpanded] = useState(false);
  const goals = data.goals || [];
  const activeGoals = goals.filter(goal => !isGoalComplete(goal));
  const completedGoals = goals.filter(isGoalComplete);

  const addGoal = () => {
    if (newGoal.name) {
      onUpdate({ ...data, goals: [...goals, { ...newGoal, id: createId() }] });
      setNewGoal({ name: '', target: 100, current: 0, metricType: 'slider' });
    }
  };

  const updateGoalProgress = (id, current) => {
    const goals = (data.goals || []).map(goal => {
      if (goal.id !== id) return goal;

      const wasComplete = isGoalComplete(goal);
      const updatedGoal = { ...goal, current: Number(current) };
      const isComplete = isGoalComplete(updatedGoal);

      if (isComplete && !wasComplete) {
        updatedGoal.completedAt = new Date().toISOString();
      } else if (!isComplete) {
        delete updatedGoal.completedAt;
      }

      return updatedGoal;
    });
    onUpdate({ ...data, goals });
  };

  const deleteGoal = (id) => {
    onUpdate({ ...data, goals: goals.filter(goal => goal.id !== id) });
  };

  const incrementGoal = (id) => {
    const goal = goals.find(item => item.id === id);
    if (goal) updateGoalProgress(id, Math.min(Number(goal.current) + 1, Number(goal.target)));
  };

  const decrementGoal = (id) => {
    const goal = goals.find(item => item.id === id);
    if (goal) updateGoalProgress(id, Math.max(Number(goal.current) - 1, 0));
  };

  const toggleCheckbox = (id) => {
    const goal = goals.find(item => item.id === id);
    if (goal) updateGoalProgress(id, isGoalComplete(goal) ? 0 : goal.target);
  };

  const renderGoal = (goal, isComplete = false) => {
    const metricType = goal.metricType || 'slider';
    const progress = Number(goal.target) > 0
      ? Math.min((Number(goal.current) / Number(goal.target)) * 100, 100)
      : 0;

    return (
      <div
        key={goal.id}
        className={`p-4 rounded-xl border-2 ${theme === 'dark' ? 'bg-gray-800/50 border-gray-700' : 'bg-white border-gray-200'}`}
      >
        <div className="flex justify-between items-start mb-3">
          <div className="flex-1 min-w-0 mr-2">
            <h4 className={`font-bold break-words ${isComplete ? 'line-through opacity-70' : ''}`}>{goal.name}</h4>
            <p className="text-sm text-gray-500 mt-1">{goal.current} / {goal.target}</p>
            {isComplete && (
              <p className="text-xs text-green-600 mt-1">{formatCompletionDate(goal.completedAt)}</p>
            )}
          </div>
          <button
            onClick={() => deleteGoal(goal.id)}
            className="text-red-500 hover:text-red-600 p-1 font-bold text-lg flex-shrink-0"
            aria-label={`Delete ${goal.name}`}
          >
            ×
          </button>
        </div>

        <div className={`w-full rounded-full h-3 mb-3 ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'}`}>
          <div
            className="bg-green-400 h-full rounded-full transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>

        {metricType === 'slider' && (
          <input
            type="range"
            min="0"
            max={goal.target}
            value={goal.current}
            onChange={(event) => updateGoalProgress(goal.id, event.target.value)}
            className="w-full"
            aria-label={`Progress for ${goal.name}`}
          />
        )}

        {metricType === 'counter' && (
          <div className="flex items-center justify-center gap-4">
            <button
              onClick={() => decrementGoal(goal.id)}
              className="w-12 h-12 rounded-lg border-2 border-green-400 bg-green-300 text-green-900 font-bold text-xl hover:bg-green-400 transition-all"
              aria-label={`Decrease ${goal.name}`}
            >
              −
            </button>
            <span className="text-2xl font-bold">{goal.current}</span>
            <button
              onClick={() => incrementGoal(goal.id)}
              className="w-12 h-12 rounded-lg border-2 border-green-400 bg-green-300 text-green-900 font-bold text-xl hover:bg-green-400 transition-all"
              aria-label={`Increase ${goal.name}`}
            >
              +
            </button>
          </div>
        )}

        {metricType === 'checkbox' && (
          <div className="flex items-center justify-center">
            <button
              onClick={() => toggleCheckbox(goal.id)}
              className={`w-16 h-16 rounded-lg border-4 transition-all ${
                isGoalComplete(goal)
                  ? 'bg-green-400 border-green-500'
                  : theme === 'dark' ? 'border-gray-600' : 'border-gray-300'
              }`}
              aria-label={`${isGoalComplete(goal) ? 'Mark incomplete' : 'Complete'} ${goal.name}`}
              aria-pressed={isGoalComplete(goal)}
            >
              {isGoalComplete(goal) && <span className="text-4xl">✓</span>}
            </button>
          </div>
        )}

        {metricType === 'manual' && (
          <input
            type="number"
            min="0"
            max={goal.target}
            value={goal.current}
            onChange={(event) => updateGoalProgress(goal.id, event.target.value)}
            className={`w-full px-4 py-2 rounded-lg border-2 text-center ${inputClass}`}
            aria-label={`Progress for ${goal.name}`}
          />
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className={`p-4 rounded-xl border-2 ${theme === 'dark' ? 'bg-gray-800/50 border-gray-700' : 'bg-gray-50 border-gray-200'}`}>
        <h4 className="font-bold mb-3">add new goal</h4>
        <div className="space-y-3">
          <input
            type="text"
            value={newGoal.name}
            onChange={(event) => setNewGoal({ ...newGoal, name: event.target.value })}
            placeholder="goal name"
            className={`w-full px-4 py-2.5 rounded-lg border-2 ${inputClass}`}
          />
          <div className="flex gap-3">
            <input
              type="number"
              value={newGoal.target}
              onChange={(event) => setNewGoal({ ...newGoal, target: Number(event.target.value) })}
              placeholder="target"
              className={`flex-1 px-4 py-2.5 rounded-lg border-2 ${inputClass}`}
              aria-label="Goal target"
            />
            <button
              onClick={addGoal}
              className="px-6 py-2.5 bg-green-300 text-green-900 rounded-lg border-2 border-green-400 font-bold hover:bg-green-400 transition-all"
            >
              add
            </button>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {activeGoals.map(goal => renderGoal(goal))}
      </div>

      {completedGoals.length > 0 && (
        <section className={`rounded-xl border-2 p-4 ${theme === 'dark' ? 'border-gray-700' : 'border-gray-200'}`}>
          <button
            type="button"
            onClick={() => setCompletedExpanded(current => !current)}
            aria-expanded={completedExpanded}
            className="w-full flex items-center justify-between font-bold text-left"
          >
            <span>completed goals ({completedGoals.length})</span>
            {completedExpanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
          </button>
          {completedExpanded && (
            <div className="space-y-4 mt-4">
              {completedGoals.map(goal => renderGoal(goal, true))}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
