import { test as base } from 'playwright-bdd';

// Extend Playwright test with custom fixtures if needed
export const test = base;
export { expect } from '@playwright/test';
