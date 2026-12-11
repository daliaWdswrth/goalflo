import React from 'react';
import { WIDGET_TYPES } from '../config/widgetConfig';
import { CalendarPreview } from './previews/calendarPreview';
import { GoalMonitorPreview } from './previews/goalPreview';
import { JournalPreview } from './previews/journalPreview';
import { FocusPreview } from './previews/focusPreview';
import { ChecklistPreview } from './previews/checklistPreview';
import { BookmarksPreview } from './previews/bookmarksPreview';
import { HabitTrackerPreview } from './previews/habitTrackerPreview';
import { ProjectMilestonesPreview } from './previews/projectMilestonesPreview';
import { MoodTrackerPreview } from './previews/moodTrackerPreview';
import { StickyNotesPreview } from './previews/stickyNotesPreview';

export const WidgetPreview = ({ widget, theme, onUpdate }) => {
  switch(widget.type) {
    case WIDGET_TYPES.CALENDAR:
      return <CalendarPreview data={widget.data} theme={theme} />;
    case WIDGET_TYPES.GOAL_MONITOR:
      return <GoalMonitorPreview data={widget.data} theme={theme} />;
    case WIDGET_TYPES.JOURNAL:
      return <JournalPreview data={widget.data} theme={theme} />;
    case WIDGET_TYPES.CHECKLIST:
      return <ChecklistPreview data={widget.data} theme={theme} onUpdate={onUpdate} />;
    case WIDGET_TYPES.BOOKMARKS:
      return <BookmarksPreview data={widget.data} theme={theme} />;
    case WIDGET_TYPES.FOCUS:
      return <FocusPreview data={widget.data} theme={theme} />;
    case WIDGET_TYPES.HABIT_TRACKER:
      return <HabitTrackerPreview data={widget.data} theme={theme} onUpdate={onUpdate} />;
    case WIDGET_TYPES.PROJECT_MILESTONES:
      return <ProjectMilestonesPreview data={widget.data} theme={theme} />;
    case WIDGET_TYPES.MOOD_TRACKER:
      return <MoodTrackerPreview data={widget.data} theme={theme} />;
    case WIDGET_TYPES.STICKY_NOTES:
      return <StickyNotesPreview data={widget.data} theme={theme} />;
    default:
      return null;
  }
};