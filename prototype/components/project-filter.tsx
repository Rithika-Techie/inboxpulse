// ABOUTME: Renders the horizontal project filter tabs with badge counts for outstanding actions.
// ABOUTME: Reacts to Zustand state changes to update the active workspace filter.

'use client';

import React from 'react';
import { useWorkspaceStore } from '../lib/store';
import { calculateStatus } from '../lib/work-iq-utils';

export function ProjectFilter() {
  const { contacts, emails, meetings, resolvedActionItems, filterProject, setFilterProject } =
    useWorkspaceStore();

  // Extract all unique projects
  const projectsList = ['All', ...new Set(contacts.flatMap((c) => c.projects))];

  // Helper to count outstanding issues ('red' or 'yellow') per project
  const getProjectAlertCount = (project: string) => {
    return contacts.filter((c) => {
      const isMatch = project === 'All' || c.projects.includes(project);
      if (!isMatch) return false;
      const status = calculateStatus(c, emails, meetings, resolvedActionItems);
      return status === 'red' || status === 'yellow';
    }).length;
  };

  return (
    <div className="flex flex-wrap gap-2 pb-6 border-b border-slate-800">
      {projectsList.map((project) => {
        const isActive = filterProject === project;
        const alertCount = getProjectAlertCount(project);

        return (
          <button
            key={project}
            onClick={() => setFilterProject(project)}
            className={`flex items-center px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 ${
              isActive
                ? 'bg-indigo-600/30 text-indigo-200 border border-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.2)]'
                : 'bg-slate-800/40 text-slate-400 border border-slate-700/50 hover:bg-slate-850 hover:text-slate-200'
            }`}
          >
            <span>{project}</span>
            {alertCount > 0 && (
              <span
                className={`ml-2 flex items-center justify-center px-2 py-0.5 text-xs font-bold rounded-full ${
                  isActive ? 'bg-indigo-500 text-white' : 'bg-rose-500/80 text-rose-100'
                }`}
              >
                {alertCount}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
