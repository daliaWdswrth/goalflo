import React, { useEffect, useState } from 'react';
import { BookOpen, Flame, FolderOpen, Pencil, Plus, Target, Trash2 } from 'lucide-react';
import { createId } from '../utils/idUtils';

const STORAGE_KEY = 'legend_entries';
const EMPTY_FORM = {
  type: 'category',
  title: '',
  categoryId: '',
  notes: '',
  cadence: '',
  steps: ''
};

const GUIDE_TYPES = {
  category: {
    label: 'category guide',
    icon: FolderOpen,
    headerClass: 'bg-violet-200 border-violet-300 text-violet-950',
    surfaceClass: 'bg-violet-50/70'
  },
  goal: {
    label: 'goal plan',
    icon: Target,
    headerClass: 'bg-blue-200 border-blue-300 text-blue-950',
    surfaceClass: 'bg-blue-50/70'
  },
  habit: {
    label: 'habit guide',
    icon: Flame,
    headerClass: 'bg-orange-200 border-orange-300 text-orange-950',
    surfaceClass: 'bg-orange-50/70'
  }
};

const getEntryType = entry => Object.hasOwn(GUIDE_TYPES, entry.type) ? entry.type : 'category';

const getAllCategories = categories => categories.flatMap(category => [
  { ...category, label: category.name },
  ...(category.subcategories || []).map(subcategory => ({
    ...subcategory,
    label: `${category.name} / ${subcategory.name}`
  }))
]);

export const LegendWorkspace = ({ categories, theme }) => {
  const [entries, setEntries] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const allCategories = getAllCategories(categories);
  const cardClass = theme === 'dark'
    ? 'bg-gray-900 border-gray-700'
    : 'bg-white/80 border-amber-200';
  const inputClass = theme === 'dark'
    ? 'bg-gray-800 border-gray-600 text-white'
    : 'bg-white border-gray-300 text-gray-900';
  const quietClass = theme === 'dark' ? 'text-gray-400' : 'text-gray-500';

  useEffect(() => {
    let isCurrent = true;
    const loadEntries = async () => {
      try {
        const result = await window.storage.get(STORAGE_KEY);
        const storedEntries = result ? JSON.parse(result.value) : [];
        if (!Array.isArray(storedEntries)) throw new Error('Saved guide entries are invalid.');
        if (isCurrent) setEntries(storedEntries);
      } catch (error) {
        console.error('Error loading guide entries:', error);
        if (isCurrent) {
          setErrorMessage(error instanceof Error ? error.message : String(error));
        }
      } finally {
        if (isCurrent) setIsLoading(false);
      }
    };
    loadEntries();
    return () => {
      isCurrent = false;
    };
  }, []);

  const resolveCategoryId = entry => {
    if (allCategories.some(category => category.id === entry.categoryId)) return entry.categoryId;
    return allCategories.find(category =>
      category.name.toLowerCase() === entry.category?.toLowerCase()
    )?.id || '';
  };

  const categoryGroups = allCategories
    .map(category => ({
      id: category.id,
      label: category.label,
      emoji: category.emoji,
      entries: entries.filter(entry => resolveCategoryId(entry) === category.id)
    }))
    .filter(group => group.entries.length > 0);
  const legacyCategoryNames = [...new Set(entries
    .filter(entry => !resolveCategoryId(entry) && entry.category?.trim())
    .map(entry => entry.category.trim()))];
  const legacyGroups = legacyCategoryNames.map(name => ({
    id: `legacy-${name}`,
    label: name,
    emoji: '',
    entries: entries.filter(entry =>
      !resolveCategoryId(entry) && entry.category?.trim() === name
    )
  }));
  const unassignedEntries = entries.filter(entry => !resolveCategoryId(entry) && !entry.category?.trim());
  const guideGroups = [
    ...categoryGroups,
    ...legacyGroups,
    ...(unassignedEntries.length
      ? [{ id: 'unassigned', label: 'unassigned', emoji: '', entries: unassignedEntries }]
      : [])
  ];

  const saveEntries = async (nextEntries) => {
    try {
      const saved = await window.storage.set(STORAGE_KEY, JSON.stringify(nextEntries));
      if (!saved) throw new Error('Could not save your guide changes.');
      setEntries(nextEntries);
      setErrorMessage('');
      return true;
    } catch (error) {
      console.error('Error saving guide entries:', error);
      setErrorMessage(error instanceof Error ? error.message : String(error));
      return false;
    }
  };

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setIsFormOpen(false);
  };

  const openNewForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setIsFormOpen(true);
  };

  const saveEntry = async (event) => {
    event.preventDefault();
    if (!form.title.trim() || !form.notes.trim()) return;
    const selectedCategory = allCategories.find(category => category.id === form.categoryId);
    const previousEntry = entries.find(entry => entry.id === editingId);
    const entry = {
      id: editingId || createId(),
      type: form.type,
      title: form.title.trim(),
      categoryId: form.categoryId,
      category: selectedCategory?.name || previousEntry?.category || '',
      notes: form.notes.trim(),
      ...(form.type === 'habit' && form.cadence.trim() ? { cadence: form.cadence.trim() } : {}),
      ...(form.type === 'goal' && form.steps.trim() ? { steps: form.steps.trim() } : {})
    };
    const nextEntries = editingId
      ? entries.map(current => current.id === editingId ? entry : current)
      : [...entries, entry];
    if (await saveEntries(nextEntries)) resetForm();
  };

  const editEntry = (entry) => {
    setForm({
      type: getEntryType(entry),
      title: entry.title || '',
      categoryId: resolveCategoryId(entry),
      notes: entry.notes || '',
      cadence: entry.cadence || '',
      steps: entry.steps || ''
    });
    setEditingId(entry.id);
    setIsFormOpen(true);
  };

  const deleteEntry = async (entry) => {
    if (!confirm(`delete "${entry.title}" from your guide?`)) return;
    await saveEntries(entries.filter(current => current.id !== entry.id));
  };

  const renderGuideCard = entry => {
    const type = getEntryType(entry);
    const config = GUIDE_TYPES[type];
    const Icon = config.icon;
    return (
      <article
        key={entry.id}
        className={`group overflow-hidden rounded-lg border-2 transition-all shadow-[3px_3px_0px_0px_rgba(0,0,0,0.1)] ${
          theme === 'dark' ? 'border-gray-600 bg-gray-800' : 'border-gray-300 bg-white'
        }`}
      >
        <div className={`flex items-center gap-2 border-b-2 px-3 py-2 ${config.headerClass}`}>
          <span className="rounded bg-white/70 p-1">
            <Icon size={16} aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1 truncate text-sm font-bold tracking-wide">{config.label}</span>
          <button
            type="button"
            onClick={() => editEntry(entry)}
            aria-label={`Edit ${entry.title}`}
            className="rounded p-1 hover:bg-white/50"
          >
            <Pencil size={15} />
          </button>
          <button
            type="button"
            onClick={() => deleteEntry(entry)}
            aria-label={`Delete ${entry.title}`}
            className="rounded p-1 text-red-700 hover:bg-white/50"
          >
            <Trash2 size={15} />
          </button>
        </div>
        <div className={`min-h-32 p-4 ${theme === 'dark' ? 'bg-gray-800' : config.surfaceClass}`}>
          <h3 className="break-words text-lg font-black">{entry.title}</h3>
          {type === 'habit' && entry.cadence && (
            <p className="mt-2 inline-flex rounded-full border border-orange-300 px-2.5 py-1 text-xs font-bold text-orange-800">
              {entry.cadence}
            </p>
          )}
          <p className={`mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed ${quietClass}`}>
            {entry.notes}
          </p>
          {type === 'goal' && entry.steps && (
            <div className={`mt-4 border-t pt-3 ${theme === 'dark' ? 'border-gray-600' : 'border-blue-200'}`}>
              <p className="mb-1 text-xs font-black uppercase tracking-wide text-blue-600">plan / next steps</p>
              <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{entry.steps}</p>
            </div>
          )}
        </div>
      </article>
    );
  };

  return (
    <div className="h-full overflow-y-auto p-5 md:p-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-blue-500">your home workspace</p>
            <h1 className="mt-1 flex items-center gap-3 text-3xl font-black md:text-4xl">
              <BookOpen className="text-blue-500" aria-hidden="true" />
              my guide
            </h1>
            <p className={`mt-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
              Create guide widgets for your goals, category practices, and habit routines.
            </p>
          </div>
          <button
            type="button"
            onClick={openNewForm}
            className={`flex items-center justify-center gap-2 rounded-lg border-2 px-4 py-2.5 font-bold ${
              theme === 'dark'
                ? 'border-blue-400 bg-blue-600 text-white hover:bg-blue-500'
                : 'border-blue-300 bg-blue-100 text-blue-900 hover:bg-blue-200'
            }`}
          >
            <Plus size={18} />
            add guide widget
          </button>
        </header>

        {errorMessage && (
          <p role="alert" className="mb-4 rounded-lg border border-red-400 bg-red-100 p-3 text-sm text-red-900">
            {errorMessage}
          </p>
        )}

        {isFormOpen && (
          <form onSubmit={saveEntry} className={`mb-5 rounded-xl border-2 p-5 ${cardClass}`}>
            <h2 className="mb-4 text-lg font-black">{editingId ? 'edit guide widget' : 'new guide widget'}</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-bold">
                widget type
                <select
                  value={form.type}
                  onChange={event => setForm(current => ({ ...current, type: event.target.value }))}
                  className={`mt-1 w-full rounded-lg border-2 px-3 py-2.5 ${inputClass}`}
                >
                  <option value="category">category guide</option>
                  <option value="goal">goal plan</option>
                  <option value="habit">habit guide</option>
                </select>
              </label>
              <label className="block text-sm font-bold">
                organize under
                <select
                  value={form.categoryId}
                  onChange={event => setForm(current => ({ ...current, categoryId: event.target.value }))}
                  className={`mt-1 w-full rounded-lg border-2 px-3 py-2.5 ${inputClass}`}
                >
                  <option value="">unassigned</option>
                  {allCategories.map(category => (
                    <option key={category.id} value={category.id}>{category.label}</option>
                  ))}
                </select>
              </label>
            </div>
            <label className="mt-4 block text-sm font-bold">
              {form.type === 'goal' ? 'goal title' : form.type === 'habit' ? 'habit title' : 'widget title'}
              <input
                autoFocus
                required
                value={form.title}
                onChange={event => setForm(current => ({ ...current, title: event.target.value }))}
                placeholder={form.type === 'goal' ? 'e.g. build a calmer morning' : form.type === 'habit' ? 'e.g. evening reading' : 'e.g. how I use this category'}
                className={`mt-1 w-full rounded-lg border-2 px-3 py-2.5 ${inputClass}`}
              />
            </label>
            {form.type === 'habit' && (
              <label className="mt-4 block text-sm font-bold">
                schedule or cadence
                <input
                  value={form.cadence}
                  onChange={event => setForm(current => ({ ...current, cadence: event.target.value }))}
                  placeholder="e.g. weekdays, or three times per week"
                  className={`mt-1 w-full rounded-lg border-2 px-3 py-2.5 ${inputClass}`}
                />
              </label>
            )}
            <label className="mt-4 block text-sm font-bold">
              {form.type === 'goal' ? 'why this goal matters' : form.type === 'habit' ? 'how to track this habit' : 'purpose / how to use it'}
              <textarea
                required
                rows={3}
                value={form.notes}
                onChange={event => setForm(current => ({ ...current, notes: event.target.value }))}
                placeholder={form.type === 'goal' ? 'Describe the outcome you want.' : form.type === 'habit' ? 'Write down how you want to practice or record this habit.' : 'Add guidance or context for this category.'}
                className={`mt-1 w-full resize-y rounded-lg border-2 px-3 py-2.5 ${inputClass}`}
              />
            </label>
            {form.type === 'goal' && (
              <label className="mt-4 block text-sm font-bold">
                plan / next steps
                <textarea
                  rows={3}
                  value={form.steps}
                  onChange={event => setForm(current => ({ ...current, steps: event.target.value }))}
                  placeholder="Add steps or reminders to help you reach this goal."
                  className={`mt-1 w-full resize-y rounded-lg border-2 px-3 py-2.5 ${inputClass}`}
                />
              </label>
            )}
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={resetForm}
                className={`rounded-lg border-2 px-4 py-2 font-bold ${theme === 'dark' ? 'border-gray-600 hover:bg-gray-800' : 'border-gray-300 hover:bg-gray-100'}`}
              >
                cancel
              </button>
              <button
                type="submit"
                disabled={!form.title.trim() || !form.notes.trim()}
                className="rounded-lg border-2 border-blue-500 bg-blue-500 px-5 py-2 font-bold text-white hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                save widget
              </button>
            </div>
          </form>
        )}

        {isLoading ? (
          <p className="py-12 text-center text-gray-500">loading your guide...</p>
        ) : guideGroups.length ? (
          <div className="space-y-5">
            {guideGroups.map(group => (
              <section key={group.id} className={`min-w-0 rounded-xl border-2 p-5 md:p-6 ${cardClass}`}>
                <div className="mb-4 flex items-center justify-between gap-3">
                  <h2 className="min-w-0 break-words text-xl font-black md:text-2xl">
                    {group.emoji && <span className="mr-2" aria-hidden="true">{group.emoji}</span>}
                    {group.label}
                  </h2>
                  <span className={`flex-shrink-0 rounded-full border px-3 py-1 text-xs font-bold ${theme === 'dark' ? 'border-gray-600 bg-gray-800' : 'border-gray-200 bg-white'}`}>
                    {group.entries.length} {group.entries.length === 1 ? 'widget' : 'widgets'}
                  </span>
                </div>
                <div className="grid min-w-0 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {group.entries.map(renderGuideCard)}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <section className={`rounded-xl border-2 p-8 text-center ${cardClass}`}>
            <BookOpen size={36} className="mx-auto text-blue-500" aria-hidden="true" />
            <h2 className="mt-3 text-xl font-black">make this space your own</h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-gray-500">
              Add a category guide, a goal plan, or notes on how you want to track a habit.
            </p>
            {!isFormOpen && (
              <button
                type="button"
                onClick={openNewForm}
                className="mt-5 rounded-lg border-2 border-blue-500 bg-blue-500 px-5 py-2.5 font-bold text-white hover:bg-blue-600"
              >
                create your first guide widget
              </button>
            )}
          </section>
        )}
      </div>
    </div>
  );
};
