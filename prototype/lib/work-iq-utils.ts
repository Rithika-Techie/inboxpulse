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
 * Generates an AI draft response grounded in the communication trigger context.
 */
export function generateDraft(
  contact: Contact,
  triggerEmail: Email | null,
  triggerMeetingTask: string | null
): string {
  if (triggerMeetingTask) {
    return `Hi ${contact.name},\n\nfollowing up on our meeting, I'm working on the task: '${triggerMeetingTask}' and will get it to you shortly.\n\nBest,\nSunny`;
  }

  if (triggerEmail) {
    return `Hi ${contact.name},\n\nthanks for reaching out. Regarding your question about '${triggerEmail.subject}', I am looking into it and will update you soon.\n\nBest,\nSunny`;
  }

  return `Hi ${contact.name},\n\nchecking in on our progress. Let me know if there's anything else you need from my end.\n\nBest,\nSunny`;
}
