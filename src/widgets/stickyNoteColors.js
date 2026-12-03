export const STICKY_NOTE_COLORS = {
  yellow: {
    label: 'sunshine',
    light: 'bg-yellow-100 border-yellow-300',
    dark: 'bg-yellow-950/50 border-yellow-800'
  },
  pink: {
    label: 'rose',
    light: 'bg-pink-100 border-pink-300',
    dark: 'bg-pink-950/50 border-pink-800'
  },
  blue: {
    label: 'sky',
    light: 'bg-sky-100 border-sky-300',
    dark: 'bg-sky-950/50 border-sky-800'
  },
  green: {
    label: 'mint',
    light: 'bg-emerald-100 border-emerald-300',
    dark: 'bg-emerald-950/50 border-emerald-800'
  }
};

export const getStickyNoteColorClass = (color, theme) => {
  const palette = STICKY_NOTE_COLORS[color] || STICKY_NOTE_COLORS.yellow;
  return theme === 'dark' ? palette.dark : palette.light;
};
