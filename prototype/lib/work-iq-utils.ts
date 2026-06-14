// ABOUTME: Processing logic simulating Microsoft Work IQ algorithms.
// ABOUTME: Evaluates relationship health status and parses textual data for action items.

import { Contact, Email, Meeting } from './types';

/**
 * Extracts action items assigned to the user ('Sunny') from emails and meetings.
 * Filters out items that are marked as resolved.
 */
export function extractActionItems(
  contact: Contact,
  emails: Email[],
  meetings: Meeting[],
  resolvedActionItems: string[]
): string[] {
  const items: string[] = [];

  // 1. Extract from meetings involving this contact and the user
  meetings.forEach((meeting) => {
    const involvesContact = meeting.participants.includes(contact.id);
    const involvesUser = meeting.participants.includes('user');
    if (involvesContact && involvesUser && meeting.actionItems) {
      meeting.actionItems.forEach((task) => {
        if (task.toLowerCase().startsWith('sunny:')) {
          const cleanTask = task.substring(6).trim();
          items.push(cleanTask);
        } else if (task.toLowerCase().includes('sunny')) {
          items.push(task.trim());
        }
      });
    }
  });

  // 2. Extract from unanswered emails sent by this contact
  const contactEmails = emails.filter(
    (e) => e.senderId === contact.id && e.recipientId === 'user' && !e.isReplied
  );

  contactEmails.forEach((email) => {
    // Split body into sentences and check for action prompts
    const sentences = email.body.split(/[.!?\n]/);
    sentences.forEach((sentence) => {
      const match = sentence.match(/(?:can you|please|need you to|please review)\s+(.+)/i);
      if (match && match[1]) {
        items.push(match[1].trim());
      }
    });
  });

  // Filter out resolved items
  return items.filter((item) => !resolvedActionItems.includes(item));
}

/**
 * Computes the relationship status ('red' | 'yellow' | 'green') for a contact.
 */
export function calculateStatus(
  contact: Contact,
  emails: Email[],
  meetings: Meeting[],
  resolvedActionItems: string[]
): 'red' | 'yellow' | 'green' {
  // 1. Check for unresolved action items
  const pendingActions = extractActionItems(contact, emails, meetings, resolvedActionItems);
  if (pendingActions.length > 0) {
    return 'red';
  }

  // 2. Check for unanswered emails containing a question mark (?) from contact
  const incomingUnanswered = emails.filter(
    (e) => e.senderId === contact.id && e.recipientId === 'user' && !e.isReplied
  );
  const hasQuestionFromContact = incomingUnanswered.some((e) => e.body.includes('?'));
  if (hasQuestionFromContact) {
    return 'red';
  }

  // 3. Check for unanswered questions sent by user (Waiting on contact -> yellow)
  // Get all emails between user and contact, sorted chronologically
  const thread = emails
    .filter(
      (e) =>
        (e.senderId === 'user' && e.recipientId === contact.id) ||
        (e.senderId === contact.id && e.recipientId === 'user')
    )
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

  if (thread.length > 0) {
    const lastEmail = thread[thread.length - 1];
    if (lastEmail.senderId === 'user' && lastEmail.body.includes('?')) {
      return 'yellow';
    }
  }

  return 'green';
}

/**
 * Helper to extract the core request or question from an email body.
 */
function extractRequestFromEmail(email: Email): string | null {
  const sentences = email.body.split(/[.!?\n]/);
  for (const sentence of sentences) {
    const match = sentence.match(/(?:can you|please|need you to|please review|how about|what is|what are|do you have)\s+(.+)/i);
    if (match && match[1]) {
      return match[1].trim();
    }
  }
  for (const sentence of sentences) {
    if (sentence.includes('?')) {
      return sentence.replace(/\?+$/, '').trim();
    }
  }
  return null;
}

/**
 * Generates an AI draft response grounded in the communication trigger context.
 */
export function generateDraft(
  contact: Contact,
  triggerEmail: Email | null,
  triggerMeetingTask: string | null,
  tone: 'professional' | 'casual' | 'urgent' = 'professional'
): string {
  if (tone === 'casual') {
    if (triggerMeetingTask) {
      return `Hey ${contact.name}!\n\nJust following up on our sync. I'm on the task to '${triggerMeetingTask}' and will send it over soon.\n\nCheers,\nSunny`;
    }
    if (triggerEmail) {
      const req = extractRequestFromEmail(triggerEmail);
      const details = req ? `request to '${req}'` : `question about '${triggerEmail.subject}'`;
      return `Hey ${contact.name}!\n\nThanks for the note. About your ${details} - I'm on it and will send you an update shortly!\n\nCheers,\nSunny`;
    }
    return `Hey ${contact.name}!\n\nJust checking in to see how things are going. Let me know if you need any help from me.\n\nCheers,\nSunny`;
  }

  if (tone === 'urgent') {
    if (triggerMeetingTask) {
      return `Hi ${contact.name},\n\nRegarding the task '${triggerMeetingTask}' from our meeting: I am prioritizing this now and will have it ready for you shortly.\n\nThanks,\nSunny`;
    }
    if (triggerEmail) {
      const req = extractRequestFromEmail(triggerEmail);
      const details = req ? `request to '${req}'` : `query regarding '${triggerEmail.subject}'`;
      return `Hi ${contact.name},\n\nReceived your ${details}. I am working on this directly to get you an answer as soon as possible.\n\nThanks,\nSunny`;
    }
    return `Hi ${contact.name},\n\nChecking in on outstanding items. Please let me know if there are any immediate blockers or deliverables needed from my end.\n\nThanks,\nSunny`;
  }

  // Default: professional tone
  if (triggerMeetingTask) {
    return `Hi ${contact.name},\n\nFollowing up on our meeting, I am currently working on the task: '${triggerMeetingTask}' and will share the updates with you shortly.\n\nBest regards,\nSunny`;
  }
  if (triggerEmail) {
    const req = extractRequestFromEmail(triggerEmail);
    const details = req ? `request to '${req}'` : `question about '${triggerEmail.subject}'`;
    return `Hi ${contact.name},\n\nThank you for reaching out. Regarding your ${details}, I am currently looking into this matter and will update you as soon as possible.\n\nBest regards,\nSunny`;
  }
  return `Hi ${contact.name},\n\nI hope you are well. I wanted to check in on our project progress. Please let me know if there is anything you require from my side.\n\nBest regards,\nSunny`;
}
