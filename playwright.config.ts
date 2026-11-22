import { defineConfig, devices } from '@playwright/test';
import { defineBddConfig } from 'playwright-bdd';

const testDir = defineBddConfig({
	paths: ['integration/features/*.feature'],
	require: ['integration/steps/*.ts']
});

export default defineConfig({
	testDir,
	workers: 1,
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 2 : 0,
	reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
	use: {
		baseURL: 'http://localhost:4173',
		trace: 'on-first-retry'
	},
	projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
	webServer: [
		{
			command: 'node integration/mocks/api-server.mjs',
			url: 'http://127.0.0.1:4174/health',
			reuseExistingServer: !process.env.CI
		},
		{
			command: 'npm run build && npm run preview',
			env: { API_URL: 'http://127.0.0.1:4174' },
			port: 4173,
			reuseExistingServer: !process.env.CI
		}
	]
});
