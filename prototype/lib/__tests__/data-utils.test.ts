// ABOUTME: Unit tests for data-utils.ts calculations.
// ABOUTME: Written first under Test-Driven Development (TDD) guidelines.

import { describe, it, expect } from 'vitest';
import { calculateVibeScore, mapVolumeToRadius } from '../data-utils';
import { WorkEmail } from '../types';

describe('calculateVibeScore', () => {
  it('should return 50 if there are no emails', () => {
    expect(calculateVibeScore([])).toBe(50);
  });

  it('should return 100 for all positive emails', () => {
    const emails: Partial<WorkEmail>[] = [
      { sentiment: 'positive' },
      { sentiment: 'positive' },
    ];
    expect(calculateVibeScore(emails as WorkEmail[])).toBe(100);
  });

  it('should return 0 for all negative emails', () => {
    const emails: Partial<WorkEmail>[] = [
      { sentiment: 'negative' },
      { sentiment: 'negative' },
    ];
    expect(calculateVibeScore(emails as WorkEmail[])).toBe(0);
  });

  it('should return correct score for balanced sentiments', () => {
    const emails: Partial<WorkEmail>[] = [
      { sentiment: 'positive' },
      { sentiment: 'neutral' },
      { sentiment: 'negative' },
    ];
    expect(calculateVibeScore(emails as WorkEmail[])).toBe(50);
  });

  it('should calculate 88 for Preset 1 (3 positive, 1 neutral)', () => {
    const emails: Partial<WorkEmail>[] = [
      { sentiment: 'positive' },
      { sentiment: 'positive' },
      { sentiment: 'positive' },
      { sentiment: 'neutral' },
    ];
    expect(calculateVibeScore(emails as WorkEmail[])).toBe(88);
  });

  it('should calculate 25 for Preset 2 (1 positive, 3 negative)', () => {
    const emails: Partial<WorkEmail>[] = [
      { sentiment: 'positive' },
      { sentiment: 'negative' },
      { sentiment: 'negative' },
      { sentiment: 'negative' }, // Assuming the critical alert email has negative sentiment
    ];
    expect(calculateVibeScore(emails as WorkEmail[])).toBe(25);
  });
});

describe('mapVolumeToRadius', () => {
  it('should clamp values between 10 and 60', () => {
    expect(mapVolumeToRadius(0)).toBe(10);
    expect(mapVolumeToRadius(100)).toBe(60);
    expect(mapVolumeToRadius(30)).toBe(24);
  });
});
