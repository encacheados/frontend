const max = (value) =>
  ['error', { maxNumericValue: value, }]

module.exports = {
  ci: {
    collect: {
      startServerCommand: 'npm run start',
      url: ['/', '/login']
        .map((ruta) => `http://localhost:3000${ruta}`),
      numberOfRuns: 3,
    },
    assert: {
      assertions: {
        'largest-contentful-paint': max(2600),
        'total-blocking-time': max(200),
        'cumulative-layout-shift': max(0.1),
        'lcp-discovery-insight': ['error', { minScore: 1 }],
        'categories:performance': ['warn', { minScore: 0.9, }],
        'categories:best-practices': ['warn', { 'minScore': 0.9, }],
      },
    },
    upload: { target: 'filesystem', outputDir: '.lighthouseci' },
  },
}