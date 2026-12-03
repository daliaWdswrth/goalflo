# goalflo
A minimalist habit and goal tracking app

## (Current) Features

- **Home dashboard**: Keep the 52-week activity heatmap in view and work through open tasks organized by major category and subcategory
- **Category overviews**: Major categories show their own aggregated stats and subcategories; subcategories open their widgets
- **Category navigation**: Collapse major categories in the desktop sidebar or use the hierarchical mobile picker
- **Category hierarchy**: Organize, rename, promote, demote, and reorder major categories and subcategories
- **Widget management**: Add or delete multiple widgets at once, and drag widgets to reorder them within a category
- **Calendar**: Track your daily progress with emojis and optional notes
- **Goals**: Set and monitor progress, record completion dates, and review completed goals in a collapsible list
- **Tasks**: Track to-dos with optional due dates and see pending work across categories from the home dashboard
- **Habits**: Track weekly goals, chosen weekdays, repeat intervals, monthly targets, or specific dates
- **Milestones**: Organize dated milestones across multiple projects
- **Mood**: Record a daily mood, energy level, and optional note
- **Journal**: Record reflections with collapsible entry, template, and archive sections
- **Resources**: Save links and edit their titles or URLs later
- **Sticky notes**: Keep multiple short, color-coded ideas in a quick-access widget
- **Focus**: Define your current priorities
- **Readable exports**: Download a human-readable text backup alongside your JSON backup

## Tech Stack
- React
- Vite
- Tailwind CSS
- LocalStorage for data persistence

Existing flat categories are migrated automatically and keep their current widgets.

For an agent-oriented product, setup, and habit-planning guide, see [docs/ai-assistant-guide.md](./docs/ai-assistant-guide.md).

## Getting Started
1. Clone the repository
2. Run `npm install`
3. Run `npm run dev`
4. Open `http://localhost:5173`

## Live Demo
[View Live Demo](https://goalflo-v1.vercel.app/)

## Copyright
Copyright © 2026 Goalflo. All rights reserved. See [LICENSE](./LICENSE) for reuse restrictions.
