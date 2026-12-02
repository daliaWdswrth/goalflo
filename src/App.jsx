import React, { useState, useEffect } from 'react';
import { ArrowLeft, Pencil, Settings, Plus, Star, Trash2 } from 'lucide-react';

// Import config
import { WIDGET_TYPES, WIDGET_CONFIG } from './config/widgetConfig';

// Import hooks
import { useStorage } from './hooks/useStorage';

// Import utils
import { initializeWidgetData, exportAllData, importData } from './utils/widgetUtils';

// Import components
import { WidgetCard } from './components/widgetCard';
import { ExpandedWidgetView } from './components/expandedWidgetView';
import { Sidebar } from './components/sidebar';
import { AddWidgetModal } from './components/addWidgetModal';
import { SettingsModal } from './components/settingsModal';
import { Dashboard } from './components/dashboard';
import { MobileCategoryPicker } from './components/mobileCategoryPicker';
import { createCategoryId, flattenCategories } from './utils/categoryUtils';

const MAX_WIDGETS_PER_CATEGORY = Object.keys(WIDGET_CONFIG).length;

const HabitTrackerApp = () => {
  // State
  const [activeCategory, setActiveCategory] = useState('personal');
  const [isDashboard, setIsDashboard] = useState(true);
  const [isMajorOverview, setIsMajorOverview] = useState(false);
  const [expandedCategoryIds, setExpandedCategoryIds] = useState(() => new Set());
  const [majorWidgetsReturnId, setMajorWidgetsReturnId] = useState(null);
  const [expandedWidget, setExpandedWidget] = useState(null);
  const [showAddWidget, setShowAddWidget] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [isMobile, setIsMobile] = useState(
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [showDevNotes, setShowDevNotes] = useState(false);
  const [showAddCategoryModal, setShowAddCategoryModal] = useState(false);
  const [showDeleteCategoryModal, setShowDeleteCategoryModal] = useState(false);
  const [showRenameCategoryModal, setShowRenameCategoryModal] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryType, setNewCategoryType] = useState('major');
  const [newCategoryParent, setNewCategoryParent] = useState('');
  const [categoryToRename, setCategoryToRename] = useState('');
  const [renameCategoryInput, setRenameCategoryInput] = useState('');
  const [renameCategoryParent, setRenameCategoryParent] = useState('');

  // Custom hook for storage
  const {
    categories,
    setCategories,
    widgets,
    setWidgets,
    theme,
    setTheme,
    isLoading,
    saveWidgets,
    saveCategories,
    saveTheme
  } = useStorage(activeCategory);
  const flatCategories = flattenCategories(categories);
  const activeCategoryDetails = flatCategories.find(category => category.id === activeCategory);
  const activeCategoryName = activeCategoryDetails?.name || activeCategory;
  const categoryBeingEdited = flatCategories.find(category => category.id === categoryToRename);

  const selectDashboard = () => {
    setIsDashboard(true);
    setIsMajorOverview(false);
    setMajorWidgetsReturnId(null);
    setExpandedWidget(null);
  };

  const selectMajorCategory = (categoryId) => {
    setActiveCategory(categoryId);
    setIsDashboard(false);
    setIsMajorOverview(true);
    setMajorWidgetsReturnId(null);
    setExpandedCategoryIds(current => new Set(current).add(categoryId));
    setExpandedWidget(null);
  };

  const selectCategoryWidgets = (categoryId) => {
    setActiveCategory(categoryId);
    setIsDashboard(false);
    setIsMajorOverview(false);
    setMajorWidgetsReturnId(null);
    const parent = categories.find(category =>
      category.subcategories.some(subcategory => subcategory.id === categoryId)
    );
    if (parent) {
      setExpandedCategoryIds(current => new Set(current).add(parent.id));
    }
    setExpandedWidget(null);
  };

  const openMajorCategoryWidgets = (categoryId) => {
    selectCategoryWidgets(categoryId);
    setMajorWidgetsReturnId(categoryId);
  };

  const returnToMajorOverview = () => {
    if (majorWidgetsReturnId) {
      selectMajorCategory(majorWidgetsReturnId);
    }
  };

  // Check for mobile on mount and resize
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Widget management functions
  const addWidget = (type) => {
    if (widgets.length >= MAX_WIDGETS_PER_CATEGORY) return;
    
    if (widgets.some(w => w.type === type)) {
      alert('you already have this widget in this category!');
      return;
    }
    
    const newWidget = {
      id: Date.now().toString(),
      type,
      cols: WIDGET_CONFIG[type].minCols,
      rows: WIDGET_CONFIG[type].minRows,
      data: initializeWidgetData(type)
    };
    
    const newWidgets = [...widgets, newWidget];
    setWidgets(newWidgets);
    saveWidgets(newWidgets);
    setShowAddWidget(false);
  };

  const updateWidget = (id, newData) => {
    const newWidgets = widgets.map(w => 
      w.id === id ? { ...w, data: newData } : w
    );
    setWidgets(newWidgets);
    saveWidgets(newWidgets);
  };

  const deleteWidget = (id) => {
    const newWidgets = widgets.filter(w => w.id !== id);
    setWidgets(newWidgets);
    saveWidgets(newWidgets);
    setExpandedWidget(null);
  };

  // Category management functions
  const addCategory = (parentId = null) => {
    setNewCategoryType(parentId ? 'subcategory' : 'major');
    setNewCategoryParent(parentId || categories[0]?.id || '');
    setShowAddCategoryModal(true);
  };

  const handleAddCategory = async () => {
    if (!newCategoryName || !newCategoryName.trim()) {
      return;
    }
    
    const lowerName = newCategoryName.toLowerCase().trim();
    if (flatCategories.some(category => category.name.toLowerCase() === lowerName)) {
      alert('category already exists!');
      return;
    }

    const newCategory = { id: createCategoryId(), name: lowerName };
    const newCategories = newCategoryType === 'subcategory'
      ? categories.map(category => category.id === newCategoryParent
        ? { ...category, subcategories: [...category.subcategories, newCategory] }
        : category)
      : [...categories, { ...newCategory, subcategories: [] }];

    if (newCategories.length === categories.length && newCategoryType === 'subcategory' &&
      !categories.some(category => category.id === newCategoryParent)) {
      alert('choose a major category for this subcategory.');
      return;
    }

    if (!await saveCategories(newCategories)) {
      alert('category could not be saved. no changes were applied.');
      return;
    }
    setCategories(newCategories);
    setActiveCategory(newCategory.id);
    setIsDashboard(false);
    setIsMajorOverview(newCategoryType === 'major');
    setMajorWidgetsReturnId(null);
    if (newCategoryType === 'subcategory') {
      setExpandedCategoryIds(current => new Set(current).add(newCategoryParent));
    }
    setNewCategoryName('');
    setShowAddCategoryModal(false);
    alert(`category '${lowerName}' added!`);
  };

  const deleteCategory = () => {
    setShowDeleteCategoryModal(true);
  };

  const handleDeleteCategory = async (categoryId) => {
    const categoryToDelete = flatCategories.find(category => category.id === categoryId);
    if (!categoryToDelete) return;
    const isMajorCategory = categories.some(category => category.id === categoryId);
    if (isMajorCategory && categories.length <= 1) {
      alert('you must have at least one major category!');
      return;
    }

    const removedIds = isMajorCategory
      ? [categoryId, ...categoryToDelete.subcategories.map(category => category.id)]
      : [categoryId];
    const confirmed = confirm(
      `are you sure you want to delete "${categoryToDelete.name}"? this will delete all widgets in this category${isMajorCategory && categoryToDelete.subcategories.length ? ' and its subcategories' : ''}.`
    );
    if (!confirmed) {
      return;
    }

    const newCategories = isMajorCategory
      ? categories.filter(category => category.id !== categoryId)
      : categories.map(category => ({
        ...category,
        subcategories: category.subcategories.filter(subcategory => subcategory.id !== categoryId)
      }));
    if (!await saveCategories(newCategories)) {
      alert('category deletion could not be saved. no widget data was deleted.');
      return;
    }
    setCategories(newCategories);

    const failedWidgetDeletes = [];
    for (const id of removedIds) {
      const result = await window.storage.delete(`widgets_${id}`);
      if (!result?.deleted) failedWidgetDeletes.push(id);
    }
    setExpandedCategoryIds(current => {
      const next = new Set(current);
      removedIds.forEach(id => next.delete(id));
      return next;
    });
    if (removedIds.includes(majorWidgetsReturnId)) {
      setMajorWidgetsReturnId(null);
    }

    if (removedIds.includes(activeCategory)) {
      const nextCategory = flattenCategories(newCategories)[0];
      if (nextCategory) {
        setActiveCategory(nextCategory.id);
        setIsDashboard(false);
        setIsMajorOverview(!nextCategory.parentId);
      } else {
        selectDashboard();
      }
    }

    setShowDeleteCategoryModal(false);
    if (failedWidgetDeletes.length) {
      alert(`category '${categoryToDelete.name}' was removed, but some widget data could not be deleted.`);
    } else {
      alert(`category '${categoryToDelete.name}' deleted!`);
    }
  };

  const selectCategoryToRename = (categoryId) => {
    const category = flatCategories.find(item => item.id === categoryId);
    if (!category) return;
    setCategoryToRename(categoryId);
    setRenameCategoryInput(category.name);
    setRenameCategoryParent(category.parentId || '');
  };

  const renameCategory = (categoryId) => {
    if (categoryId) {
      selectCategoryToRename(categoryId);
    } else {
      setCategoryToRename('');
      setRenameCategoryInput('');
      setRenameCategoryParent('');
    }
    setShowRenameCategoryModal(true);
  };

  const handleRenameCategory = async () => {
    if (!renameCategoryInput || !renameCategoryInput.trim()) {
      return;
    }
    
    const newName = renameCategoryInput.toLowerCase().trim();
    const currentCategory = flatCategories.find(category => category.id === categoryToRename);
    
    if (!currentCategory || (
      newName === currentCategory.name &&
      renameCategoryParent === (currentCategory.parentId || '')
    )) {
      setShowRenameCategoryModal(false);
      return;
    }

    if (flatCategories.some(category => category.id !== categoryToRename &&
      category.name.toLowerCase() === newName)) {
      alert('category already exists!');
      return;
    }

    let newCategories;
    if (currentCategory.parentId) {
      const renamedSubcategory = { id: currentCategory.id, name: newName };
      newCategories = categories.map(category => ({
        ...category,
        subcategories: category.subcategories.filter(subcategory => subcategory.id !== categoryToRename)
      }));

      if (renameCategoryParent) {
        newCategories = newCategories.map(category => category.id === renameCategoryParent
          ? { ...category, subcategories: [...category.subcategories, renamedSubcategory] }
          : category);
      } else {
        newCategories = [...newCategories, { ...renamedSubcategory, subcategories: [] }];
      }
    } else if (renameCategoryParent) {
      const subcategory = { id: currentCategory.id, name: newName };
      const promotedSubcategories = currentCategory.subcategories.map(({ id, name }) => ({ id, name }));
      newCategories = categories
        .filter(category => category.id !== categoryToRename)
        .map(category => category.id === renameCategoryParent
          ? { ...category, subcategories: [...category.subcategories, subcategory, ...promotedSubcategories] }
          : category);
    } else {
      newCategories = categories.map(category => ({
        ...category,
        name: category.id === categoryToRename ? newName : category.name,
        subcategories: category.subcategories.map(subcategory =>
          subcategory.id === categoryToRename ? { ...subcategory, name: newName } : subcategory
        )
      }));
    }

    if (!await saveCategories(newCategories)) {
      alert('category changes could not be saved. no changes were applied.');
      return;
    }
    setCategories(newCategories);
    if (renameCategoryParent) {
      setExpandedCategoryIds(current => new Set(current).add(renameCategoryParent));
    }
    if (activeCategory === categoryToRename) {
      const isNowMajor = newCategories.some(category => category.id === categoryToRename);
      if (!isNowMajor) {
        setIsMajorOverview(false);
      } else if (currentCategory.parentId) {
        setIsMajorOverview(true);
      }
    }
    setShowRenameCategoryModal(false);
    setCategoryToRename('');
    setRenameCategoryInput('');
    setRenameCategoryParent('');
    const previousParentId = currentCategory.parentId || '';
    const nextParentId = renameCategoryParent || '';
    const targetParentName = categories.find(category => category.id === renameCategoryParent)?.name;
    let notification;
    if (previousParentId && !nextParentId) {
      notification = `promoted '${newName}' to a major category!`;
    } else if (!previousParentId && nextParentId) {
      notification = `moved '${newName}' under '${targetParentName}'!`;
      if (currentCategory.subcategories.length > 0) {
        notification += ' its subcategories moved alongside it.';
      }
    } else if (previousParentId !== nextParentId) {
      notification = `moved '${newName}' to '${targetParentName}'!`;
    } else {
      notification = `category renamed to '${newName}'!`;
    }
    alert(notification);
  };

  const handleReorderCategories = async (newCategories) => {
    if (!await saveCategories(newCategories)) {
      alert('category order could not be saved.');
      return;
    }
    setCategories(newCategories);
  };

  const moveMajorCategory = (categoryId, direction) => {
    const index = categories.findIndex(category => category.id === categoryId);
    const targetIndex = index + direction;
    if (index < 0 || targetIndex < 0 || targetIndex >= categories.length) return;

    const reordered = [...categories];
    [reordered[index], reordered[targetIndex]] = [reordered[targetIndex], reordered[index]];
    handleReorderCategories(reordered);
  };

  const handleReorderSubcategories = async (parentId, subcategories) => {
    const newCategories = categories.map(category => category.id === parentId
      ? { ...category, subcategories }
      : category);
    if (!await saveCategories(newCategories)) {
      alert('subcategory order could not be saved.');
      return;
    }
    setCategories(newCategories);
  };

  const moveSubcategory = (parentId, categoryId, direction) => {
    const parent = categories.find(category => category.id === parentId);
    const index = parent?.subcategories.findIndex(category => category.id === categoryId) ?? -1;
    const targetIndex = index + direction;
    if (!parent || index < 0 || targetIndex < 0 || targetIndex >= parent.subcategories.length) return;

    const subcategories = [...parent.subcategories];
    [subcategories[index], subcategories[targetIndex]] = [subcategories[targetIndex], subcategories[index]];
    handleReorderSubcategories(parentId, subcategories);
  };

  // Theme management
  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    saveTheme(newTheme);
  };

  // Data import/export
  const handleExport = async () => {
    try {
      const result = await exportAllData();
      if (result.jsonStarted && result.textStarted) {
        alert('Your export downloads were started. Check your browser downloads for the JSON backup and readable text file.');
      } else if (result.jsonStarted) {
        alert(`Your JSON backup download was started, but the readable text file was not.\n${result.errors.join('\n')}`);
      } else if (result.textStarted) {
        alert(`Your readable text download was started, but the JSON backup was not.\n${result.errors.join('\n')}`);
      } else {
        alert(`No backup downloads were started.\n${result.errors.join('\n') || 'Please try again.'}`);
      }
    } catch (error) {
      console.error('Export preparation error:', error);
      const message = error instanceof Error ? error.message : String(error);
      alert(`Could not prepare your backup. No downloads were started.\n${message}`);
    }
  };

  const handleImport = async (event) => {
    const file = event.target.files?.[0];
    if (file) {
      const result = await importData(file);
      if (result.success) {
        alert(`Data restored from backup (${result.importedCount} entries). Reloading...`);
        window.location.reload();
      } else {
        const progress = result.importedCount
          ? `${result.importedCount} entries were restored before the import stopped. Your stored data may be partially updated.`
          : 'No entries were restored.';
        alert(`Import did not complete.\n${progress}\n${result.message}`);
      }
    }
  };

  // Styling classes
  const bgClass = theme === 'dark' 
    ? 'bg-gray-950' 
    : 'bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50';
  const textClass = theme === 'dark' ? 'text-white' : 'text-gray-900';
  const cardClass = theme === 'dark' ? 'bg-gray-900 border-gray-700' : 'bg-amber-50 border-amber-200';

  // Loading state
  if (isLoading) {
    return (
      <div className={`min-h-screen ${bgClass} flex items-center justify-center`}>
        <div className="text-center">
          <div className="w-12 h-12 border-2 border-blue-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className={textClass}>loading your workspace...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${bgClass} ${textClass} transition-colors duration-500`}>
      {/* Desktop Layout */}
      {!isMobile ? (
        <div className="flex h-screen overflow-hidden">
          {/* Sidebar */}
          <Sidebar
            categories={categories}
            activeCategory={activeCategory}
            isDashboard={isDashboard}
            expandedCategories={expandedCategoryIds}
            setExpandedCategories={setExpandedCategoryIds}
            onSelectDashboard={selectDashboard}
            onSelectMajor={selectMajorCategory}
            onSelectSubcategory={selectCategoryWidgets}
            addCategory={addCategory}
            addSubcategory={addCategory}
            deleteCategory={deleteCategory}
            renameCategory={renameCategory}
            onReorderCategories={handleReorderCategories}
            onReorderSubcategories={handleReorderSubcategories}
            onMoveMajor={moveMajorCategory}
            onMoveSubcategory={moveSubcategory}
            setShowSettings={setShowSettings}
            theme={theme}
            cardClass={cardClass}
          />

          {/* Main Content */}
          <div className="flex-1 overflow-hidden flex flex-col">
            {isDashboard || isMajorOverview ? (
              <Dashboard
                categories={categories}
                scopeCategoryId={isMajorOverview ? activeCategory : null}
                onSelectCategory={selectMajorCategory}
                onSelectSubcategory={selectCategoryWidgets}
                onOpenCategoryWidgets={openMajorCategoryWidgets}
                theme={theme}
              />
            ) : expandedWidget ? (
              <div className="relative h-full">
                {/* Blurred background showing other widgets */}
                <div className="absolute inset-0 overflow-hidden">
                  <div className="h-full flex flex-col blur-sm pointer-events-none opacity-50">
                    <div className="flex justify-between items-center p-8 pb-4">
                      <h2 className="text-4xl font-black">{activeCategoryName}</h2>
                    </div>
                    <div className="flex-1 overflow-y-auto px-8 pb-8">
                      <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-4">
                        {widgets.map(widget => (
                          <div key={widget.id} className="break-inside-avoid mb-4">
                            <WidgetCard
                              widget={widget}
                              onClick={() => {}}
                              theme={theme}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Centered modal overlay */}
                <div className="absolute inset-0 flex items-center justify-center p-8 bg-black/20">
                  <div className="w-full max-w-4xl max-h-[85vh] overflow-hidden">
                    <ExpandedWidgetView
                      widget={widgets.find(w => w.id === expandedWidget)}
                      onClose={() => setExpandedWidget(null)}
                      onUpdate={updateWidget}
                      onDelete={deleteWidget}
                      theme={theme}
                    />
                  </div>
                </div>
              </div>
            ) : (
              <>
                {widgets.length === 0 ? (
                  <div className="h-full flex items-center justify-center">
                    <div className="text-center max-w-md">
                      {majorWidgetsReturnId === activeCategory && (
                        <button
                          onClick={returnToMajorOverview}
                          className={`mb-6 flex items-center gap-2 mx-auto px-3 py-2 rounded-lg border-2 text-sm font-bold ${
                            theme === 'dark'
                              ? 'border-gray-600 hover:bg-gray-800'
                              : 'border-gray-300 hover:bg-gray-100'
                          }`}
                        >
                          <ArrowLeft size={17} />
                          back to overview
                        </button>
                      )}
                      <div className="mb-6">
                        <div className={`w-24 h-24 mx-auto rounded-lg border-2 flex items-center justify-center
                          shadow-[4px_4px_0px_0px_rgba(0,0,0,0.1)]
                          ${theme === 'dark' ? 'bg-purple-600 border-purple-400' : 'bg-yellow-200 border-yellow-300'}`}>
                          <Star size={48} className={theme === 'dark' ? 'text-white' : 'text-gray-900'} />
                        </div>
                      </div>
                      <h2 className="text-4xl font-black mb-3">
                        welcome!
                      </h2>
                      <p className={`mb-8 leading-relaxed font-medium ${theme === 'dark' ? 'text-gray-400' : 'text-gray-700'}`}>
                        create your first widget to start tracking your goals + habits
                      </p>
                      <button
                        onClick={() => setShowAddWidget(true)}
                        className={`px-8 py-4 rounded-lg border-2 font-bold text-lg transition-all
                          shadow-[3px_3px_0px_0px_rgba(0,0,0,0.1)]
                          hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,0.15)] hover:translate-x-[-1px] hover:translate-y-[-1px]
                          ${theme === 'dark' 
                            ? 'bg-blue-600 border-blue-400 text-white' 
                            : 'bg-blue-200 border-blue-300 text-blue-900'
                          }`}
                      >
                        + add widget
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col h-full overflow-hidden">
                    <div className="flex justify-between items-center p-8 pb-4 flex-shrink-0">
                      <div className="flex items-center gap-4">
                        {majorWidgetsReturnId === activeCategory && (
                          <button
                            onClick={returnToMajorOverview}
                            className={`flex items-center gap-2 px-3 py-2 rounded-lg border-2 text-sm font-bold ${
                              theme === 'dark'
                                ? 'border-gray-600 hover:bg-gray-800'
                                : 'border-gray-300 hover:bg-gray-100'
                            }`}
                          >
                            <ArrowLeft size={17} />
                            back to overview
                          </button>
                        )}
                        <h2 className="text-4xl font-black">{activeCategoryName}</h2>
                      </div>
                      {widgets.length < MAX_WIDGETS_PER_CATEGORY && (
                        <button
                          onClick={() => setShowAddWidget(true)}
                          className={`px-6 py-3 rounded-lg border-2 font-bold transition-all
                            shadow-[3px_3px_0px_0px_rgba(0,0,0,0.1)]
                            hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,0.15)] hover:translate-x-[-1px] hover:translate-y-[-1px]
                            ${theme === 'dark' 
                              ? 'bg-blue-600 border-blue-400 text-white' 
                              : 'bg-lime-100 border-lime-300 text-lime-900'
                            }`}
                        >
                          + add widget
                        </button>
                      )}
                    </div>
                    
                    <div className="flex-1 overflow-y-auto px-8 pb-8">
                      <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-4">
                        {widgets.map(widget => (
                          <div key={widget.id} className="break-inside-avoid mb-4">
                            <WidgetCard
                              widget={widget}
                              onClick={() => setExpandedWidget(widget.id)}
                              theme={theme}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      ) : (
        /* Mobile Layout - Same as before, just updated */
        <div className="min-h-screen pb-20">
          <div className={`${cardClass} border-b-2 ${theme === 'dark' ? 'border-gray-700' : 'border-gray-300'} p-4 sticky top-0 z-10`}>
            <div className="flex items-center justify-between mb-3">
              <h1 className="text-2xl font-black">goalflo</h1>
              <div className="flex gap-2">
                <button
                  onClick={() => renameCategory(isDashboard ? '' : activeCategory)}
                  className={`p-2 rounded-lg border-2 ${theme === 'dark' ? 'border-gray-600 hover:bg-gray-800' : 'border-gray-300 hover:bg-gray-100'}`}
                  aria-label="Edit category"
                >
                  <Pencil size={20} />
                </button>
                <button
                  onClick={() => setShowSettings(true)}
                  className={`p-2 rounded-lg border-2 ${theme === 'dark' ? 'border-gray-600 hover:bg-gray-800' : 'border-gray-300 hover:bg-gray-100'}`}
                  aria-label="Settings"
                >
                  <Settings size={20} />
                </button>
              </div>
            </div>
            <div className="flex items-center gap-2 pb-2">
              <MobileCategoryPicker
                categories={categories}
                activeCategory={activeCategory}
                activeCategoryDetails={activeCategoryDetails}
                isDashboard={isDashboard}
                isMajorOverview={isMajorOverview}
                onSelectDashboard={selectDashboard}
                onSelectMajor={selectMajorCategory}
                onSelectSubcategory={selectCategoryWidgets}
                onReorderCategories={handleReorderCategories}
                onReorderSubcategories={handleReorderSubcategories}
                onMoveMajor={moveMajorCategory}
                onMoveSubcategory={moveSubcategory}
                theme={theme}
              />
              <button
                onClick={() => addCategory()}
                className={`p-2.5 rounded-lg border-2 text-blue-500 ${
                  theme === 'dark' ? 'border-blue-700 hover:bg-blue-900' : 'border-blue-400 hover:bg-blue-100'
                }`}
                title="Add category"
                aria-label="Add category"
              >
                <Plus size={20} />
              </button>
              <button
                onClick={deleteCategory}
                className={`p-2.5 rounded-lg border-2 text-red-500 ${
                  theme === 'dark' ? 'border-red-800 hover:bg-red-900' : 'border-red-300 hover:bg-red-100'
                }`}
                title="Delete category"
                aria-label="Delete category"
              >
                <Trash2 size={19} />
              </button>
            </div>
          </div>

          <div className={isDashboard || isMajorOverview ? 'h-[calc(100vh-7rem)]' : 'p-4 space-y-4'}>
            {!isDashboard && !isMajorOverview && majorWidgetsReturnId === activeCategory && (
              <button
                onClick={returnToMajorOverview}
                className={`w-full flex items-center justify-center gap-2 py-2 rounded-lg border-2 font-bold ${
                  theme === 'dark'
                    ? 'border-gray-600 hover:bg-gray-800'
                    : 'border-gray-300 hover:bg-gray-100'
                }`}
              >
                <ArrowLeft size={17} />
                back to {activeCategoryName} overview
              </button>
            )}
            {isDashboard || isMajorOverview ? (
              <Dashboard
                categories={categories}
                scopeCategoryId={isMajorOverview ? activeCategory : null}
                onSelectCategory={selectMajorCategory}
                onSelectSubcategory={selectCategoryWidgets}
                onOpenCategoryWidgets={openMajorCategoryWidgets}
                theme={theme}
              />
            ) : widgets.length === 0 ? (
              <div className="text-center py-20 px-4">
                <div className={`w-16 h-16 mx-auto rounded-lg border-2 flex items-center justify-center mb-4 ${
                  theme === 'dark' ? 'bg-purple-600 border-purple-400' : 'bg-yellow-200 border-yellow-300'
                }`}>
                  <Star size={32} className={theme === 'dark' ? 'text-white' : 'text-gray-900'} />
                </div>
                <h2 className="text-2xl font-black mb-2">get started</h2>
                <p className="text-gray-500 mb-6">add your first widget to start tracking</p>
                <button
                  onClick={() => setShowAddWidget(true)}
                  className={`px-8 py-4 rounded-lg border-2 font-bold ${
                    theme === 'dark' ? 'bg-blue-600 border-blue-400 text-white' : 'bg-blue-200 border-blue-300 text-blue-900'
                  }`}
                >
                  + add widget
                </button>
              </div>
            ) : (
              <>
                {widgets.map(widget => (
                  <div
                    key={widget.id}
                    onClick={() => setExpandedWidget(widget.id)}
                    className={`${cardClass} border-2 p-4 rounded-2xl cursor-pointer hover:shadow-lg transition-all`}
                  >
                    <div className="mb-3">
                      <div className="flex items-center gap-2 mb-2">
                        {React.createElement(WIDGET_CONFIG[widget.type].icon, { 
                          size: 20,
                          className: WIDGET_CONFIG[widget.type].textColor
                        })}
                        <h3 className="font-bold">{WIDGET_CONFIG[widget.type].label}</h3>
                      </div>
                      <div className={`h-1 rounded-full ${WIDGET_CONFIG[widget.type].color}`} />
                    </div>
                    <WidgetCard
                      widget={widget}
                      onClick={() => setExpandedWidget(widget.id)}
                      theme={theme}
                    />
                  </div>
                ))}
                {widgets.length < MAX_WIDGETS_PER_CATEGORY && (
                  <button
                    onClick={() => setShowAddWidget(true)}
                    className={`w-full py-6 border-2 border-dashed rounded-2xl transition-all ${
                      theme === 'dark' 
                        ? 'border-gray-700 hover:border-purple-500 text-gray-500 hover:text-purple-500' 
                        : 'border-gray-300 hover:border-purple-400 text-gray-400 hover:text-purple-600'
                    }`}
                  >
                    <Plus size={32} className="mx-auto" />
                  </button>
                )}
              </>
            )}
          </div>

          {expandedWidget && (
            <div className="fixed inset-0 bg-black/60 z-20 overflow-y-auto">
              <div className={`min-h-screen ${bgClass} pt-4 pb-4 px-4`}>
                <ExpandedWidgetView
                  widget={widgets.find(w => w.id === expandedWidget)}
                  onClose={() => setExpandedWidget(null)}
                  onUpdate={updateWidget}
                  onDelete={deleteWidget}
                  theme={theme}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Modals */}
      <AddWidgetModal
        showAddWidget={showAddWidget}
        setShowAddWidget={setShowAddWidget}
        widgets={widgets}
        addWidget={addWidget}
        theme={theme}
        cardClass={cardClass}
      />

      <SettingsModal
        showSettings={showSettings}
        setShowSettings={setShowSettings}
        showDevNotes={showDevNotes}
        setShowDevNotes={setShowDevNotes}
        toggleTheme={toggleTheme}
        handleExport={handleExport}
        handleImport={handleImport}
        theme={theme}
        cardClass={cardClass}
      />

      {/* Add Category Modal */}
      {showAddCategoryModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-40 p-4">
          <div className={`${cardClass} rounded-lg border-2 p-6 max-w-sm w-full shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)]`}>
            <h3 className="text-xl font-black mb-4">add category</h3>
            <label className="block text-sm font-bold mb-2" htmlFor="category-type">category level</label>
            <select
              id="category-type"
              value={newCategoryType}
              onChange={(event) => setNewCategoryType(event.target.value)}
              className={`w-full px-4 py-2.5 rounded-lg border-2 mb-4 ${
                theme === 'dark' ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-200'
              }`}
            >
              <option value="major">major category</option>
              <option value="subcategory">subcategory</option>
            </select>
            {newCategoryType === 'subcategory' && (
              <>
                <label className="block text-sm font-bold mb-2" htmlFor="category-parent">major category</label>
                <select
                  id="category-parent"
                  value={newCategoryParent}
                  onChange={(event) => setNewCategoryParent(event.target.value)}
                  className={`w-full px-4 py-2.5 rounded-lg border-2 mb-4 ${
                    theme === 'dark' ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-200'
                  }`}
                >
                  {categories.map(category => (
                    <option key={category.id} value={category.id}>{category.name}</option>
                  ))}
                </select>
              </>
            )}
            <input
              type="text"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleAddCategory()}
              placeholder="name"
              className={`w-full px-4 py-2.5 rounded-lg border-2 mb-4 ${
                theme === 'dark' ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-200'
              }`}
              autoFocus
            />
            <div className="flex gap-2">
              <button
                onClick={handleAddCategory}
                className="flex-1 py-2 bg-blue-300 text-blue-900 rounded-lg border-2 border-blue-400 font-bold hover:bg-blue-400 transition-all"
              >
                add
              </button>
              <button
                onClick={() => {
                  setShowAddCategoryModal(false);
                  setNewCategoryName('');
                  setNewCategoryType('major');
                }}
                className={`flex-1 py-2 rounded-lg border-2 font-bold transition-all ${
                  theme === 'dark' ? 'bg-gray-700 border-gray-600 hover:bg-gray-600' : 'bg-gray-200 border-gray-300 hover:bg-gray-300'
                }`}
              >
                exit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Category Modal */}
      {showDeleteCategoryModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-40 p-4">
          <div className={`${cardClass} rounded-lg border-2 p-6 max-w-sm w-full shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)]`}>
            <h3 className="text-xl font-black mb-4">delete category</h3>
            <p className="text-sm mb-4">select a category to delete:</p>
            <div className="space-y-2 mb-4 max-h-60 overflow-y-auto">
              {flatCategories.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => handleDeleteCategory(cat.id)}
                  className={`w-full text-left px-4 py-3 rounded-lg border-2 font-bold transition-all ${
                    theme === 'dark' 
                      ? 'bg-gray-800 border-gray-600 hover:bg-red-900 hover:border-red-700' 
                      : 'bg-white border-gray-300 hover:bg-red-100 hover:border-red-300'
                  }`}
                >
                  {cat.parentName ? `${cat.parentName} / ${cat.name}` : cat.name}
                </button>
              ))}
            </div>
            <button
              onClick={() => setShowDeleteCategoryModal(false)}
              className={`w-full py-2 rounded-lg border-2 font-bold transition-all ${
                theme === 'dark' ? 'bg-gray-700 border-gray-600 hover:bg-gray-600' : 'bg-gray-200 border-gray-300 hover:bg-gray-300'
              }`}
            >
              exit
            </button>
          </div>
        </div>
      )}

      {/* Rename Category Modal */}
      {showRenameCategoryModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-40 p-4">
          <div className={`${cardClass} rounded-lg border-2 p-6 max-w-sm w-full shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)]`}>
            <h3 className="text-xl font-black mb-4">edit category</h3>
            {!categoryToRename ? (
              <>
                <label className="block text-sm font-bold mb-2" htmlFor="category-to-edit">choose a category</label>
                <select
                  id="category-to-edit"
                  value=""
                  onChange={(event) => selectCategoryToRename(event.target.value)}
                  className={`w-full px-4 py-2.5 rounded-lg border-2 mb-4 ${
                    theme === 'dark' ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-200'
                  }`}
                >
                  <option value="">select category</option>
                  {flatCategories.map(category => (
                    <option key={category.id} value={category.id}>
                      {category.parentName ? `${category.parentName} / ${category.name}` : category.name}
                    </option>
                  ))}
                </select>
              </>
            ) : (
              <>
                <p className="text-sm mb-2">
                  current name: <strong>{flatCategories.find(category => category.id === categoryToRename)?.name}</strong>
                </p>
                <input
                  type="text"
                  value={renameCategoryInput}
                  onChange={(e) => setRenameCategoryInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleRenameCategory()}
                  placeholder="new category name"
                  className={`w-full px-4 py-2.5 rounded-lg border-2 mb-4 ${
                    theme === 'dark' ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-200'
                  }`}
                  autoFocus
                />
                <label className="block text-sm font-bold mb-2" htmlFor="rename-category-parent">organized under</label>
                <select
                  id="rename-category-parent"
                  value={renameCategoryParent}
                  onChange={(event) => setRenameCategoryParent(event.target.value)}
                  className={`w-full px-4 py-2.5 rounded-lg border-2 mb-4 ${
                    theme === 'dark' ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-200'
                  }`}
                >
                  <option value="">major category</option>
                  {categories
                    .filter(category => category.id !== categoryToRename)
                    .map(category => (
                      <option key={category.id} value={category.id}>{category.name}</option>
                    ))}
                </select>
                {Boolean(categoryBeingEdited?.subcategories?.length && renameCategoryParent) && (
                  <p className="text-xs text-gray-500 -mt-2 mb-4">
                    Its subcategories will move alongside it under the selected major category to keep the hierarchy two levels deep.
                  </p>
                )}
              </>
            )}
            <div className="flex gap-2">
              {categoryToRename && (
                <button
                  onClick={handleRenameCategory}
                  className="flex-1 py-2 bg-blue-300 text-blue-900 rounded-lg border-2 border-blue-400 font-bold hover:bg-blue-400 transition-all"
                >
                  save
                </button>
              )}
              <button
                onClick={() => {
                  setShowRenameCategoryModal(false);
                  setCategoryToRename('');
                  setRenameCategoryInput('');
                  setRenameCategoryParent('');
                }}
                className={`flex-1 py-2 rounded-lg border-2 font-bold transition-all ${
                  theme === 'dark' ? 'bg-gray-700 border-gray-600 hover:bg-gray-600' : 'bg-gray-200 border-gray-300 hover:bg-gray-300'
                }`}
              >
                cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HabitTrackerApp;

