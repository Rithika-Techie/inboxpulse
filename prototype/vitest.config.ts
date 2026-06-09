// ABOUTME: Vitest configuration file for unit testing helper functions.
// ABOUTME: Runs in the Node environment to validate core business logic.

import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
  },
});
