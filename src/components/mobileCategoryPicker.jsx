import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  GripVertical,
  BookOpen,
  Home
} from 'lucide-react';
import { CATEGORY_COLORS } from '../utils/categoryUtils';

export const MobileCategoryPicker = ({
  categories,
  activeCategory,
  activeCategoryDetails,
  isDashboard,
  isLegend,
  isMajorOverview,
  onSelectDashboard,
  onSelectLegend,
  onSelectMajor,
  onSelectSubcategory,
  onReorderCategories,
  onReorderSubcategories,
  onMoveMajor,
  onMoveSubcategory,
  theme
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [expandedCategories, setExpandedCategories] = useState(new Set());
  const [draggedCategory, setDraggedCategory] = useState(null);
  const [dragOverCategory, setDragOverCategory] = useState(null);
  const [draggedSubcategory, setDraggedSubcategory] = useState(null);
  const [dragOverSubcategory, setDragOverSubcategory] = useState(null);
  const cardClass = theme === 'dark'
    ? 'bg-gray-900 border-gray-700 text-white'
    : 'bg-white border-gray-300 text-gray-900';
  const selectedClass = theme === 'dark'
    ? 'bg-blue-900 border-blue-600'
    : 'bg-yellow-100 border-yellow-300';
  const currentLabel = isLegend
    ? 'my guide'
    : isDashboard
      ? 'dashboard'
    : activeCategoryDetails?.parentName
      ? `${activeCategoryDetails.emoji ? `${activeCategoryDetails.emoji} ` : ''}${activeCategoryDetails.parentName} / ${activeCategoryDetails.name}`
      : `${activeCategoryDetails?.emoji ? `${activeCategoryDetails.emoji} ` : ''}${activeCategoryDetails?.name || activeCategory}${isMajorOverview ? ' overview' : ' widgets'}`;
  const reorderButtonClass = `w-7 h-7 flex items-center justify-center rounded disabled:opacity-30 disabled:cursor-not-allowed ${
    theme === 'dark' ? 'hover:bg-gray-800' : 'hover:bg-gray-100'
  }`;

  const toggleCategory = (categoryId) => {
    setExpandedCategories(current => {
      const next = new Set(current);
      if (next.has(categoryId)) next.delete(categoryId);
      else next.add(categoryId);
      return next;
    });
  };

  const choose = (callback, id) => {
    callback(id);
    setIsOpen(false);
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
    <>
      <button
        onClick={() => setIsOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        className={`flex-1 min-w-0 flex items-center justify-between gap-2 px-4 py-2.5 rounded-lg border-2 font-bold ${cardClass}`}
      >
        <span className="truncate">{currentLabel}</span>
        <ChevronDown size={18} className="flex-shrink-0" />
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 flex items-end sm:items-center justify-center p-3"
          onClick={() => setIsOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Choose a category"
            className={`w-full max-w-md max-h-[80vh] overflow-y-auto rounded-2xl border-2 p-4 shadow-xl ${cardClass}`}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-black">go to</h2>
              <button
                onClick={() => setIsOpen(false)}
                className="px-3 py-1 rounded-lg border-2 text-sm font-bold"
              >
                close
              </button>
            </div>

            <button
              onClick={() => choose(onSelectDashboard)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg border-2 font-bold mb-3 ${
                isDashboard ? selectedClass : cardClass
              }`}
            >
              <Home size={18} />
              dashboard
            </button>
            <button
              onClick={() => choose(onSelectLegend)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg border-2 font-bold mb-3 ${
                isLegend ? selectedClass : cardClass
              }`}
            >
              <BookOpen size={18} />
              my guide
            </button>

            <div className="space-y-2">
              {categories.map((category, index) => {
                const isExpanded = expandedCategories.has(category.id);
                return (
                  <div
                    key={category.id}
                    onDragOver={(event) => {
                      if (!draggedCategory) return;
                      event.preventDefault();
                      setDragOverCategory(category.id);
                    }}
                    onDrop={(event) => dropMajor(event, category.id)}
                    className={`rounded-lg border-2 overflow-hidden ${cardClass} ${
                      dragOverCategory === category.id ? 'ring-2 ring-blue-400' : ''
                    }`}
                  >
                    <div className="flex items-center group">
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
                        className={`px-1 cursor-grab active:cursor-grabbing ${
                          draggedCategory === category.id ? 'opacity-40' : 'text-gray-400'
                        }`}
                        aria-label={`Drag ${category.name} to reorder`}
                        title="Drag to reorder"
                      >
                        <GripVertical size={18} />
                      </button>
                      <button
                        onClick={() => choose(onSelectMajor, category.id)}
                        className={`flex-1 min-w-0 text-left px-2 py-3 font-black ${
                          category.color && Object.hasOwn(CATEGORY_COLORS, category.color)
                            ? theme === 'dark' ? CATEGORY_COLORS[category.color].dark : CATEGORY_COLORS[category.color].light
                            : activeCategory === category.id && !isDashboard ? selectedClass : ''
                        } ${category.color && activeCategory === category.id && !isDashboard ? 'ring-2 ring-black/20 dark:ring-white/30' : ''}`}
                      >
                        <span className="truncate">
                          {category.emoji && <span className="mr-1.5" aria-hidden="true">{category.emoji}</span>}
                          {category.name}
                        </span>
                        <span className="ml-1 text-xs font-medium text-gray-500">major</span>
                      </button>
                      <div className="flex flex-col opacity-100 md:opacity-0 md:pointer-events-none md:group-hover:opacity-100 md:group-hover:pointer-events-auto md:group-focus-within:opacity-100 md:group-focus-within:pointer-events-auto transition-opacity">
                        <button
                          onClick={() => onMoveMajor(category.id, -1)}
                          disabled={index === 0}
                          className={reorderButtonClass}
                          aria-label={`Move ${category.name} up`}
                        >
                          <ArrowUp size={15} />
                        </button>
                        <button
                          onClick={() => onMoveMajor(category.id, 1)}
                          disabled={index === categories.length - 1}
                          className={reorderButtonClass}
                          aria-label={`Move ${category.name} down`}
                        >
                          <ArrowDown size={15} />
                        </button>
                      </div>
                      {category.subcategories.length > 0 && (
                        <button
                          onClick={() => toggleCategory(category.id)}
                          aria-label={`${isExpanded ? 'Collapse' : 'Expand'} ${category.name}`}
                          aria-expanded={isExpanded}
                          className="p-3"
                        >
                          {isExpanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                        </button>
                      )}
                    </div>

                    {isExpanded && category.subcategories.length > 0 && (
                      <div className="border-t border-gray-300 dark:border-gray-700 p-2 space-y-1">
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
                            className={`flex items-center rounded-lg group ${
                              dragOverSubcategory === subcategory.id ? 'ring-2 ring-blue-400' : ''
                            }`}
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
                              className="px-1 cursor-grab active:cursor-grabbing text-gray-400"
                              aria-label={`Drag ${subcategory.name} to reorder`}
                              title="Drag to reorder"
                            >
                              <GripVertical size={16} />
                            </button>
                            <button
                              onClick={() => choose(onSelectSubcategory, subcategory.id)}
                              className={`flex-1 min-w-0 text-left px-2 py-2.5 rounded-lg font-semibold ${
                                subcategory.color && Object.hasOwn(CATEGORY_COLORS, subcategory.color)
                                  ? theme === 'dark' ? CATEGORY_COLORS[subcategory.color].dark : CATEGORY_COLORS[subcategory.color].light
                                  : activeCategory === subcategory.id && !isMajorOverview && !isDashboard
                                    ? selectedClass
                                    : theme === 'dark' ? 'hover:bg-gray-800' : 'hover:bg-gray-100'
                              } ${subcategory.color && activeCategory === subcategory.id && !isMajorOverview && !isDashboard ? 'ring-2 ring-black/20 dark:ring-white/30' : ''}`}
                            >
                              <span className="truncate">
                                {subcategory.emoji && <span className="mr-1" aria-hidden="true">{subcategory.emoji}</span>}
                                {subcategory.name}
                              </span>
                              <span className="ml-1 text-xs font-medium text-gray-500">sub</span>
                            </button>
                            <div className="flex flex-col opacity-100 md:opacity-0 md:pointer-events-none md:group-hover:opacity-100 md:group-hover:pointer-events-auto md:group-focus-within:opacity-100 md:group-focus-within:pointer-events-auto transition-opacity">
                              <button
                                onClick={() => onMoveSubcategory(category.id, subcategory.id, -1)}
                                disabled={subcategoryIndex === 0}
                                className={reorderButtonClass}
                                aria-label={`Move ${subcategory.name} up`}
                              >
                                <ArrowUp size={14} />
                              </button>
                              <button
                                onClick={() => onMoveSubcategory(category.id, subcategory.id, 1)}
                                disabled={subcategoryIndex === category.subcategories.length - 1}
                                className={reorderButtonClass}
                                aria-label={`Move ${subcategory.name} down`}
                              >
                                <ArrowDown size={14} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
