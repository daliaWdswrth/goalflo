import React, { useState } from 'react';
import { formatDateKey } from '../../utils/dateUtils';
import { createId } from '../../utils/idUtils';

export const ProjectMilestonesEditor = ({ data, theme, inputClass, onUpdate }) => {
  const [newProjectName, setNewProjectName] = useState('');
  const [milestoneDrafts, setMilestoneDrafts] = useState({});
  const projects = data.projects || [];

  const addProject = () => {
    if (!newProjectName.trim()) return;
    onUpdate({
      ...data,
      projects: [...projects, { id: createId(), name: newProjectName.trim(), milestones: [] }]
    });
    setNewProjectName('');
  };

  const updateProject = (projectId, update) => {
    onUpdate({
      ...data,
      projects: projects.map(project => project.id === projectId ? update(project) : project)
    });
  };

  const addMilestone = (project) => {
    const draft = milestoneDrafts[project.id] || { title: '', dueDate: '' };
    if (!draft.title.trim()) return;
    updateProject(project.id, current => ({
      ...current,
      milestones: [
        ...(current.milestones || []),
        {
          id: createId(),
          title: draft.title.trim(),
          dueDate: draft.dueDate,
          completed: false
        }
      ]
    }));
    setMilestoneDrafts(current => ({ ...current, [project.id]: { title: '', dueDate: '' } }));
  };

  const toggleMilestone = (project, milestoneId) => {
    updateProject(project.id, current => ({
      ...current,
      milestones: (current.milestones || []).map(milestone => {
        if (milestone.id !== milestoneId) return milestone;
        const updated = { ...milestone, completed: !milestone.completed };
        if (updated.completed) updated.completedAt = new Date().toISOString();
        else delete updated.completedAt;
        return updated;
      })
    }));
  };

  const deleteProject = (projectId) => {
    onUpdate({ ...data, projects: projects.filter(project => project.id !== projectId) });
  };

  const deleteMilestone = (project, milestoneId) => {
    updateProject(project.id, current => ({
      ...current,
      milestones: (current.milestones || []).filter(milestone => milestone.id !== milestoneId)
    }));
  };

  return (
    <div className="space-y-4">
      <div className={`p-4 rounded-xl border-2 ${theme === 'dark' ? 'bg-gray-800/50 border-gray-700' : 'bg-teal-50 border-teal-200'}`}>
        <h4 className="font-bold mb-3">add a project</h4>
        <div className="flex gap-2">
          <input
            type="text"
            value={newProjectName}
            onChange={event => setNewProjectName(event.target.value)}
            onKeyDown={event => event.key === 'Enter' && addProject()}
            placeholder="e.g. portfolio refresh"
            className={`flex-1 min-w-0 px-4 py-2.5 rounded-lg border-2 ${inputClass}`}
            aria-label="Project name"
          />
          <button
            onClick={addProject}
            className="px-5 py-2.5 bg-teal-300 text-teal-900 rounded-lg border-2 border-teal-400 font-bold hover:bg-teal-400"
          >
            add project
          </button>
        </div>
      </div>

      {projects.length === 0 ? (
        <p className="text-center text-gray-500 py-5">your projects and milestones will appear here</p>
      ) : (
        <div className="space-y-4">
          {projects.map(project => {
            const milestones = project.milestones || [];
            const completed = milestones.filter(milestone => milestone.completed).length;
            const draft = milestoneDrafts[project.id] || { title: '', dueDate: '' };

            return (
              <section
                key={project.id}
                className={`p-4 rounded-xl border-2 ${theme === 'dark' ? 'bg-gray-800/50 border-gray-700' : 'bg-white border-gray-200'}`}
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex-1 min-w-0">
                    <h4 className="font-black text-lg break-words">{project.name}</h4>
                    <p className="text-sm text-gray-500">{completed}/{milestones.length} milestones complete</p>
                  </div>
                  <button
                    onClick={() => deleteProject(project.id)}
                    className="text-red-500 font-bold text-lg"
                    aria-label={`Delete project ${project.name}`}
                  >
                    ×
                  </button>
                </div>

                {milestones.length > 0 && (
                  <div className="space-y-2 mb-4">
                    {milestones.map(milestone => (
                      <div
                        key={milestone.id}
                        className={`flex items-start gap-2 p-2 rounded-lg ${theme === 'dark' ? 'bg-gray-900/60' : 'bg-gray-50'}`}
                      >
                        <input
                          type="checkbox"
                          checked={Boolean(milestone.completed)}
                          onChange={() => toggleMilestone(project, milestone.id)}
                          className="mt-1"
                          aria-label={`Mark ${milestone.title} ${milestone.completed ? 'incomplete' : 'complete'}`}
                        />
                        <div className="flex-1 min-w-0">
                          <p className={`font-semibold break-words ${milestone.completed ? 'line-through text-gray-500' : ''}`}>
                            {milestone.title}
                          </p>
                          {milestone.dueDate && (
                            <p className="text-xs text-gray-500 mt-1">due {formatDateKey(milestone.dueDate)}</p>
                          )}
                        </div>
                        <button
                          onClick={() => deleteMilestone(project, milestone.id)}
                          className="text-red-500 font-bold"
                          aria-label={`Delete milestone ${milestone.title}`}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={draft.title}
                    onChange={event => setMilestoneDrafts(current => ({
                      ...current,
                      [project.id]: { ...draft, title: event.target.value }
                    }))}
                    onKeyDown={event => event.key === 'Enter' && addMilestone(project)}
                    placeholder="milestone"
                    className={`flex-1 min-w-0 px-3 py-2 rounded-lg border-2 ${inputClass}`}
                    aria-label={`Milestone for ${project.name}`}
                  />
                  <input
                    type="date"
                    value={draft.dueDate}
                    onChange={event => setMilestoneDrafts(current => ({
                      ...current,
                      [project.id]: { ...draft, dueDate: event.target.value }
                    }))}
                    className={`px-3 py-2 rounded-lg border-2 ${inputClass}`}
                    aria-label={`Due date for milestone in ${project.name}`}
                  />
                  <button
                    onClick={() => addMilestone(project)}
                    className="px-4 py-2 bg-teal-200 text-teal-900 rounded-lg border-2 border-teal-300 font-bold"
                  >
                    add milestone
                  </button>
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
};
