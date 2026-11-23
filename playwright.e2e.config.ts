import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
	testDir: './e2e',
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
			command: 'node e2e/msw-api.mjs',
			url: 'http://127.0.0.1:4174/health',
			reuseExistingServer: !process.env.CI
		},
		{
			command: 'npm run build && npm run preview',
			url: 'http://localhost:4173',
			env: { API_URL: 'http://127.0.0.1:4174' },
			reuseExistingServer: !process.env.CI,
			timeout: 120_000
		}
	]
});
