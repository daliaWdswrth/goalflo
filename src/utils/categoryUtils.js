export const DEFAULT_CATEGORIES = ['personal', 'work', 'health'].map(name => ({
  id: name,
  name,
  subcategories: []
}));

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
            name: subcategory.name
          }))
        : [];

      return { id, name: category.name, subcategories };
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
