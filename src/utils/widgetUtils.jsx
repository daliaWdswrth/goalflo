import React from 'react';
import { WIDGET_TYPES, WIDGET_CONFIG } from '../config/widgetConfig';
import { formatDateKey, getLocalDateKey } from './dateUtils';
import { getHabitScheduleLabel } from './habitUtils';

export const formatCalendarData = (data) => {
  let text = '';
  const markedDates = data.markedDates || {};
  const dateKeys = Object.keys(markedDates).sort();
  
  if (dateKeys.length === 0) {
    text += 'No dates marked yet.\n';
  } else {
    text += `Total marked days: ${dateKeys.length}\n\n`;
    dateKeys.forEach(dateKey => {
      const parts = dateKey.split('-');
      const date = new Date(parseInt(parts[0]), parseInt(parts[1]), parseInt(parts[2]));
      const emoji = markedDates[dateKey].emoji || '✓';
      text += `  ${date.toLocaleDateString('en-US', { 
        weekday: 'short', 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
      })} - ${emoji}\n`;
      if (markedDates[dateKey].note) {
        text += `     Note: ${markedDates[dateKey].note.replace(/\n/g, '\n     ')}\n`;
      }
    });
  }
  return text;
};

export const formatHabitTrackerData = (data) => {
  const habits = data.habits || [];
  if (habits.length === 0) return 'No habits set yet.\n';
  return habits.map(habit => {
    const dates = habit.completedDates || [];
    return `Habit: ${habit.name}\nSchedule: ${getHabitScheduleLabel(habit)}\nCheck-ins: ${dates.length}\nDates: ${dates.join(', ') || 'none'}\n`;
  }).join('\n');
};

export const formatStickyNotesData = (data) => {
  const notes = data.notes || [];
  if (notes.length === 0) return 'No quick ideas saved yet.\n';
  return notes.map((note, index) => `${index + 1}. ${note.text}\n`).join('\n');
};

export const formatProjectMilestonesData = (data) => {
  const projects = data.projects || [];
  if (projects.length === 0) return 'No projects set yet.\n';
  return projects.map(project => {
    const milestones = project.milestones || [];
    const lines = [`Project: ${project.name}`, `Progress: ${milestones.filter(item => item.completed).length}/${milestones.length} milestones complete`];
    if (milestones.length === 0) lines.push('No milestones yet.');
    milestones.forEach(milestone => {
      const status = milestone.completed ? 'Complete' : 'In Progress';
      const dueDate = milestone.dueDate ? `, due ${formatDateKey(milestone.dueDate)}` : '';
      const completedDate = milestone.completedAt ? `, completed ${new Date(milestone.completedAt).toLocaleDateString()}` : '';
      lines.push(`  - ${milestone.title}: ${status}${dueDate}${completedDate}`);
    });
    return lines.join('\n');
  }).join('\n\n');
};

export const formatMoodTrackerData = (data) => {
  const entries = [...(data.entries || [])].sort((left, right) => left.date.localeCompare(right.date));
  if (entries.length === 0) return 'No mood check-ins yet.\n';
  return entries.map(entry => {
    const lines = [`${formatDateKey(entry.date)}: ${entry.mood}, energy ${entry.energy}/5`];
    if (entry.note) lines.push(`  Note: ${entry.note.replace(/\n/g, '\n  ')}`);
    return lines.join('\n');
  }).join('\n\n');
};

export const formatGoalsData = (data) => {
  let text = '';
  const goals = data.goals || [];
  
  if (goals.length === 0) {
    text += 'No goals set yet.\n';
  } else {
    text += `Total goals: ${goals.length}\n\n`;
    goals.forEach((goal, index) => {
      const progress = Number(goal.target) > 0
        ? Math.round((Number(goal.current) / Number(goal.target)) * 100)
        : 0;
      const isComplete = Number(goal.target) > 0 && Number(goal.current) >= Number(goal.target);
      text += `  ${index + 1}. ${goal.name}\n`;
      text += `     Progress: ${goal.current}/${goal.target} (${progress}%)\n`;
      text += `     Status: ${isComplete ? '✓ Complete' : '○ In Progress'}\n`;
      if (isComplete) {
        const completionDate = goal.completedAt
          ? new Date(goal.completedAt).toLocaleDateString()
          : 'not recorded';
        text += `     Completed: ${completionDate}\n`;
      }
      text += '\n';
    });
  }
  return text;
};

export const formatJournalData = (data) => {
  let text = '';
  const entries = data.entries || [];
  const templates = data.templates || [];

  if (templates.length > 0) {
    text += `Saved entry templates: ${templates.length}\n`;
    templates.forEach(template => {
      text += `  ${template.name}\n`;
      (template.prompts || '').split('\n').filter(Boolean).forEach(prompt => {
        text += `    - ${prompt}\n`;
      });
    });
    text += '\n';
  }

  if (entries.length === 0) {
    text += templates.length ? 'No journal entries yet.\n' : 'No journal entries or templates yet.\n';
  } else {
    text += `Total entries: ${entries.length}\n\n`;
    entries.forEach((entry, index) => {
      const date = new Date(entry.date);
      text += `  Entry ${index + 1} - ${date.toLocaleDateString('en-US', { 
        weekday: 'long',
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      })}\n`;
      text += `  ${'-'.repeat(45)}\n`;
      if (entry.templateName) text += `  Template: ${entry.templateName}\n`;
      text += `  ${String(entry.content || '').replace(/\n/g, '\n  ')}\n\n`;
    });
  }
  return text;
};

export const formatChecklistData = (data) => {
  let text = '';
  const items = data.items || [];
  const completed = items.filter(i => i.completed).length;
  const total = items.length;
  
  if (items.length === 0) {
    text += 'No tasks yet.\n';
  } else {
    text += `Total tasks: ${total} (${completed} completed, ${total - completed} active)\n\n`;
    
    const activeTasks = items.filter(i => !i.completed);
    const completedTasks = items.filter(i => i.completed);
    
    if (activeTasks.length > 0) {
      text += 'Active Tasks:\n';
      activeTasks.forEach(item => {
        const dueDate = item.dueDate ? ` (due ${formatDateKey(item.dueDate)})` : '';
        text += `  ☐ ${item.text}${dueDate}\n`;
      });
      text += '\n';
    }
    
    if (completedTasks.length > 0) {
      text += 'Completed Tasks:\n';
      completedTasks.forEach(item => {
        text += `  ☑ ${item.text}\n`;
      });
    }
  }
  return text;
};

export const formatBookmarksData = (data) => {
  let text = '';
  const links = data.links || [];
  
  if (links.length === 0) {
    text += 'No bookmarks yet.\n';
  } else {
    text += `Total bookmarks: ${links.length}\n\n`;
    links.forEach((link, index) => {
      text += `  ${index + 1}. ${link.title}\n`;
      text += `     ${link.url}\n\n`;
    });
  }
  return text;
};

export const formatFocusData = (data) => {
  let text = '';
  if (!data.focus) {
    text += 'No focus set yet.\n';
  } else {
    text += 'Current Focus:\n';
    text += `  ${data.focus.replace(/\n/g, '\n  ')}\n`;
  }
  return text;
};

export const generateReadableExport = (allData) => {
  let text = '='.repeat(60) + '\n';
  text += 'goalflo DATA EXPORT\n';
  text += `Date: ${new Date().toLocaleString()}\n`;
  text += '='.repeat(60) + '\n\n';

  const categoriesData = allData['categories'];
  let storedCategories;
  try {
    storedCategories = categoriesData ? JSON.parse(categoriesData) : ['personal', 'work', 'health'];
  } catch (error) {
    storedCategories = [];
    text += `Warning: Could not read saved categories (${error instanceof Error ? error.message : String(error)}).\n\n`;
  }
  const categories = storedCategories.map(category => typeof category === 'string'
    ? { id: category, name: category, subcategories: [] }
    : { ...category, subcategories: Array.isArray(category?.subcategories) ? category.subcategories : [] });
  
  const theme = allData['theme'] || 'light';
  text += `Theme: ${theme}\n\n`;
  
  const writeCategory = (category, parentName = '') => {
    const widgetsKey = `widgets_${category.id}`;
    const widgetsData = allData[widgetsKey];
    const subcategories = Array.isArray(category.subcategories) ? category.subcategories : [];
    const categoryPath = parentName ? `${parentName} / ${category.name}` : category.name;
    text += '='.repeat(60) + '\n';
    text += `CATEGORY: ${categoryPath.toUpperCase()}\n`;
    text += '='.repeat(60) + '\n\n';

    if (!widgetsData) {
      text += 'No widgets in this category.\n\n';
    } else {
      let widgets;
      try {
        widgets = JSON.parse(widgetsData);
        if (!Array.isArray(widgets)) throw new Error('Stored widgets are not a list.');
      } catch (error) {
        text += `Could not read this category’s widgets: ${error instanceof Error ? error.message : String(error)}\n`;
        text += 'Use the JSON backup to inspect the original stored data.\n\n';
        widgets = [];
      }

      widgets.forEach(widget => {
        text += '-'.repeat(50) + '\n';
        text += `Widget: ${WIDGET_CONFIG[widget.type]?.label || widget.type}\n`;
        text += '-'.repeat(50) + '\n';

        try {
          switch(widget.type) {
          case 'calendar':
            text += formatCalendarData(widget.data);
            break;
          case 'goal_monitor':
            text += formatGoalsData(widget.data);
            break;
          case 'journal':
            text += formatJournalData(widget.data);
            break;
          case 'checklist':
            text += formatChecklistData(widget.data);
            break;
          case 'bookmarks':
            text += formatBookmarksData(widget.data);
            break;
          case 'focus':
            text += formatFocusData(widget.data);
            break;
          case WIDGET_TYPES.HABIT_TRACKER:
            text += formatHabitTrackerData(widget.data);
            break;
          case WIDGET_TYPES.PROJECT_MILESTONES:
            text += formatProjectMilestonesData(widget.data);
            break;
          case WIDGET_TYPES.MOOD_TRACKER:
            text += formatMoodTrackerData(widget.data);
            break;
          case WIDGET_TYPES.STICKY_NOTES:
            text += formatStickyNotesData(widget.data);
            break;
          default:
            text += `No readable formatter is available for this widget type (${widget.type}).\n`;
            break;
          }
        } catch (error) {
          text += `Could not format this widget: ${error instanceof Error ? error.message : String(error)}\n`;
          text += 'Use the JSON backup to inspect the original stored data.\n';
        }

        text += '\n';
      });
    }

    subcategories.forEach(subcategory => writeCategory(subcategory, category.name));
  };

  categories.forEach(category => writeCategory(category));
  text += '='.repeat(60) + '\n';
  text += 'END OF EXPORT\n';
  text += '='.repeat(60) + '\n';
  
  return text;
};

export const initializeWidgetData = (type) => {
  switch(type) {
    case WIDGET_TYPES.CALENDAR:
      return { markedDates: {} };
    case WIDGET_TYPES.GOAL_MONITOR:
      return { goals: [] };
    case WIDGET_TYPES.JOURNAL:
      return { entries: [], templates: [] };
    case WIDGET_TYPES.CHECKLIST:
      return { items: [] };
    case WIDGET_TYPES.BOOKMARKS:
      return { links: [] };
    case WIDGET_TYPES.FOCUS:
      return { focus: '' };
    case WIDGET_TYPES.HABIT_TRACKER:
      return { habits: [] };
    case WIDGET_TYPES.PROJECT_MILESTONES:
      return { projects: [] };
    case WIDGET_TYPES.MOOD_TRACKER:
      return { entries: [] };
    case WIDGET_TYPES.STICKY_NOTES:
      return { notes: [] };
    default:
      return {};
  }
};

const startTextDownload = (content, mimeType, filename) => {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';

  try {
    document.body.appendChild(link);
    link.click();
  } finally {
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
};

export const exportAllData = async () => {
  const allData = {};

  const result = await window.storage.list();
  if (!result || !Array.isArray(result.keys)) {
    throw new Error('Could not read stored data.');
  }
  for (const key of result.keys) {
    const data = await window.storage.get(key);
    if (!data) {
      throw new Error(`Could not read stored data for "${key}".`);
    }
    allData[key] = data.value;
  }

  const date = getLocalDateKey();
  const jsonFilename = `goalflo-backup-${date}.json`;
  const textFilename = `goalflo-backup-readable-${date}.txt`;
  const dataText = JSON.stringify(allData, null, 2);
  let readableText = null;
  const errors = [];

  try {
    readableText = generateReadableExport(allData);
  } catch (error) {
    console.error('Readable export generation error:', error);
    const message = error instanceof Error ? error.message : String(error);
    errors.push(`Readable text file: ${message}`);
  }

  const downloads = [
    { type: 'application/json', filename: jsonFilename, content: dataText, key: 'jsonStarted' },
    ...(readableText === null
      ? []
      : [{ type: 'text/plain', filename: textFilename, content: readableText, key: 'textStarted' }])
  ];
  const resultStatus = { jsonStarted: false, textStarted: false, errors };

  for (const download of downloads) {
    try {
      const content = download.key === 'textStarted' ? `\uFEFF${download.content}` : download.content;
      startTextDownload(content, `${download.type};charset=utf-8`, download.filename);
      resultStatus[download.key] = true;
    } catch (error) {
      console.error(`Export download error (${download.filename}):`, error);
      const message = error instanceof Error ? error.message : String(error);
      resultStatus.errors.push(`${download.filename}: ${message}`);
    }
  }

  return resultStatus;
};

export const importData = async (file) => {
  let importedCount = 0;
  try {
    const text = await file.text();
    const data = JSON.parse(text);
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      throw new Error('The selected file does not contain a valid Goalflo backup.');
    }
    
    for (const [key, value] of Object.entries(data)) {
      const saved = await window.storage.set(key, value);
      if (!saved) {
        throw new Error(`Could not restore "${key}".`);
      }
      importedCount += 1;
    }
    
    return { success: true, importedCount };
  } catch (error) {
    console.error('Import error:', error);
    const message = error instanceof Error ? error.message : String(error);
    return { success: false, importedCount, message };
  }
};