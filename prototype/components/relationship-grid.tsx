// ABOUTME: Renders the responsive grid container for contact cards.
// ABOUTME: Filters contacts according to the selected project filter state in the Zustand store.

'use client';

import React from 'react';
import { useWorkspaceStore } from '../lib/store';
import { ContactCard } from './contact-card';

export function RelationshipGrid() {
  const { contacts, filterProject } = useWorkspaceStore();

  // Filter contacts based on current selected project
  const filteredContacts = contacts.filter(
    (contact) => filterProject === 'All' || contact.projects.includes(filterProject)
  );

  return (
    <div>
      {filteredContacts.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 rounded-2xl bg-slate-900/40 border border-slate-800 text-center">
          <p className="text-slate-400 font-medium">No contacts match the selected project filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredContacts.map((contact) => (
            <ContactCard key={contact.id} contact={contact} />
          ))}
        </div>
      )}
    </div>
  );
}
