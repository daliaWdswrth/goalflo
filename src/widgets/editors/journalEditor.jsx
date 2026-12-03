import React, { useState } from 'react';
import { createId } from '../../utils/idUtils';
import { ChevronDown, ChevronRight } from 'lucide-react';

const SectionToggle = ({ expanded, children, onClick, count, className = 'w-full', theme }) => {
  const Chevron = expanded ? ChevronDown : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={expanded}
      className={`flex items-center justify-between gap-3 text-left font-bold ${className}`}
    >
      <span className="flex min-w-0 items-center gap-2">
        <Chevron size={18} className="flex-shrink-0" />
        <span>{children}</span>
        {count !== undefined && <span className={`rounded-full px-2 py-0.5 text-xs ${theme === 'dark' ? 'bg-black/20' : 'bg-white/70'}`}>{count}</span>}
      </span>
    </button>
  );
};

export const JournalEditor = ({ data, onUpdate, theme, inputClass }) => {
  const [newEntry, setNewEntry] = useState('');
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [showTemplates, setShowTemplates] = useState(false);
  const [showTemplateForm, setShowTemplateForm] = useState(false);
  const [showEntryComposer, setShowEntryComposer] = useState(true);
  const [showEntries, setShowEntries] = useState(true);
  const [templateName, setTemplateName] = useState('');
  const [templatePrompts, setTemplatePrompts] = useState('');
  const [editingTemplateId, setEditingTemplateId] = useState(null);
  const [templateError, setTemplateError] = useState('');
  const entries = data.entries || [];
  const templates = data.templates || [];
  const selectedTemplate = templates.find(template => template.id === selectedTemplateId);

  const addEntry = () => {
    if (newEntry.trim()) {
      const entries = [
        {
          id: createId(),
          date: new Date().toISOString(),
          content: newEntry.trim(),
          ...(selectedTemplate ? { templateName: selectedTemplate.name } : {})
        },
        ...(data.entries || [])
      ];
      onUpdate({ ...data, entries });
      setNewEntry('');
      setSelectedTemplateId('');
    }
  };

  const deleteEntry = (id) => {
    onUpdate({ ...data, entries: entries.filter(entry => entry.id !== id) });
  };

  const resetTemplateForm = () => {
    setTemplateName('');
    setTemplatePrompts('');
    setEditingTemplateId(null);
    setTemplateError('');
    setShowTemplateForm(false);
  };

  const saveTemplate = () => {
    const name = templateName.trim();
    const prompts = templatePrompts.trim();
    if (!name || !prompts) {
      setTemplateError('Add a name and at least one prompt.');
      return;
    }
    if (templates.some(template =>
      template.name.toLocaleLowerCase() === name.toLocaleLowerCase() &&
      template.id !== editingTemplateId
    )) {
      setTemplateError('A template with that name already exists.');
      return;
    }

    const nextTemplates = editingTemplateId
      ? templates.map(template => template.id === editingTemplateId ? { ...template, name, prompts } : template)
      : [...templates, { id: createId(), name, prompts }];
    onUpdate({ ...data, templates: nextTemplates });
    resetTemplateForm();
  };

  const editTemplate = (template) => {
    setEditingTemplateId(template.id);
    setTemplateName(template.name);
    setTemplatePrompts(template.prompts);
    setTemplateError('');
    setShowTemplates(true);
    setShowTemplateForm(true);
  };

  const deleteTemplate = (id) => {
    onUpdate({ ...data, templates: templates.filter(template => template.id !== id) });
    if (selectedTemplateId === id) {
      setSelectedTemplateId('');
      setNewEntry('');
    }
    if (editingTemplateId === id) resetTemplateForm();
  };

  const applyTemplate = (template) => {
    const prompts = template.prompts
      .split('\n')
      .map(prompt => prompt.trim())
      .filter(Boolean)
      .map(prompt => `${prompt}\n`)
      .join('\n');
    setNewEntry(prompts);
    setSelectedTemplateId(template.id);
  };

  return (
    <div className="space-y-4">
      <section className={`overflow-hidden rounded-xl border-2 ${theme === 'dark' ? 'border-purple-800 bg-purple-950/25' : 'border-purple-200 bg-purple-50'}`}>
        <div className="p-4">
          <SectionToggle theme={theme} expanded={showEntryComposer} onClick={() => setShowEntryComposer(current => !current)}>
            write an entry
          </SectionToggle>
        </div>
        {showEntryComposer && (
          <div className={`space-y-3 border-t-2 p-4 ${theme === 'dark' ? 'border-purple-800/70' : 'border-purple-200'}`}>
            {templates.length > 0 && (
              <label className="block text-sm font-semibold text-gray-600">
                start from a template
                <select
                  value={selectedTemplateId}
                  onChange={event => {
                    const template = templates.find(item => item.id === event.target.value);
                    if (template) applyTemplate(template);
                    else {
                      setSelectedTemplateId('');
                      setNewEntry('');
                    }
                  }}
                  className={`block w-full mt-1 px-3 py-2 rounded-lg border-2 ${inputClass}`}
                >
                  <option value="">blank entry</option>
                  {templates.map(template => <option key={template.id} value={template.id}>{template.name}</option>)}
                </select>
              </label>
            )}
            <textarea
              value={newEntry}
              onChange={event => setNewEntry(event.target.value)}
              placeholder="what's on your mind today?"
              rows={4}
              className={`w-full px-4 py-3 rounded-lg border-2 ${inputClass} resize-y`}
              aria-label="Journal entry"
            />
            <button
              type="button"
              onClick={addEntry}
              disabled={!newEntry.trim()}
              className="w-full rounded-lg border-2 border-purple-500 bg-purple-600 py-2.5 font-bold text-white transition-colors hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              save entry
            </button>
          </div>
        )}
      </section>

      <section className={`overflow-hidden rounded-xl border-2 ${theme === 'dark' ? 'border-violet-800 bg-violet-950/20' : 'border-violet-200 bg-violet-50'}`}>
        <div className="flex flex-wrap items-center justify-between gap-3 p-4">
          <SectionToggle theme={theme} expanded={showTemplates} onClick={() => setShowTemplates(current => !current)} count={templates.length} className="min-w-0 flex-1">
            entry templates
          </SectionToggle>
          <button
            type="button"
            onClick={() => {
              if (showTemplateForm && !editingTemplateId) resetTemplateForm();
              else setShowTemplateForm(true);
              setShowTemplates(true);
            }}
            className={`rounded-lg border-2 border-violet-500 px-3 py-1.5 text-sm font-bold ${theme === 'dark' ? 'text-violet-200 hover:bg-violet-900' : 'text-violet-800 hover:bg-violet-100'}`}
          >
            {showTemplateForm && !editingTemplateId ? 'cancel create' : 'create template'}
          </button>
        </div>
        {showTemplates && (
          <div className={`space-y-3 border-t-2 p-4 ${theme === 'dark' ? 'border-violet-800/70' : 'border-violet-200'}`}>
            {templates.length === 0 && <p className="text-sm text-gray-500">No templates yet. Create one to reuse prompts.</p>}
            {templates.map(template => (
              <div key={template.id} className={`flex flex-wrap items-start justify-between gap-3 rounded-lg border-2 p-3 ${theme === 'dark' ? 'border-violet-800 bg-gray-900/70' : 'border-violet-200 bg-white'}`}>
                <div className="min-w-0 flex-1">
                  <p className="font-bold">{template.name}</p>
                  <p className="mt-1 whitespace-pre-wrap text-sm text-gray-600">{template.prompts}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => applyTemplate(template)} className="rounded-lg border-2 border-purple-500 bg-purple-600 px-3 py-1.5 text-sm font-bold text-white hover:bg-purple-700">
                    use
                  </button>
                  <button type="button" onClick={() => editTemplate(template)} className={`rounded-lg border-2 px-3 py-1.5 text-sm font-bold ${theme === 'dark' ? 'border-violet-700 hover:bg-violet-900' : 'border-violet-300 hover:bg-violet-100'}`}>
                    edit
                  </button>
                  <button type="button" onClick={() => deleteTemplate(template.id)} className="rounded-lg border-2 border-red-500 bg-red-600 px-3 py-1.5 text-sm font-bold text-white hover:bg-red-700">
                    delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {(showTemplateForm || editingTemplateId) && (
        <section className={`space-y-3 rounded-xl border-2 p-4 ${theme === 'dark' ? 'border-fuchsia-800 bg-fuchsia-950/25' : 'border-fuchsia-200 bg-fuchsia-50'}`}>
          <h3 className="font-bold">{editingTemplateId ? 'edit template' : 'create a template'}</h3>
          <label className="block text-sm font-semibold text-gray-600">
            template name
            <input
              value={templateName}
              onChange={event => setTemplateName(event.target.value)}
              maxLength={60}
              className={`block w-full mt-1 px-3 py-2 rounded-lg border-2 ${inputClass}`}
            />
          </label>
          <label className="block text-sm font-semibold text-gray-600">
            prompts (one per line)
            <textarea
              value={templatePrompts}
              onChange={event => setTemplatePrompts(event.target.value)}
              rows={4}
              maxLength={2000}
              placeholder={'What went well today?\nWhat would I like to try next?'}
              className={`block w-full mt-1 px-3 py-2 rounded-lg border-2 resize-y ${inputClass}`}
            />
          </label>
          {templateError && <p role="alert" className="text-sm font-semibold text-red-500">{templateError}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={resetTemplateForm} className={`rounded-lg border-2 px-3 py-2 font-bold ${theme === 'dark' ? 'border-gray-600' : 'border-gray-300'}`}>
              cancel
            </button>
            <button type="button" onClick={saveTemplate} className="rounded-lg border-2 border-fuchsia-500 bg-fuchsia-600 px-4 py-2 font-bold text-white hover:bg-fuchsia-700">
              {editingTemplateId ? 'save template' : 'create template'}
            </button>
          </div>
        </section>
      )}

      <section className={`overflow-hidden rounded-xl border-2 ${theme === 'dark' ? 'border-rose-800 bg-rose-950/20' : 'border-rose-200 bg-rose-50'}`}>
        <div className="p-4">
          <SectionToggle theme={theme} expanded={showEntries} onClick={() => setShowEntries(current => !current)} count={entries.length}>
            saved entries
          </SectionToggle>
        </div>
        {showEntries && (
          <div className={`space-y-3 border-t-2 p-4 ${theme === 'dark' ? 'border-rose-800/70' : 'border-rose-200'}`}>
            {entries.length === 0 && <p className="text-sm italic text-gray-500">Your saved entries will appear here.</p>}
            {entries.map(entry => (
              <article key={entry.id} className={`rounded-xl border-2 p-4 ${theme === 'dark' ? 'border-rose-900 bg-gray-900/70' : 'border-rose-200 bg-white'}`}>
                <div className="flex justify-between items-start gap-3 mb-2">
                  <div>
                    <div className="text-sm font-medium text-gray-600">
                      {new Date(entry.date).toLocaleDateString(undefined, {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </div>
                    {entry.templateName && <p className="text-xs text-purple-600 mt-1">template: {entry.templateName}</p>}
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteEntry(entry.id)}
                    aria-label="Delete journal entry"
                    className="text-red-600 hover:text-red-500 font-bold text-lg flex-shrink-0"
                  >
                    ×
                  </button>
                </div>
                <p className="whitespace-pre-wrap leading-relaxed break-words">{entry.content}</p>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
