import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { classifyTargets, classifyReleases, browserShards } from '../scripts/ci-plan.mjs';
import { checkGate, checkFrontendGate, checkReleaseSelection } from '../scripts/ci-gate.mjs';

const change = (file, extra = {}) => ({
  file,
  status: 'M',
  before: '100644',
  after: '100644',
  ...extra,
});
test('private storage is validated independently of App AI publication', () => {
  const privateChange = change('worker/custom-quizzes/storage.js');
  assert.deepEqual(classifyTargets([privateChange]), { frontend: false, backend: true });
  assert.deepEqual(classifyReleases([privateChange]), { frontend: false, backend: false });
  assert.deepEqual(classifyTargets([change('src/utils/customQuizModel.js')]), {
    frontend: true,
    backend: true,
  });
});

const selected = (...files) => classifyTargets(files.map((file) => change(file)));

test('component ownership selects frontend, backend or both without suppressing shared changes', () => {
  for (const file of [
    'worker/index.js',
    'worker/config.js',
    'worker/migrations/0003.sql',
    'tests/worker/auth.test.js',
    'scripts/check-worker.mjs',
  ])
    assert.deepEqual(selected(file), { frontend: false, backend: true });
  for (const file of [
    'src/App.jsx',
    'public/quiz/AWS/test.json',
    'tests/e2e/appAi.spec.js',
    'firebase/firestore.rules',
    'tests/userService.test.js',
    'vite.config.js',
  ])
    assert.deepEqual(selected(file), { frontend: true, backend: false });
  for (const file of [
    'src/utils/questionModel.js',
    'src/services/llm/explanationPrompt.js',
    'tests/explanationPrompt.test.js',
    'package.json',
    'yarn.lock',
    '.github/workflows/backend.yml',
    'scripts/ci-plan.mjs',
    'tests/ciPlan.test.js',
    'tests/fixtures/workerHarness.mjs',
    'unknown.file',
  ])
    assert.deepEqual(selected(file), { frontend: true, backend: true });
  assert.deepEqual(selected('README.md', 'worker/README.md'), { frontend: false, backend: false });
  assert.deepEqual(selected('src/App.jsx', 'worker/auth.js'), { frontend: true, backend: true });
  for (const malformed of [
    change('worker/auth.js', { after: '120000' }),
    change('worker/../README.md'),
    change('/worker/auth.js'),
    change('worker/auth.js', { before: undefined }),
  ])
    assert.deepEqual(classifyTargets([malformed]), { frontend: true, backend: true });
  assert.deepEqual(classifyTargets([]), { frontend: true, backend: true });
});

test('every transitive browser module imported by the Worker selects both components', () => {
  const visited = new Set();
  const visit = (file) => {
    if (visited.has(file)) return;
    visited.add(file);
    assert.equal(
      classifyReleases([change(file)]).backend,
      true,
      `${file} requires backend release`
    );
    if (file.startsWith('src/'))
      assert.deepEqual(selected(file), { frontend: true, backend: true }, file);
    const source = fs.readFileSync(file, 'utf8');
    for (const [, specifier] of source.matchAll(/from\s+['"]([^'"]+)['"]/g)) {
      if (specifier.startsWith('.'))
        visit(path.posix.normalize(path.posix.join(path.posix.dirname(file), specifier)));
    }
  };
  visit('worker/index.js');
  assert(visited.has('src/utils/questionModel.js'));
  assert(visited.has('src/services/llm/explanationPrompt.js'));
});

test('root gate allows only selected component skips and never hides failed jobs', () => {
  for (const targets of [
    { frontend: true, backend: false },
    { frontend: false, backend: true },
    { frontend: true, backend: true },
  ]) {
    const results = {
      plan: { result: 'success' },
      docs: { result: 'success' },
      frontend: { result: targets.frontend ? 'success' : 'skipped' },
      backend: { result: targets.backend ? 'success' : 'skipped' },
    };
    assert.doesNotThrow(() => checkGate('full', results, targets));
    for (const component of ['frontend', 'backend']) {
      for (const result of [
        'failure',
        'cancelled',
        undefined,
        ...(targets[component] ? ['skipped'] : []),
      ])
        assert.throws(() => checkGate('full', { ...results, [component]: { result } }, targets));
    }
    assert.throws(() => checkGate('full', results, { frontend: false, backend: false }));
    assert.throws(() => checkGate('full', results, { frontend: 'false', backend: false }));
  }
});

test('frontend gate requires Rules for full and browser checks for both profiles', () => {
  for (const profile of ['assets', 'full']) {
    const results = {
      verify: { result: 'success' },
      e2e: { result: 'success' },
      rules: { result: profile === 'full' ? 'success' : 'skipped' },
    };
    assert.doesNotThrow(() => checkFrontendGate(profile, results));
    for (const job of ['verify', 'e2e', ...(profile === 'full' ? ['rules'] : [])])
      for (const result of ['skipped', 'cancelled', 'failure', undefined])
        assert.throws(() => checkFrontendGate(profile, { ...results, [job]: { result } }));
    assert.throws(() =>
      checkFrontendGate(profile, { ...results, unexpected: { result: 'success' } })
    );
  }
  assert.throws(() => checkFrontendGate('docs', {}));
});

test('only production runtime inputs request release, independently of CI selection', () => {
  const cases = [
    [
      [
        'src/App.jsx',
        'public/quiz/AWS/exam.json',
        'public/summaries/guide.md',
        'public/CNAME',
        'index.html',
        'vite.config.js',
      ],
      { frontend: true, backend: false },
    ],
    [
      [
        'worker/index.js',
        'worker/auth.js',
        'worker/config.js',
        'worker/wrangler.jsonc',
        'worker/migrations/0003.sql',
      ],
      { frontend: false, backend: true },
    ],
    [
      [
        'src/utils/questionModel.js',
        'src/services/llm/explanationPrompt.js',
        'package.json',
        'yarn.lock',
      ],
      { frontend: true, backend: true },
    ],
    [
      [
        'README.md',
        'docs/contributing.md',
        'worker/README.md',
        'src/README.md',
        'tests/worker/auth.test.js',
        'tests/ciPlan.test.js',
        'tests/e2e/appAi.spec.js',
        'tests/fixtures/workerHarness.mjs',
        '.github/workflows/backend.yml',
        'scripts/check-worker.mjs',
        'scripts/check-worker-migrations.mjs',
        'worker/wrangler.staging.jsonc',
        'firebase/firestore.rules',
        'firebase.emulator.json',
        'playwright.config.js',
        '.nvmrc',
        '.env.example',
        'unknown.file',
      ],
      { frontend: false, backend: false },
    ],
  ];
  for (const [files, expected] of cases)
    for (const file of files)
      for (const status of ['A', 'M', 'D'])
        assert.deepEqual(
          classifyReleases([
            change(file, {
              status,
              before: status === 'A' ? undefined : '100644',
              after: status === 'D' ? undefined : '100644',
            }),
          ]),
          expected,
          `${status} ${file}`
        );
  assert.deepEqual(classifyReleases([]), { frontend: false, backend: false });
  assert.deepEqual(classifyReleases([change('tests/worker/auth.test.js'), change('src/App.jsx')]), {
    frontend: true,
    backend: false,
  });
  assert.deepEqual(
    classifyReleases([change('.github/workflows/test.yml'), change('worker/auth.js')]),
    { frontend: false, backend: true }
  );
  assert.throws(() => classifyReleases([change('worker/auth.js', { after: '120000' })]));
});

test('release gate rejects unverified evidence and release without corresponding CI', () => {
  const both = { frontend: true, backend: true };
  for (const release of [
    { valid: false, frontend: false, backend: false },
    { frontend: false, backend: false },
    { valid: true, frontend: 'false', backend: false },
    { valid: true, frontend: false },
  ])
    assert.throws(() => checkReleaseSelection(both, release));
  assert.doesNotThrow(() =>
    checkReleaseSelection(both, { valid: true, frontend: false, backend: false })
  );
  assert.doesNotThrow(() =>
    checkReleaseSelection(both, { valid: true, frontend: true, backend: false })
  );
  for (const component of ['frontend', 'backend'])
    assert.throws(() =>
      checkReleaseSelection(
        { ...both, [component]: false },
        { valid: true, frontend: false, backend: false, [component]: true }
      )
    );
});

test('Worker publish tolerates unselected jobs but requires a passing production release gate', () => {
  const source = fs.readFileSync('.github/workflows/test.yml', 'utf8').replace(/\r\n/g, '\n');
  const backend = source.match(/^ {2}deploy-backend:\n((?: {4,}[^\n]*\n)*)/m)?.[1];
  assert.ok(backend, 'the backend publish job must exist');
  assert.match(backend, /^ {4}needs: \[plan, test-and-build\]$/m);
  const condition = backend.match(/^ {4}if: >-\n((?: {6,}[^\n]*\n)*)/m)?.[1];
  assert.ok(condition, 'the backend publish job must have an explicit condition');
  for (const guard of [
    '!cancelled()',
    "github.event_name == 'push'",
    "github.ref == format('refs/heads/{0}', github.event.repository.default_branch)",
    'contains(fromJSON(\'["main","master"]\'), github.event.repository.default_branch)',
    "needs.plan.result == 'success'",
    "needs.test-and-build.result == 'success'",
    "needs.plan.outputs.release-backend == 'true'",
  ]) {
    assert.ok(condition.includes(guard), `missing publish guard: ${guard}`);
  }
  assert.ok(!condition.includes('||'), 'all production publish guards must be required');
});

test('workflow gate parses false release flags literally and blocks missing or invalid evidence', () => {
  const env = {
    ...process.env,
    CI_PROFILE: 'full',
    CI_FRONTEND: 'true',
    CI_BACKEND: 'true',
    CI_RELEASE_VALID: 'true',
    CI_RELEASE_FRONTEND: 'false',
    CI_RELEASE_BACKEND: 'false',
    CI_RESULTS: JSON.stringify(
      Object.fromEntries(
        ['plan', 'docs', 'frontend', 'backend'].map((name) => [name, { result: 'success' }])
      )
    ),
  };
  const run = (values) =>
    spawnSync(process.execPath, ['scripts/ci-gate.mjs'], { env: values, encoding: 'utf8' });
  assert.equal(run(env).status, 0);
  assert.notEqual(run({ ...env, CI_RELEASE_VALID: 'false' }).status, 0);
  const missing = { ...env };
  delete missing.CI_RELEASE_BACKEND;
  assert.notEqual(run(missing).status, 0);
});

test('full browser plans cover four jobs while the smoke profile stays single-job', () => {
  assert.deepEqual(browserShards('full'), [1, 2, 3, 4]);
  assert.deepEqual(browserShards('assets'), [1]);
  assert.deepEqual(browserShards('docs'), [1]);
  const source = fs.readFileSync('.github/workflows/frontend.yml', 'utf8');
  assert.match(source, /SHARD_TOTAL: \$\{\{ strategy\.job-total \}\}/);
  assert.ok(source.includes('--shard="$SHARD_INDEX/$SHARD_TOTAL"'));
  assert.ok(source.includes('fail-fast: false'));
});
test('dependency cache is exact and keeps frozen installation validation on hits', () => {
  const source = fs.readFileSync('.github/actions/setup/action.yml', 'utf8');
  const moduleBlock = source.slice(source.indexOf('path: node_modules'));
  assert.match(moduleBlock, /runner\.os/);
  assert.match(moduleBlock, /runner\.arch/);
  for (const name of ['yarn.lock', 'package.json', '.nvmrc']) assert.ok(moduleBlock.includes(name));
  assert.ok(!moduleBlock.includes('restore-keys:'));
  assert.match(moduleBlock, /yarn install --frozen-lockfile --check-files/);
  assert.ok(!moduleBlock.includes('if:'));
  const frontend = fs.readFileSync('.github/workflows/frontend.yml', 'utf8');
  assert.ok(frontend.includes('node scripts/check-browser-image.mjs'));
  assert.ok(
    frontend.includes(
      "dependency-platform: playwright-${{ hashFiles('.github/workflows/frontend.yml') }}"
    )
  );
  assert.match(source, /inputs\.dependency-platform/);
});

test('the frontend build receives the explicit History rollout variable with a disabled default', () => {
  const source = fs.readFileSync('.github/workflows/frontend.yml', 'utf8');
  const buildStep = source.match(/- run: yarn verify\r?\n((?:[ \t]+.*\r?\n)+?)(?= {6}-)/)?.[1];
  assert.ok(buildStep, 'the verified build step must exist');
  assert.match(
    buildStep,
    /VITE_EXAM_HISTORY_ENABLED: \$\{\{ vars\.VITE_EXAM_HISTORY_ENABLED \|\| 'false' \}\}/
  );
});
