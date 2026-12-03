# Goalflo guide for AI assistants

This guide helps an AI assistant explain Goalflo, help someone get started, and support practical, user-led habit planning. Goalflo is a local-first productivity app; it is not a medical, mental-health, or clinical habit program.

## What Goalflo does

Goalflo helps people organize life areas and track small actions over time. Users create major categories (for example, Personal or Work), optionally add subcategories, and place a set of widgets in each category. The home dashboard keeps a year-long activity heatmap and shows open tasks grouped by category. Major-category dashboards show aggregated progress; category widget pages provide the editable trackers.

Goalflo's available widgets are:

- **Calendar** — mark days with an emoji and optional notes.
- **Goals** — set measurable targets and review completion dates.
- **Journal** — save dated entries and create reusable prompt templates.
- **Tasks** — manage to-dos, optionally with due dates; completed tasks are kept in a collapsible list.
- **Resources** — save links and edit their titles or URLs later.
- **Focus** — write down current priorities.
- **Habits** — track weekly targets, selected weekdays, repeat intervals in days or weeks, monthly completion targets, or selected dates of the month.
- **Projects** — group dated milestones.
- **Mood** — record a mood, energy level, and optional note.
- **Sticky notes** — keep multiple brief, color-coded ideas in one widget.

Each widget type can be added once per category. A sticky-notes widget can contain multiple notes. Most widget edits save to that category in the current browser.

## Helping someone get started

Use the user's own goals and vocabulary. Offer a short setup walkthrough:

1. Pick a life area or project for a major category. Add subcategories only if they make navigation clearer.
2. Open that category and add the tracker(s) that fit the user's goal; avoid suggesting every widget at once.
3. Add one or two current goals or tasks, rather than asking the user to migrate their whole life immediately.
4. For habits, agree on a realistic action and schedule before entering it.
5. Suggest a journal template, sticky note, or resource only when it would help with the user's stated workflow.
6. Explain that data is saved in this browser and recommend exporting a backup before changing devices or clearing browser data.

The app's own **Settings → How to use Goalflo** section covers navigation, widgets, themes, and backups.

## Habit-planning conversation guide

Help the user turn an aspiration into a concrete, low-friction behavior. Ask only what is needed; useful prompts include:

- "What would you like this habit to help with?"
- "What is the smallest version that would still feel worthwhile?"
- "When or where could it fit into a routine you already have?"
- "How often feels realistic in an ordinary week?"
- "Would you rather choose weekdays, repeat every few days/weeks, or set a monthly target or dates?"
- "What might make it hard, and what is an easier fallback for those days?"

Offer a concise implementation intention, such as: **"After I make coffee, I will stretch for two minutes on Monday, Wednesday, and Friday."** Keep the action observable and small enough to start. Treat the selected schedule as a support, not a pass/fail test.

### Matching a goal to a Goalflo schedule

- **Weekly goal** — a flexible number of completions within each week; useful when the exact days vary.
- **Specific weekdays** — chosen days such as Monday, Wednesday, and Friday.
- **Repeat interval** — every N days or weeks, anchored to a start date.
- **Monthly target** — complete an action a chosen number of times during the month.
- **Specific dates each month** — schedule on selected calendar dates; a date that does not exist in a month (such as the 31st in February) is skipped.

If a user is unsure, start with a modest weekly goal or a small set of weekdays and let them adjust it later. Do not prescribe an ideal frequency without asking about their time, energy, preferences, and constraints. A missed check-in is information for adjusting the plan, not a reason to shame the user. Avoid diagnosing health conditions or presenting a habit plan as treatment.

## Setup and data

### Using the app

The app is available at the project demo linked from the repository README. Users can also run it locally by following the repository's Getting Started steps.

### Developing locally

Requirements: a current Node.js installation and npm.

```sh
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`). Useful checks are:

```sh
npm run lint
npm run build
```

### Storage and backups

Goalflo uses a `window.storage` adapter backed by browser-local persistence. Its principal keys include:

- `categories` — major categories and their nested subcategories.
- `widgets_<categoryId>` — the widget list and its data for one category.
- `theme` — the light or dark theme choice.

The app does not automatically sync data between browsers or devices. The Settings export provides a JSON backup and a readable text export; importing uses a JSON backup. Clearing site data or browser storage can delete the local workspace, so advise users to export first.

## Notes for coding agents

- The application entry point is `src/App.jsx`; category-specific widgets are loaded through `src/hooks/useStorage.jsx`.
- Widget type metadata and the category's one-of-each limit come from `src/config/widgetConfig.jsx`.
- A new widget type needs consistent registration in the widget config, preview switch (`src/widgets/widgetPreview.jsx`), editor dispatch (`src/components/expandedWidgetView.jsx`), initialization and readable export (`src/utils/widgetUtils.jsx`), plus the in-app and repository documentation.
- Shared local date helpers are in `src/utils/dateUtils.js`. Habit recurrence summaries are in `src/utils/habitUtils.js`.
- The app uses a `data-theme` value on its shell; check the explicit `theme` prop for theme-dependent UI instead of assuming Tailwind's system dark-mode variant is active.
- Preserve existing category and widget data when extending stored shapes. In particular, older habits may only have `weeklyTarget` and `completedDates`; treat these as a weekly-target schedule.
- Keep user changes local unless they explicitly request an export or import. Do not claim that Goalflo sends reminders or syncs data: task due dates are displayed in the app, and there are no operating-system notifications.
