import { fileURLToPath } from 'node:url';
import { defineConfig, mergeConfig } from 'vite';
import config from './vite.config.js';

export default defineConfig(({ command }) => {
  if (command === 'build')
    throw new Error('The E2E configuration must never build a deployable app.');
  return mergeConfig(config, {
    define: { 'import.meta.env.VITE_APP_AI_URL': JSON.stringify('http://127.0.0.1:5176') },
    base: '/quiz-app/',
    plugins: [
      {
        name: 'e2e-real-root',
        transformIndexHtml: {
          order: 'pre',
          handler: (html) =>
            html.replace('src="/src/main.jsx"', 'src="/tests/fixtures/historyEntry.jsx"'),
        },
      },
    ],
    server: { warmup: { clientFiles: ['./src/main.jsx', './src/App.jsx'] } },
    resolve: {
      alias: [
        {
          find: /^(?:.*\/)?discussionService(?:\.js)?$/,
          replacement: fileURLToPath(
            new URL('./tests/fixtures/discussionService.js', import.meta.url)
          ),
        },
        {
          find: /^(?:.*\/)?discussionConfig(?:\.js)?$/,
          replacement: fileURLToPath(
            new URL('./tests/fixtures/discussionConfig.js', import.meta.url)
          ),
        },
        {
          find: /^(?:.*\/)?questionReportConfig(?:\.js)?$/,
          replacement: fileURLToPath(
            new URL('./tests/fixtures/questionReportConfig.js', import.meta.url)
          ),
        },
        {
          find: /^(?:.*\/)?questionReportService(?:\.js)?$/,
          replacement: fileURLToPath(
            new URL('./tests/fixtures/questionReportService.js', import.meta.url)
          ),
        },
        {
          find: /^(?:.*\/)?certificationLinkService(?:\.js)?$/,
          replacement: fileURLToPath(
            new URL('./tests/fixtures/certificationLinkService.js', import.meta.url)
          ),
        },
        {
          find: /^(?:.*\/)?certOutcomeService(?:\.js)?$/,
          replacement: fileURLToPath(
            new URL('./tests/fixtures/certOutcomeService.js', import.meta.url)
          ),
        },
        {
          find: /^(?:.*\/)?certOutcomeConfig(?:\.js)?$/,
          replacement: fileURLToPath(
            new URL('./tests/fixtures/certOutcomeConfig.js', import.meta.url)
          ),
        },
        {
          find: /^(?:.*\/)?spacedRevisionConfig(?:\.js)?$/,
          replacement: fileURLToPath(
            new URL('./tests/fixtures/spacedRevisionConfig.js', import.meta.url)
          ),
        },
        {
          find: /^(?:.*\/)?studyRoadmapService(?:\.js)?$/,
          replacement: fileURLToPath(
            new URL('./tests/fixtures/studyRoadmapService.js', import.meta.url)
          ),
        },
        {
          find: /^(?:.*\/)?studyRoadmapConfig(?:\.js)?$/,
          replacement: fileURLToPath(
            new URL('./tests/fixtures/studyRoadmapConfig.js', import.meta.url)
          ),
        },
        {
          find: /^(?:.*\/)?studyNotebookSourceService(?:\.js)?$/,
          replacement: fileURLToPath(
            new URL('./tests/fixtures/studyNotebookSourceService.js', import.meta.url)
          ),
        },
        {
          find: /^(?:.*\/)?studyNotebookService(?:\.js)?$/,
          replacement: fileURLToPath(
            new URL('./tests/fixtures/studyNotebookService.js', import.meta.url)
          ),
        },
        {
          find: /^(?:.*\/)?studyNotebookConfig(?:\.js)?$/,
          replacement: fileURLToPath(
            new URL('./tests/fixtures/studyNotebookConfig.js', import.meta.url)
          ),
        },
        {
          find: /^(?:.*\/)?examHistoryService(?:\.js)?$/,
          replacement: fileURLToPath(
            new URL('./tests/fixtures/examHistoryService.js', import.meta.url)
          ),
        },
        {
          find: /^(?:.*\/)?examHistoryConfig(?:\.js)?$/,
          replacement: fileURLToPath(
            new URL('./tests/fixtures/examHistoryConfig.js', import.meta.url)
          ),
        },
        {
          find: /^(?:.*\/)appAiService(?:\.js)?$/,
          replacement: fileURLToPath(new URL('./tests/fixtures/appAiService.js', import.meta.url)),
        },
        {
          find: /^(?:.*\/)?customQuizService(?:\.js)?$/,
          replacement: fileURLToPath(
            new URL('./tests/fixtures/customQuizService.js', import.meta.url)
          ),
        },
        {
          find: /^(?:.*\/)?authService(?:\.js)?$/,
          replacement: fileURLToPath(new URL('./tests/fixtures/authService.js', import.meta.url)),
        },
        {
          find: /^(?:.*\/)?userService(?:\.js)?$/,
          replacement: fileURLToPath(new URL('./tests/fixtures/userService.js', import.meta.url)),
        },
      ],
    },
  });
});
