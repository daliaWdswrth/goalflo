import React from 'react';
import { getStickyNoteColorClass } from '../stickyNoteColors';

export const StickyNotesPreview = ({ data, theme }) => {
  const notes = data.notes || [];

  if (notes.length === 0) {
    return <div className="text-sm italic text-gray-500">no quick ideas yet</div>;
  }

  return (
    <div className="grid grid-cols-2 gap-2">
      {notes.slice(0, 4).map(note => (
        <div
          key={note.id}
          className={`min-w-0 rounded-lg border-2 p-2 text-xs leading-relaxed ${getStickyNoteColorClass(note.color, theme)}`}
        >
          <p className="line-clamp-4 whitespace-pre-wrap break-words">{note.text}</p>
        </div>
      ))}
      {notes.length > 4 && (
        <p className="col-span-2 text-xs italic text-gray-500">+{notes.length - 4} more ideas</p>
      )}
    </div>
  );
};
