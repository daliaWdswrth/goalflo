import React from 'react';

export const ProjectMilestonesPreview = ({ data }) => {
  const projects = data.projects || [];
  if (projects.length === 0) {
    return <div className="text-gray-400 text-sm italic">no projects yet</div>;
  }

  return (
    <div className="space-y-3">
      {projects.slice(0, 3).map(project => {
        const milestones = project.milestones || [];
        const completed = milestones.filter(milestone => milestone.completed).length;
        const nextMilestone = milestones.find(milestone => !milestone.completed);
        return (
          <div key={project.id} className="space-y-1">
            <div className="flex justify-between gap-2 text-sm">
              <span className="truncate font-medium">{project.name}</span>
              <span className="text-xs text-gray-500 flex-shrink-0">{completed}/{milestones.length}</span>
            </div>
            {nextMilestone && (
              <p className="text-xs text-gray-500 truncate">next: {nextMilestone.title}</p>
            )}
          </div>
        );
      })}
      {projects.length > 3 && (
        <p className="text-xs text-gray-500 italic">+{projects.length - 3} more projects</p>
      )}
    </div>
  );
};
