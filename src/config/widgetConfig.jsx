import { Bookmark, BookOpen, Calendar, CheckSquare, Flame, Flag, Smile, StickyNote, Target, TrendingUp } from 'lucide-react';

export const WIDGET_TYPES = {
  CALENDAR: 'calendar',
  GOAL_MONITOR: 'goal_monitor',
  JOURNAL: 'journal',
  CHECKLIST: 'checklist',
  BOOKMARKS: 'bookmarks',
  FOCUS: 'focus',
  HABIT_TRACKER: 'habit_tracker',
  PROJECT_MILESTONES: 'project_milestones',
  MOOD_TRACKER: 'mood_tracker',
  STICKY_NOTES: 'sticky_notes'
};

export const WIDGET_CONFIG = {
  [WIDGET_TYPES.CALENDAR]: { 
    icon: Calendar, 
    label: 'calendar',
    color: 'bg-blue-200',
    borderColor: 'border-blue-300',
    textColor: 'text-blue-800',
    lightSurface: 'bg-blue-50',
    darkSurface: 'bg-blue-950/30',
    accentBorder: 'border-blue-400',
    minCols: 2,
    minRows: 2
  },
  [WIDGET_TYPES.GOAL_MONITOR]: { 
    icon: TrendingUp, 
    label: 'goals',
    color: 'bg-green-200',
    borderColor: 'border-green-300',
    textColor: 'text-green-800',
    lightSurface: 'bg-green-50',
    darkSurface: 'bg-green-950/30',
    accentBorder: 'border-green-400',
    minCols: 2,
    minRows: 2
  },
  [WIDGET_TYPES.JOURNAL]: { 
    icon: BookOpen, 
    label: 'journal',
    color: 'bg-purple-200',
    borderColor: 'border-purple-300',
    textColor: 'text-purple-800',
    lightSurface: 'bg-purple-50',
    darkSurface: 'bg-purple-950/30',
    accentBorder: 'border-purple-400',
    minCols: 2,
    minRows: 2
  },
  [WIDGET_TYPES.CHECKLIST]: { 
    icon: CheckSquare, 
    label: 'tasks',
    color: 'bg-pink-200',
    borderColor: 'border-pink-300',
    textColor: 'text-pink-800',
    lightSurface: 'bg-pink-50',
    darkSurface: 'bg-pink-950/30',
    accentBorder: 'border-pink-400',
    minCols: 2,
    minRows: 2
  },
  [WIDGET_TYPES.BOOKMARKS]: { 
    icon: Bookmark, 
    label: 'resources',
    color: 'bg-yellow-200',
    borderColor: 'border-yellow-300',
    textColor: 'text-yellow-800',
    lightSurface: 'bg-amber-50',
    darkSurface: 'bg-amber-950/30',
    accentBorder: 'border-amber-400',
    minCols: 2,
    minRows: 2
  },
  [WIDGET_TYPES.FOCUS]: { 
    icon: Target, 
    label: 'focus',
    color: 'bg-cyan-200',
    borderColor: 'border-cyan-300',
    textColor: 'text-cyan-800',
    lightSurface: 'bg-cyan-50',
    darkSurface: 'bg-cyan-950/30',
    accentBorder: 'border-cyan-400',
    minCols: 2,
    minRows: 1
  },
  [WIDGET_TYPES.HABIT_TRACKER]: {
    icon: Flame,
    label: 'habits',
    color: 'bg-orange-200',
    borderColor: 'border-orange-300',
    textColor: 'text-orange-800',
    lightSurface: 'bg-orange-50',
    darkSurface: 'bg-orange-950/30',
    accentBorder: 'border-orange-400',
    minCols: 2,
    minRows: 2
  },
  [WIDGET_TYPES.PROJECT_MILESTONES]: {
    icon: Flag,
    label: 'milestones',
    color: 'bg-teal-200',
    borderColor: 'border-teal-300',
    textColor: 'text-teal-800',
    lightSurface: 'bg-teal-50',
    darkSurface: 'bg-teal-950/30',
    accentBorder: 'border-teal-400',
    minCols: 2,
    minRows: 2
  },
  [WIDGET_TYPES.MOOD_TRACKER]: {
    icon: Smile,
    label: 'mood',
    color: 'bg-rose-200',
    borderColor: 'border-rose-300',
    textColor: 'text-rose-800',
    lightSurface: 'bg-rose-50',
    darkSurface: 'bg-rose-950/30',
    accentBorder: 'border-rose-400',
    minCols: 2,
    minRows: 2
  },
  [WIDGET_TYPES.STICKY_NOTES]: {
    icon: StickyNote,
    label: 'sticky notes',
    color: 'bg-lime-200',
    borderColor: 'border-lime-300',
    textColor: 'text-lime-900',
    lightSurface: 'bg-lime-50',
    darkSurface: 'bg-lime-950/30',
    accentBorder: 'border-lime-400',
    minCols: 2,
    minRows: 1
  }
};
