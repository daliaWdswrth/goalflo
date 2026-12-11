import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  ChevronDown,
  ChevronRight,
  GripVertical,
  Home,
  Plus,
  Settings,
  Trash2
} from 'lucide-react';
import { CATEGORY_COLORS } from '../utils/categoryUtils';

export const Sidebar = ({
  categories,
  activeCategory,
  isDashboard,
  isLegend,
  expandedCategories,
  setExpandedCategories,
  onSelectDashboard,
  onSelectLegend,
  onSelectMajor,
  onSelectSubcategory,
  addCategory,
  addSubcategory,
  deleteCategory,
  renameCategory,
  onReorderCategories,
  onReorderSubcategories,
  onMoveMajor,
  onMoveSubcategory,
  setShowSettings,
  theme,
  cardClass
}) => {
  const [draggedCategory, setDraggedCategory] = useState(null);
  const [dragOverCategory, setDragOverCategory] = useState(null);
  const [draggedSubcategory, setDraggedSubcategory] = useState(null);
  const [dragOverSubcategory, setDragOverSubcategory] = useState(null);
  const selectedClass = theme === 'dark'
    ? 'bg-blue-600 border-blue-400 text-white'
    : 'bg-yellow-200 border-yellow-300 text-gray-900';
  const idleClass = theme === 'dark'
    ? 'bg-gray-800 border-gray-600 text-gray-300'
    : 'bg-white border-gray-300 text-gray-700';
  const reorderButtonClass = `w-6 h-6 flex items-center justify-center rounded disabled:opacity-30 disabled:cursor-not-allowed ${
    theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-gray-200'
  }`;

  const toggleCategory = (id) => {
    setExpandedCategories(current => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectMajor = (id) => {
    onSelectMajor(id);
    setExpandedCategories(current => new Set(current).add(id));
  };

  const dropMajor = (event, targetId) => {
    event.preventDefault();
    if (!draggedCategory || draggedCategory === targetId) return;
    const reordered = [...categories];
    const from = reordered.findIndex(category => category.id === draggedCategory);
    const to = reordered.findIndex(category => category.id === targetId);
    if (from < 0 || to < 0) return;
    const [item] = reordered.splice(from, 1);
    reordered.splice(to, 0, item);
    onReorderCategories(reordered);
    setDraggedCategory(null);
    setDragOverCategory(null);
  };

  const dropSubcategory = (event, parentId, targetId) => {
    event.preventDefault();
    event.stopPropagation();
    if (!draggedSubcategory || draggedSubcategory === targetId) return;
    const parent = categories.find(category => category.id === parentId);
    if (!parent) return;
    const reordered = [...parent.subcategories];
    const from = reordered.findIndex(category => category.id === draggedSubcategory);
    const to = reordered.findIndex(category => category.id === targetId);
    if (from < 0 || to < 0) return;
    const [item] = reordered.splice(from, 1);
    reordered.splice(to, 0, item);
    onReorderSubcategories(parentId, reordered);
    setDraggedSubcategory(null);
    setDragOverSubcategory(null);
  };

  return (
    <div className={`w-72 ${cardClass} border-r-2 ${theme === 'dark' ? 'border-gray-700' : 'border-gray-300'} flex flex-col`}>
      <div className={`p-6 border-b-2 ${theme === 'dark' ? 'border-gray-700 bg-gray-800' : 'border-gray-300 bg-yellow-100'}`}>
        <h1 className={`text-3xl font-black tracking-tight ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
          goalflo
        </h1>
        <p className={`text-sm font-bold mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-700'}`}>
          track your progress! ⭐︎
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <button
          onClick={onSelectDashboard}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded border-2 font-bold text-sm mb-2 transition-colors ${
            isDashboard ? selectedClass : idleClass
          }`}
        >
          <Home size={18} />
          dashboard
        </button>
        <button
          onClick={onSelectLegend}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded border-2 font-bold text-sm mb-5 transition-colors ${
            isLegend ? selectedClass : idleClass
          }`}
        >
          <BookOpen size={18} />
          my guide
        </button>

        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-black text-gray-500 tracking-widest">categories</h2>
          <div className="flex gap-1">
            <button
              onClick={() => addCategory()}
              className="w-7 h-7 flex items-center justify-center text-blue-500 hover:bg-blue-100 dark:hover:bg-blue-900 rounded transition-colors"
              title="add major category"
              aria-label="Add major category"
            >
              <Plus size={19} />
            </button>
            <button
              onClick={deleteCategory}
              className="w-7 h-7 flex items-center justify-center text-red-500 hover:bg-red-100 dark:hover:bg-red-900 rounded transition-colors"
              title="delete category"
              aria-label="Delete category"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>

        <div className="space-y-2">
          {categories.map((category, index) => (
            <div
              key={category.id}
              onDragOver={(event) => {
                if (!draggedCategory) return;
                event.preventDefault();
                setDragOverCategory(category.id);
              }}
              onDrop={(event) => dropMajor(event, category.id)}
              className={`rounded-lg ${dragOverCategory === category.id ? 'ring-2 ring-blue-400' : ''}`}
            >
              <div className="flex items-center gap-0.5 group">
                <button
                  draggable
                  onDragStart={(event) => {
                    event.dataTransfer.effectAllowed = 'move';
                    setDraggedCategory(category.id);
                  }}
                  onDragEnd={() => {
                    setDraggedCategory(null);
                    setDragOverCategory(null);
                  }}
                  className={`w-6 h-8 flex items-center justify-center cursor-grab active:cursor-grabbing ${
                    draggedCategory === category.id ? 'opacity-40' : 'text-gray-400'
                  }`}
                  aria-label={`Drag ${category.name} to reorder`}
                  title="Drag to reorder"
                >
                  <GripVertical size={17} />
                </button>
                <button
                  onClick={() => selectMajor(category.id)}
                  onContextMenu={(event) => {
                    event.preventDefault();
                    renameCategory(category.id);
                  }}
                  className={`flex-1 min-w-0 text-left px-3 py-3 rounded border-2 transition-all font-bold text-sm ${
                    category.color && Object.hasOwn(CATEGORY_COLORS, category.color)
                      ? theme === 'dark' ? CATEGORY_COLORS[category.color].dark : CATEGORY_COLORS[category.color].light
                      : activeCategory === category.id && !isDashboard ? selectedClass : idleClass
                  } ${category.color && activeCategory === category.id && !isDashboard ? 'ring-2 ring-black/20 dark:ring-white/30' : ''}`}
                  title="Open overview • Right-click to edit its name, color, or emoji"
                >
                  <span className="block truncate">
                    {category.emoji && <span className="mr-2" aria-hidden="true">{category.emoji}</span>}
                    {category.name}
                  </span>
                </button>
                <div className="flex flex-col opacity-100 md:opacity-0 md:pointer-events-none md:group-hover:opacity-100 md:group-hover:pointer-events-auto md:group-focus-within:opacity-100 md:group-focus-within:pointer-events-auto transition-opacity">
                  <button
                    onClick={() => onMoveMajor(category.id, -1)}
                    disabled={index === 0}
                    className={reorderButtonClass}
                    aria-label={`Move ${category.name} up`}
                    title="Move up"
                  >
                    <ArrowUp size={14} />
                  </button>
                  <button
                    onClick={() => onMoveMajor(category.id, 1)}
                    disabled={index === categories.length - 1}
                    className={reorderButtonClass}
                    aria-label={`Move ${category.name} down`}
                    title="Move down"
                  >
                    <ArrowDown size={14} />
                  </button>
                </div>
                <button
                  onClick={() => addSubcategory(category.id)}
                  className="w-7 h-8 flex items-center justify-center text-blue-500 hover:bg-blue-100 dark:hover:bg-blue-900 rounded opacity-100 md:opacity-0 md:pointer-events-none md:group-hover:opacity-100 md:group-hover:pointer-events-auto md:group-focus-within:opacity-100 md:group-focus-within:pointer-events-auto transition-opacity"
                  title={`Add subcategory to ${category.name}`}
                  aria-label={`Add subcategory to ${category.name}`}
                >
                  <Plus size={16} />
                </button>
                {category.subcategories.length > 0 && (
                  <button
                    onClick={() => toggleCategory(category.id)}
                    aria-label={`${expandedCategories.has(category.id) ? 'Collapse' : 'Expand'} ${category.name}`}
                    aria-expanded={expandedCategories.has(category.id)}
                    className="w-7 h-8 flex items-center justify-center rounded hover:bg-gray-200 dark:hover:bg-gray-800"
                  >
                    {expandedCategories.has(category.id)
                      ? <ChevronDown size={17} />
                      : <ChevronRight size={17} />}
                  </button>
                )}
              </div>

              {expandedCategories.has(category.id) && category.subcategories.length > 0 && (
                <div className="ml-4 mt-2 pl-3 border-l-2 border-gray-300 dark:border-gray-700 space-y-1">
                  {category.subcategories.map((subcategory, subcategoryIndex) => (
                    <div
                      key={subcategory.id}
                      onDragOver={(event) => {
                        if (!draggedSubcategory) return;
                        event.preventDefault();
                        event.stopPropagation();
                        setDragOverSubcategory(subcategory.id);
                      }}
                      onDrop={(event) => dropSubcategory(event, category.id, subcategory.id)}
                      className={`flex items-center rounded group ${dragOverSubcategory === subcategory.id ? 'ring-2 ring-blue-400' : ''}`}
                    >
                      <button
                        draggable
                        onDragStart={(event) => {
                          event.stopPropagation();
                          event.dataTransfer.effectAllowed = 'move';
                          setDraggedSubcategory(subcategory.id);
                        }}
                        onDragEnd={() => {
                          setDraggedSubcategory(null);
                          setDragOverSubcategory(null);
                        }}
                        className="w-5 h-8 flex items-center justify-center cursor-grab active:cursor-grabbing text-gray-400"
                        aria-label={`Drag ${subcategory.name} to reorder`}
                        title="Drag to reorder"
                      >
                        <GripVertical size={15} />
                      </button>
                      <button
                        onClick={() => onSelectSubcategory(subcategory.id)}
                        onContextMenu={(event) => {
                          event.preventDefault();
                          renameCategory(subcategory.id);
                        }}
                        className={`flex-1 min-w-0 text-left px-3 py-2 rounded border-2 transition-colors font-semibold text-sm ${
                          subcategory.color && Object.hasOwn(CATEGORY_COLORS, subcategory.color)
                            ? theme === 'dark' ? CATEGORY_COLORS[subcategory.color].dark : CATEGORY_COLORS[subcategory.color].light
                            : activeCategory === subcategory.id && !isDashboard ? selectedClass : idleClass
                        } ${subcategory.color && activeCategory === subcategory.id && !isDashboard ? 'ring-2 ring-black/20 dark:ring-white/30' : ''}`}
                        title="Right-click to edit its name, color, or emoji"
                      >
                        <span className="block truncate">
                          {subcategory.emoji && <span className="mr-1.5" aria-hidden="true">{subcategory.emoji}</span>}
                          {subcategory.name}
                        </span>
                      </button>
                      <div className="flex flex-col opacity-100 md:opacity-0 md:pointer-events-none md:group-hover:opacity-100 md:group-hover:pointer-events-auto md:group-focus-within:opacity-100 md:group-focus-within:pointer-events-auto transition-opacity">
                        <button
                          onClick={() => onMoveSubcategory(category.id, subcategory.id, -1)}
                          disabled={subcategoryIndex === 0}
                          className={reorderButtonClass}
                          aria-label={`Move ${subcategory.name} up`}
                          title="Move up"
                        >
                          <ArrowUp size={14} />
                        </button>
                        <button
                          onClick={() => onMoveSubcategory(category.id, subcategory.id, 1)}
                          disabled={subcategoryIndex === category.subcategories.length - 1}
                          className={reorderButtonClass}
                          aria-label={`Move ${subcategory.name} down`}
                          title="Move down"
                        >
                          <ArrowDown size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <button
        onClick={() => setShowSettings(true)}
        className={`m-4 p-3 rounded border-2 transition-all flex items-center gap-3 font-bold text-sm ${
          theme === 'dark'
            ? 'bg-gray-800 border-gray-600 text-gray-300'
            : 'bg-white border-gray-300'
        }`}
      >
        <Settings size={20} />
        <span>settings</span>
      </button>
    </div>
  );
};
