const max = (value) => ['warn', { maxNumericValue: value }];

module.exports = {
	ci: {
		collect: {
			startServerCommand: 'npm run preview',
			startServerReadyPattern: 'Local',
			url: ['/', '/login'].map((ruta) => `http://localhost:4173${ruta}`),
			numberOfRuns: 3,
			settings: { chromeFlags: '--no-sandbox --headless=new' }
		},
		assert: {
			assertions: {
				'largest-contentful-paint': max(3000),
				'total-blocking-time': max(200),
				'cumulative-layout-shift': max(0.1),
				'first-contentful-paint': max(2000),
				'speed-index': max(3000),
				'lcp-discovery-insight': ['warn', { minScore: 1 }],
				'categories:performance': ['warn', { minScore: 0.9 }],
				'categories:best-practices': ['warn', { minScore: 0.9 }],
				'categories:accessibility': ['warn', { minScore: 0.9 }],
				'categories:seo': ['warn', { minScore: 0.9 }]
			}
		},
		upload: { target: 'filesystem', outputDir: '.lighthouseci' }
	}
};
