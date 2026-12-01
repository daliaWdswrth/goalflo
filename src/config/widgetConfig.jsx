import { Bookmark, BookOpen, Calendar, CheckSquare, Flame, Flag, Smile, Target, TrendingUp } from 'lucide-react';

export const WIDGET_TYPES = {
  CALENDAR: 'calendar',
  GOAL_MONITOR: 'goal_monitor',
  JOURNAL: 'journal',
  CHECKLIST: 'checklist',
  BOOKMARKS: 'bookmarks',
  FOCUS: 'focus',
  HABIT_TRACKER: 'habit_tracker',
  PROJECT_MILESTONES: 'project_milestones',
  MOOD_TRACKER: 'mood_tracker'
};

export const WIDGET_CONFIG = {
  [WIDGET_TYPES.CALENDAR]: { 
    icon: Calendar, 
    label: 'calendar',
    color: 'bg-blue-200',
    borderColor: 'border-blue-300',
    textColor: 'text-blue-800',
    minCols: 2,
    minRows: 2
  },
  [WIDGET_TYPES.GOAL_MONITOR]: { 
    icon: TrendingUp, 
    label: 'goals',
    color: 'bg-green-200',
    borderColor: 'border-green-300',
    textColor: 'text-green-800',
    minCols: 2,
    minRows: 2
  },
  [WIDGET_TYPES.JOURNAL]: { 
    icon: BookOpen, 
    label: 'journal',
    color: 'bg-purple-200',
    borderColor: 'border-purple-300',
    textColor: 'text-purple-800',
    minCols: 2,
    minRows: 2
  },
  [WIDGET_TYPES.CHECKLIST]: { 
    icon: CheckSquare, 
    label: 'tasks',
    color: 'bg-pink-200',
    borderColor: 'border-pink-300',
    textColor: 'text-pink-800',
    minCols: 2,
    minRows: 2
  },
  [WIDGET_TYPES.BOOKMARKS]: { 
    icon: Bookmark, 
    label: 'resources',
    color: 'bg-yellow-200',
    borderColor: 'border-yellow-300',
    textColor: 'text-yellow-800',
    minCols: 2,
    minRows: 2
  },
  [WIDGET_TYPES.FOCUS]: { 
    icon: Target, 
    label: 'focus',
    color: 'bg-cyan-200',
    borderColor: 'border-cyan-300',
    textColor: 'text-cyan-800',
    minCols: 2,
    minRows: 1
  },
  [WIDGET_TYPES.HABIT_TRACKER]: {
    icon: Flame,
    label: 'habits',
    color: 'bg-orange-200',
    borderColor: 'border-orange-300',
    textColor: 'text-orange-800',
    minCols: 2,
    minRows: 2
  },
  [WIDGET_TYPES.PROJECT_MILESTONES]: {
    icon: Flag,
    label: 'milestones',
    color: 'bg-teal-200',
    borderColor: 'border-teal-300',
    textColor: 'text-teal-800',
    minCols: 2,
    minRows: 2
  },
  [WIDGET_TYPES.MOOD_TRACKER]: {
    icon: Smile,
    label: 'mood',
    color: 'bg-rose-200',
    borderColor: 'border-rose-300',
    textColor: 'text-rose-800',
    minCols: 2,
    minRows: 2
  }
};
