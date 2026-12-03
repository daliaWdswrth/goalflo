import { useState, useEffect } from 'react';
import { DEFAULT_CATEGORIES, normalizeCategories } from '../utils/categoryUtils';


export const useStorage = (activeCategory) => {
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [storedWidgets, setStoredWidgets] = useState({ categoryId: activeCategory, widgets: [] });
  const [theme, setTheme] = useState('light');
  const [isLoading, setIsLoading] = useState(true);
  const widgets = storedWidgets.categoryId === activeCategory ? storedWidgets.widgets : [];
  const setWidgets = (newWidgets) => {
    setStoredWidgets({ categoryId: activeCategory, widgets: newWidgets });
  };

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const categoriesResult = await window.storage.get('categories');
        if (categoriesResult) {
          const storedCategories = JSON.parse(categoriesResult.value);
          const normalizedCategories = normalizeCategories(storedCategories);
          setCategories(normalizedCategories);
          if (JSON.stringify(storedCategories) !== JSON.stringify(normalizedCategories)) {
            await window.storage.set('categories', JSON.stringify(normalizedCategories));
          }
        }

        const themeResult = await window.storage.get('theme');
        if (themeResult) {
          setTheme(themeResult.value);
        }
      } catch (error) {
        console.error('Error loading workspace:', error);
      }
      setIsLoading(false);
    };

    loadData();
  }, []);

  useEffect(() => {
    if (isLoading) return;

    let isCurrent = true;

    const loadCategoryWidgets = async () => {
      try {
        const widgetsKey = `widgets_${activeCategory}`;
        const result = await window.storage.get(widgetsKey);
        if (result && isCurrent) {
          setStoredWidgets({ categoryId: activeCategory, widgets: JSON.parse(result.value) });
        } else if (isCurrent) {
          setStoredWidgets({ categoryId: activeCategory, widgets: [] });
        }
      } catch (error) {
        console.error(`Error loading widgets for ${activeCategory}:`, error);
        if (isCurrent) setStoredWidgets({ categoryId: activeCategory, widgets: [] });
      }
    };

    loadCategoryWidgets();
    return () => {
      isCurrent = false;
    };
  }, [activeCategory, isLoading]);

  const saveWidgets = async (newWidgets) => {
    try {
      const widgetsKey = `widgets_${activeCategory}`;
      const result = await window.storage.set(widgetsKey, JSON.stringify(newWidgets));
      return !!result;
    } catch (error) {
      console.error('Error saving widgets:', error);
      return false;
    }
  };

  const saveCategories = async (newCategories) => {
    try {
      const result = await window.storage.set('categories', JSON.stringify(newCategories));
      return !!result;
    } catch (error) {
      console.error('Error saving categories:', error);
      return false;
    }
  };

  const saveTheme = async (newTheme) => {
    try {
      await window.storage.set('theme', newTheme);
    } catch (error) {
      console.error('Error saving theme:', error);
    }
  };

  return {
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
  };
};