import React from 'react';
import { useState } from 'react';
import { Bookmark, Pencil } from 'lucide-react';
import { createId } from '../../utils/idUtils';

export const BookmarksEditor = ({ data, onUpdate, theme, inputClass }) => {
  const [newLink, setNewLink] = useState({ title: '', url: '' });
  const [editingLinkId, setEditingLinkId] = useState(null);
  const [editingLink, setEditingLink] = useState({ title: '', url: '' });
  const links = data.links || [];

  const addLink = () => {
    if (newLink.title.trim() && newLink.url.trim()) {
      onUpdate({ ...data, links: [...links, { ...newLink, title: newLink.title.trim(), url: newLink.url.trim(), id: createId() }] });
      setNewLink({ title: '', url: '' });
    }
  };

  const startEditing = (link) => {
    setEditingLinkId(link.id);
    setEditingLink({ title: link.title, url: link.url });
  };

  const saveLink = () => {
    if (!editingLink.title.trim() || !editingLink.url.trim()) return;
    onUpdate({
      ...data,
      links: links.map(link => link.id === editingLinkId
        ? { ...link, title: editingLink.title.trim(), url: editingLink.url.trim() }
        : link)
    });
    setEditingLinkId(null);
  };

  const deleteLink = (id) => {
    onUpdate({ ...data, links: links.filter(link => link.id !== id) });
    if (editingLinkId === id) setEditingLinkId(null);
  };

  return (
    <div className="space-y-4">
      <div className={`p-4 rounded-xl border-2 ${theme === 'dark' ? 'bg-gray-800/50 border-gray-700' : 'bg-gray-50 border-gray-200'}`}>
        <h4 className="font-bold mb-3">add resource</h4>
        <div className="space-y-3">
          <input
            type="text"
            value={newLink.title}
            onChange={(e) => setNewLink({ ...newLink, title: e.target.value })}
            placeholder="resource title"
            className={`w-full px-4 py-2.5 rounded-lg border-2 ${inputClass}`}
          />
          <div className="flex gap-2">
            <input
              type="url"
              value={newLink.url}
              onChange={(e) => setNewLink({ ...newLink, url: e.target.value })}
              placeholder="https://..."
              className={`flex-1 px-4 py-2.5 rounded-lg border-2 ${inputClass}`}
            />
            <button
              onClick={addLink}
              className="px-6 py-2.5 bg-yellow-300 text-yellow-900 rounded-lg border-2 border-yellow-400 font-bold hover:bg-yellow-400 transition-all"
            >
              add
            </button>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        {links.map(link => (
          <div
            key={link.id}
            className={`flex items-start gap-3 p-3 rounded-lg border-2 ${theme === 'dark' ? 'bg-amber-950/20 border-amber-800' : 'bg-amber-50 border-amber-200'}`}
          >
            <Bookmark size={18} className="text-yellow-600 flex-shrink-0" />
            {editingLinkId === link.id ? (
              <div className="flex-1 min-w-0 space-y-2">
                <input
                  type="text"
                  value={editingLink.title}
                  onChange={event => setEditingLink(current => ({ ...current, title: event.target.value }))}
                  aria-label="Edit resource title"
                  className={`w-full px-3 py-2 rounded-lg border-2 ${inputClass}`}
                />
                <input
                  type="url"
                  value={editingLink.url}
                  onChange={event => setEditingLink(current => ({ ...current, url: event.target.value }))}
                  aria-label="Edit resource URL"
                  className={`w-full px-3 py-2 rounded-lg border-2 ${inputClass}`}
                />
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => setEditingLinkId(null)} className={`rounded border-2 px-3 py-1.5 text-sm font-bold ${theme === 'dark' ? 'border-gray-600' : 'border-gray-300'}`}>
                    cancel
                  </button>
                  <button
                    type="button"
                    onClick={saveLink}
                    disabled={!editingLink.title.trim() || !editingLink.url.trim()}
                    className="rounded border-2 border-amber-500 bg-amber-500 px-3 py-1.5 text-sm font-bold text-white disabled:opacity-50"
                  >
                    save
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex-1 min-w-0">
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block truncate font-medium text-blue-600 hover:underline"
                  >
                    {link.title}
                  </a>
                  <p className="mt-0.5 truncate text-xs text-gray-500">{link.url}</p>
                </div>
                <div className="flex flex-shrink-0 gap-2">
                  <button
                    type="button"
                    onClick={() => startEditing(link)}
                    aria-label={`Edit ${link.title}`}
                    className={`rounded border-2 border-amber-500 px-2 py-1 ${theme === 'dark' ? 'text-amber-300 hover:bg-amber-950' : 'text-amber-700 hover:bg-amber-100'}`}
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteLink(link.id)}
                    aria-label={`Delete ${link.title}`}
                    className="text-lg font-bold text-red-500 transition-colors hover:text-red-600"
                  >
                    ×
                  </button>
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};