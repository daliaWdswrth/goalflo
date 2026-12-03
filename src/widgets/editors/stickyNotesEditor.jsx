import React, { useState } from 'react';
import { createId } from '../../utils/idUtils';
import { getStickyNoteColorClass, STICKY_NOTE_COLORS } from '../stickyNoteColors';

export const StickyNotesEditor = ({ data, onUpdate, theme, inputClass }) => {
  const [newNote, setNewNote] = useState('');
  const [newColor, setNewColor] = useState('yellow');
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [editingText, setEditingText] = useState('');
  const [editingColor, setEditingColor] = useState('yellow');
  const notes = data.notes || [];

  const addNote = () => {
    if (!newNote.trim()) return;
    onUpdate({
      ...data,
      notes: [{ id: createId(), text: newNote.trim(), color: newColor }, ...notes]
    });
    setNewNote('');
  };

  const startEditing = (note) => {
    setEditingNoteId(note.id);
    setEditingText(note.text);
    setEditingColor(note.color || 'yellow');
  };

  const saveEdit = () => {
    if (!editingText.trim()) return;
    onUpdate({
      ...data,
      notes: notes.map(note => note.id === editingNoteId
        ? { ...note, text: editingText.trim(), color: editingColor }
        : note)
    });
    setEditingNoteId(null);
    setEditingText('');
  };

  const deleteNote = (id) => {
    onUpdate({ ...data, notes: notes.filter(note => note.id !== id) });
  };

  const renderColorSelect = (value, onChange, label) => (
    <label className="flex items-center gap-2 text-sm font-semibold">
      <span>{label}</span>
      <select
        value={value}
        onChange={event => onChange(event.target.value)}
        className={`rounded-lg border-2 px-2 py-2 ${inputClass}`}
        aria-label={label}
      >
        {Object.entries(STICKY_NOTE_COLORS).map(([color, palette]) => (
          <option key={color} value={color}>{palette.label}</option>
        ))}
      </select>
    </label>
  );

  return (
    <div className="space-y-4">
      <section className={`rounded-xl border-2 p-4 ${theme === 'dark' ? 'border-lime-800 bg-lime-950/20' : 'border-lime-200 bg-lime-50'}`}>
        <h3 className="mb-2 font-bold">capture an idea</h3>
        <textarea
          value={newNote}
          onChange={event => setNewNote(event.target.value)}
          onKeyDown={event => {
            if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') addNote();
          }}
          rows={3}
          maxLength={2000}
          placeholder="write a quick idea to come back to..."
          aria-label="New sticky note"
          className={`w-full resize-y rounded-lg border-2 px-3 py-2 ${inputClass}`}
        />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          {renderColorSelect(newColor, setNewColor, 'note color')}
          <button
            type="button"
            onClick={addNote}
            disabled={!newNote.trim()}
            className="rounded-lg border-2 border-lime-500 bg-lime-500 px-4 py-2 font-bold text-white transition-colors hover:bg-lime-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            add note
          </button>
        </div>
      </section>

      {notes.length === 0 ? (
        <p className="py-4 text-center text-sm italic text-gray-500">your quick ideas will show up here</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {notes.map(note => (
            <article
              key={note.id}
              className={`min-w-0 rounded-lg border-2 p-3 shadow-sm ${getStickyNoteColorClass(note.color, theme)}`}
            >
              {editingNoteId === note.id ? (
                <>
                  <textarea
                    value={editingText}
                    onChange={event => setEditingText(event.target.value)}
                    rows={4}
                    maxLength={2000}
                    aria-label="Edit sticky note"
                    className={`w-full resize-y rounded-lg border-2 px-3 py-2 ${inputClass}`}
                  />
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    {renderColorSelect(editingColor, setEditingColor, 'note color')}
                    <div className="flex gap-2">
                      <button type="button" onClick={() => setEditingNoteId(null)} className="rounded border-2 border-gray-400 px-3 py-1.5 text-sm font-bold">
                        cancel
                      </button>
                      <button
                        type="button"
                        onClick={saveEdit}
                        disabled={!editingText.trim()}
                        className="rounded border-2 border-lime-600 bg-lime-600 px-3 py-1.5 text-sm font-bold text-white disabled:opacity-50"
                      >
                        save
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <p className="min-h-16 whitespace-pre-wrap break-words leading-relaxed">{note.text}</p>
                  <div className="mt-3 flex justify-end gap-2 border-t border-black/10 pt-2">
                    <button type="button" onClick={() => startEditing(note)} className="rounded border border-current/30 px-2.5 py-1 text-sm font-bold">
                      edit
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteNote(note.id)}
                      aria-label="Delete sticky note"
                      className="rounded border border-red-500/50 px-2.5 py-1 text-sm font-bold text-red-600"
                    >
                      delete
                    </button>
                  </div>
                </>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
