export const DEFAULT_CATEGORIES = ['personal', 'work', 'health'].map(name => ({
  id: name,
  name,
  subcategories: []
}));

export const CATEGORY_COLORS = {
  blue: { label: 'blue', light: 'bg-blue-100 border-blue-300 text-blue-900', dark: 'bg-blue-950 border-blue-700 text-blue-100', dot: 'bg-blue-500' },
  green: { label: 'green', light: 'bg-green-100 border-green-300 text-green-900', dark: 'bg-green-950 border-green-700 text-green-100', dot: 'bg-green-500' },
  orange: { label: 'orange', light: 'bg-orange-100 border-orange-300 text-orange-900', dark: 'bg-orange-950 border-orange-700 text-orange-100', dot: 'bg-orange-500' },
  pink: { label: 'pink', light: 'bg-pink-100 border-pink-300 text-pink-900', dark: 'bg-pink-950 border-pink-700 text-pink-100', dot: 'bg-pink-500' },
  purple: { label: 'purple', light: 'bg-purple-100 border-purple-300 text-purple-900', dark: 'bg-purple-950 border-purple-700 text-purple-100', dot: 'bg-purple-500' },
  teal: { label: 'teal', light: 'bg-teal-100 border-teal-300 text-teal-900', dark: 'bg-teal-950 border-teal-700 text-teal-100', dot: 'bg-teal-500' },
  yellow: { label: 'yellow', light: 'bg-yellow-100 border-yellow-300 text-yellow-900', dark: 'bg-yellow-950 border-yellow-700 text-yellow-100', dot: 'bg-yellow-500' }
};

export const normalizeCategories = (categories) => {
  if (!Array.isArray(categories)) {
    return DEFAULT_CATEGORIES;
  }

  return categories
    .map(category => {
      if (typeof category === 'string') {
        return { id: category, name: category, subcategories: [] };
      }

      if (!category || typeof category !== 'object' || typeof category.name !== 'string') {
        return null;
      }

      const id = typeof category.id === 'string' ? category.id : category.name;
      const subcategories = Array.isArray(category.subcategories)
        ? category.subcategories
          .filter(subcategory => subcategory && typeof subcategory.name === 'string')
          .map(subcategory => ({
            id: typeof subcategory.id === 'string' ? subcategory.id : subcategory.name,
            name: subcategory.name,
            ...(typeof subcategory.emoji === 'string' ? { emoji: subcategory.emoji } : {}),
            ...(Object.hasOwn(CATEGORY_COLORS, subcategory.color) ? { color: subcategory.color } : {})
          }))
        : [];

      return {
        id,
        name: category.name,
        subcategories,
        ...(typeof category.emoji === 'string' ? { emoji: category.emoji } : {}),
        ...(Object.hasOwn(CATEGORY_COLORS, category.color) ? { color: category.color } : {})
      };
    })
    .filter(Boolean);
};

export const flattenCategories = (categories) =>
  categories.flatMap(category => [
    category,
    ...category.subcategories.map(subcategory => ({
      ...subcategory,
      parentId: category.id,
      parentName: category.name
    }))
  ]);

export const createCategoryId = () =>
  `category-${globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`}`;
