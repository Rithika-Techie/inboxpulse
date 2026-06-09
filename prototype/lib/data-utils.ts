// ABOUTME: Mathematical and parser utilities for workspace sentiment and sizing.
// ABOUTME: Maps raw data metrics directly to visual particle and physics parameters.

import { WorkEmail } from './types';

/**
 * Calculates a bounded team sentiment score from 0 to 100 based on email sentiments.
 * Returns 50 if no emails are present.
 */
export function calculateVibeScore(emails: WorkEmail[]): number {
  if (!emails || emails.length === 0) {
    return 50;
  }
  const positiveCount = emails.filter((e) => e.sentiment === 'positive').length;
  const negativeCount = emails.filter((e) => e.sentiment === 'negative').length;
  const ratio = (positiveCount - negativeCount) / emails.length;
  return Math.round(50 + ratio * 50);
}

/**
 * Maps Fabric data processing volume (in GB) to a visual canvas node radius.
 * Clamps the radius output between 10px and 60px.
 */
export function mapVolumeToRadius(processedGb: number): number {
  const scaled = Math.round(processedGb * 0.8);
  return Math.max(10, Math.min(60, scaled));
}
