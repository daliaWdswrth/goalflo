import React, { useEffect, useState } from 'react';
import { Bookmark, CalendarDays, CheckCircle2, ChevronDown, ChevronRight, CircleCheck, Flame, Flag, FolderOpen, NotebookPen, Smile, Sparkles, Target } from 'lucide-react';
import { WIDGET_TYPES } from '../config/widgetConfig';
import { flattenCategories } from '../utils/categoryUtils';

const emptyStats = () => ({
  widgets: 0,
  goals: 0,
  completedGoals: 0,
  tasks: 0,
  completedTasks: 0,
  journalEntries: 0,
  markedDays: 0,
  bookmarks: 0,
  focusAreas: 0,
  habits: 0,
  habitCheckIns: 0,
  projects: 0,
  milestones: 0,
  completedMilestones: 0,
  moodCheckIns: 0
});

const summarizeWidgets = (widgets) => widgets.reduce((stats, widget) => {
  switch (widget.type) {
    case WIDGET_TYPES.GOAL_MONITOR: {
      const goals = widget.data?.goals || [];
      stats.goals += goals.length;
      stats.completedGoals += goals.filter(goal => goal.target > 0 && goal.current >= goal.target).length;
      break;
    }
    case WIDGET_TYPES.CHECKLIST: {
      const tasks = widget.data?.items || [];
      stats.tasks += tasks.length;
      stats.completedTasks += tasks.filter(task => task.completed).length;
      break;
    }
    case WIDGET_TYPES.JOURNAL:
      stats.journalEntries += (widget.data?.entries || []).length;
      break;
    case WIDGET_TYPES.CALENDAR:
      stats.markedDays += Object.keys(widget.data?.markedDates || {}).length;
      break;
    case WIDGET_TYPES.BOOKMARKS:
      stats.bookmarks += (widget.data?.links || []).length;
      break;
    case WIDGET_TYPES.FOCUS:
      stats.focusAreas += widget.data?.focus ? 1 : 0;
      break;
    case WIDGET_TYPES.HABIT_TRACKER: {
      const habits = widget.data?.habits || [];
      stats.habits += habits.length;
      stats.habitCheckIns += habits.reduce(
        (total, habit) => total + (habit.completedDates || []).length,
        0
      );
      break;
    }
    case WIDGET_TYPES.PROJECT_MILESTONES: {
      const projects = widget.data?.projects || [];
      stats.projects += projects.length;
      projects.forEach(project => {
        const milestones = project.milestones || [];
        stats.milestones += milestones.length;
        stats.completedMilestones += milestones.filter(milestone => milestone.completed).length;
      });
      break;
    }
    case WIDGET_TYPES.MOOD_TRACKER:
      stats.moodCheckIns += (widget.data?.entries || []).length;
      break;
    default:
      break;
  }
  return stats;
}, { ...emptyStats(), widgets: widgets.length });

const addStats = (left, right) =>
  Object.keys(left).reduce((sum, key) => {
    sum[key] = left[key] + right[key];
    return sum;
  }, {});

const StatCard = ({ icon, label, value, theme }) => (
    <div className={`min-h-[104px] h-full rounded-xl border-2 p-3 sm:p-4 flex flex-col ${theme === 'dark' ? 'bg-gray-900 border-gray-700' : 'bg-white/80 border-amber-200'}`}>
      <div className="flex items-start gap-2 text-xs sm:text-sm font-bold text-gray-500 min-h-9">
        {React.createElement(icon, { size: 17, className: 'flex-shrink-0 mt-0.5' })}
        <span className="leading-tight">{label}</span>
      </div>
      <p className="text-xl sm:text-2xl font-black mt-auto pt-2 tabular-nums">{value}</p>
    </div>
);

const CategoryStats = ({ stats }) => (
  <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2 mt-4 text-sm">
    <p><strong>{stats.widgets}</strong> widgets</p>
    <p><strong>{stats.completedGoals}/{stats.goals}</strong> goals</p>
    <p><strong>{stats.completedTasks}/{stats.tasks}</strong> tasks</p>
    <p><strong>{stats.journalEntries}</strong> journal entries</p>
    <p><strong>{stats.markedDays}</strong> days marked</p>
    <p><strong>{stats.bookmarks}</strong> resources</p>
    <p><strong>{stats.focusAreas}</strong> active focus</p>
    <p><strong>{stats.habits}</strong> habits</p>
    <p><strong>{stats.habitCheckIns}</strong> habit check-ins</p>
    <p><strong>{stats.projects}</strong> projects</p>
    <p><strong>{stats.completedMilestones}/{stats.milestones}</strong> milestones</p>
    <p><strong>{stats.moodCheckIns}</strong> mood check-ins</p>
  </div>
);

export const Dashboard = ({
  categories,
  scopeCategoryId = null,
  onSelectCategory,
  onSelectSubcategory,
  onOpenCategoryWidgets,
  theme
}) => {
  const [statsById, setStatsById] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [collapsedSubcategories, setCollapsedSubcategories] = useState(() => new Set());

  const toggleSubcategories = (categoryId) => {
    setCollapsedSubcategories(current => {
      const next = new Set(current);
      if (next.has(categoryId)) next.delete(categoryId);
      else next.add(categoryId);
      return next;
    });
  };

  useEffect(() => {
    let isCurrent = true;

    const loadStats = async () => {
      setIsLoading(true);
      const entries = await Promise.all(flattenCategories(categories).map(async category => {
        try {
          const result = await window.storage.get(`widgets_${category.id}`);
          const widgets = result ? JSON.parse(result.value) : [];
          if (!Array.isArray(widgets)) {
            throw new Error(`Invalid widget data for category "${category.name}"`);
          }
          return [category.id, summarizeWidgets(widgets)];
        } catch (error) {
          console.error(`Error loading dashboard stats for ${category.name}:`, error);
          return [category.id, emptyStats()];
        }
      }));

      if (isCurrent) {
        setStatsById(Object.fromEntries(entries));
        setIsLoading(false);
      }
    };

    loadStats();
    return () => {
      isCurrent = false;
    };
  }, [categories]);

  const aggregateCategory = (category) =>
    category.subcategories.reduce(
      (aggregate, subcategory) => addStats(aggregate, statsById[subcategory.id] || emptyStats()),
      statsById[category.id] || emptyStats()
    );

  const scopeCategory = categories.find(category => category.id === scopeCategoryId);
  const total = scopeCategory
    ? aggregateCategory(scopeCategory)
    : categories.reduce(
      (aggregate, category) => addStats(aggregate, aggregateCategory(category)),
      emptyStats()
    );
  const cardClass = theme === 'dark'
    ? 'bg-gray-900 border-gray-700'
    : 'bg-white/80 border-amber-200';

  return (
    <div className="h-full overflow-y-auto p-5 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-7">
          <p className="text-sm font-bold uppercase tracking-widest text-blue-500">
            {scopeCategory ? 'major category' : 'your overview'}
          </p>
          <h1 className="text-3xl md:text-4xl font-black mt-1">
            {scopeCategory ? `${scopeCategory.name} overview` : 'dashboard'}
          </h1>
          <p className={`mt-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
            {scopeCategory
              ? `Progress across ${scopeCategory.name} and its subcategories.`
              : 'A snapshot of your progress across every category.'}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 mb-8">
          <StatCard icon={FolderOpen} label="widgets" value={total.widgets} theme={theme} />
          <StatCard icon={Target} label="goals reached" value={`${total.completedGoals} / ${total.goals}`} theme={theme} />
          <StatCard icon={CircleCheck} label="tasks done" value={`${total.completedTasks} / ${total.tasks}`} theme={theme} />
          <StatCard icon={NotebookPen} label="journal entries" value={total.journalEntries} theme={theme} />
          <StatCard icon={CalendarDays} label="days marked" value={total.markedDays} theme={theme} />
          <StatCard icon={Bookmark} label="resources" value={total.bookmarks} theme={theme} />
          <StatCard icon={Sparkles} label="active focus" value={total.focusAreas} theme={theme} />
          <StatCard icon={Flame} label="habits tracked" value={total.habits} theme={theme} />
          <StatCard icon={Flag} label="milestones complete" value={`${total.completedMilestones} / ${total.milestones}`} theme={theme} />
          <StatCard icon={Smile} label="mood check-ins" value={total.moodCheckIns} theme={theme} />
        </div>

        {isLoading ? (
          <p className="text-center py-12 text-gray-500">loading your stats...</p>
        ) : !scopeCategory && categories.length === 0 ? (
          <div className={`rounded-xl border-2 p-8 text-center ${cardClass}`}>
            <p className="font-bold mb-4">Add a major category to start organizing your widgets.</p>
          </div>
        ) : scopeCategory ? (
          <div className="space-y-5">
            <section className={`rounded-xl border-2 p-5 md:p-6 ${cardClass}`}>
              <button
                type="button"
                onClick={() => toggleSubcategories(scopeCategory.id)}
                aria-expanded={!collapsedSubcategories.has(scopeCategory.id)}
                className="w-full flex items-center justify-between gap-3 mb-4 text-left"
              >
                <span className="flex items-center gap-2 text-xl font-black">
                  {collapsedSubcategories.has(scopeCategory.id)
                    ? <ChevronRight size={20} />
                    : <ChevronDown size={20} />}
                  subcategories
                </span>
                <span className="text-sm font-bold text-gray-500">{scopeCategory.subcategories.length}</span>
              </button>
              {scopeCategory.subcategories.length > 0 ? (
                <div className={`grid md:grid-cols-2 gap-3 ${collapsedSubcategories.has(scopeCategory.id) ? 'hidden' : ''}`}>
                  {scopeCategory.subcategories.map(subcategory => (
                    <button
                      key={subcategory.id}
                      onClick={() => onSelectSubcategory(subcategory.id)}
                      className={`text-left rounded-lg border-2 p-4 transition-colors hover:border-blue-400 ${
                        theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-amber-50 border-amber-100'
                      }`}
                    >
                      <h3 className="font-black flex items-center gap-2">
                        <CheckCircle2 size={17} className="text-blue-500" />
                        {subcategory.name}
                      </h3>
                      <CategoryStats stats={statsById[subcategory.id] || emptyStats()} />
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">
                  No subcategories yet. Add one from the category navigation.
                </p>
              )}
            </section>

            <section className={`rounded-xl border-2 p-5 md:p-6 ${cardClass}`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-black">widgets in {scopeCategory.name}</h2>
                  <p className="text-sm text-gray-500 mt-1">
                    {statsById[scopeCategory.id]?.widgets || 0} widgets directly in this major category
                  </p>
                </div>
                <button
                  onClick={() => onOpenCategoryWidgets(scopeCategory.id)}
                  className={`px-4 py-2.5 rounded-lg border-2 font-bold transition-colors ${
                    theme === 'dark'
                      ? 'bg-blue-600 border-blue-400 text-white hover:bg-blue-500'
                      : 'bg-blue-100 border-blue-300 text-blue-900 hover:bg-blue-200'
                  }`}
                >
                  {statsById[scopeCategory.id]?.widgets ? 'open category widgets' : 'add category widgets'}
                </button>
              </div>
            </section>
          </div>
        ) : (
          <div className="space-y-5">
            {categories.map(category => {
              const stats = aggregateCategory(category);
              const subcategoriesCollapsed = collapsedSubcategories.has(category.id);
              return (
                <section key={category.id} className={`rounded-xl border-2 p-5 md:p-6 ${cardClass}`}>
                  <div className="flex items-center justify-between gap-3">
                    <button
                      onClick={() => onSelectCategory(category.id)}
                      className="text-left text-xl md:text-2xl font-black hover:text-blue-500 transition-colors"
                    >
                      {category.name}
                    </button>
                    {category.subcategories.length > 0 && (
                      <button
                        type="button"
                        onClick={() => toggleSubcategories(category.id)}
                        aria-expanded={!subcategoriesCollapsed}
                        aria-label={`${subcategoriesCollapsed ? 'Show' : 'Hide'} ${category.name} subcategories`}
                        className="flex items-center gap-1 px-2 py-1 rounded-lg text-sm font-bold text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-800"
                      >
                        {subcategoriesCollapsed ? <ChevronRight size={18} /> : <ChevronDown size={18} />}
                        {category.subcategories.length}
                      </button>
                    )}
                  </div>
                  <CategoryStats stats={stats} />

                  {category.subcategories.length > 0 && !subcategoriesCollapsed && (
                    <div className="mt-5 grid md:grid-cols-2 gap-3">
                      {category.subcategories.map(subcategory => (
                        <button
                          key={subcategory.id}
                          onClick={() => onSelectSubcategory(subcategory.id)}
                          className={`text-left rounded-lg border-2 p-4 transition-colors hover:border-blue-400 ${
                            theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-amber-50 border-amber-100'
                          }`}
                        >
                          <h3 className="font-black flex items-center gap-2">
                            <CheckCircle2 size={17} className="text-blue-500" />
                            {subcategory.name}
                          </h3>
                          <CategoryStats stats={statsById[subcategory.id] || emptyStats()} />
                        </button>
                      ))}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
