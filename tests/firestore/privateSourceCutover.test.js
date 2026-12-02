import { before, after, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { initializeTestEnvironment, assertFails } from '@firebase/rules-unit-testing';
import { doc, setDoc, deleteDoc } from 'firebase/firestore';
import { createCustomQuizService } from '../../src/services/customQuizRepository.js';
import { createCustomCandidate } from '../../src/utils/customQuizModel.js';
import { createQuestionReportRepository } from '../../src/services/questionReportRepository.js';
import { createReportPayload } from '../../src/utils/questionReports.js';
import { createExamHistoryRepository } from '../../src/services/examHistoryRepository.js';
import { examHistorySource } from '../../src/utils/examHistory.js';
import { createStudyNotebookRepository } from '../../src/services/studyNotebookRepository.js';
import { createNotebookCommand } from '../../src/utils/studyNotebookCommand.js';
import { createNotebookReference } from '../../src/utils/studyNotebook.js';
import { historyAttempt, historyQuestions } from '../fixtures/historyAttempt.js';
assert.equal(process.env.FIRESTORE_EMULATOR_HOST, '127.0.0.1:8080');
let env;
before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-quiz-app',
    firestore: {
      host: '127.0.0.1',
      port: 8080,
      rules: await fs.readFile(new URL('../../firebase/firestore.rules', import.meta.url), 'utf8'),
    },
  });
  await env.clearFirestore();
});
after(() => env?.cleanup());
test('freeze blocks old clients and the Cloudflare authority uses owner-scoped non-revivable grants', async () => {
  const uid = 'owner';
  const db = env
    .authenticatedContext(uid, {
      email_verified: true,
      firebase: { sign_in_provider: 'google.com' },
    })
    .firestore();
  const legacy = createCustomQuizService(db),
    value = createCustomCandidate('Sample', historyQuestions);
  const slot = await legacy.create(uid, value),
    quiz = (await legacy.list(uid))[0];
  const control = 'quizmosControl/customStorage';
  const grant = 'users/' + uid + '/customSourceGrants/' + value.instanceId + '_v1';
  const revoked = grant.replace('customSourceGrants', 'customSourceRevocations');
  const seed = (p, v) => env.withSecurityRulesDisabled((ctx) => setDoc(doc(ctx.firestore(), p), v));
  await assertFails(setDoc(doc(db, control), { authority: 'cloudflare' }));
  await seed(control, { authority: 'frozen' });
  await assert.rejects(legacy.rename(uid, quiz, 'Stale'));
  await assertFails(deleteDoc(doc(db, 'users', uid, 'customQuizzes', slot)));
  await seed(control, { authority: 'cloudflare' });
  await assert.rejects(legacy.list(uid));
  await assertFails(setDoc(doc(db, grant), { slot }));
  const reports = createQuestionReportRepository(db);
  const payload = await createReportPayload({
    user: { uid, emailVerified: true },
    quiz,
    question: historyQuestions[0],
    category: 'answer',
    reason: 'Please verify this answer.',
  });
  await assert.rejects(reports.submit(uid, payload));
  await seed(grant, { slot });
  await reports.submit(uid, payload);
  const service = createExamHistoryRepository(db, { loadPrivate: async () => quiz });
  const attempt = () => historyAttempt({ source: examHistorySource(quiz, uid) });
  await service.save(uid, await attempt());
  const notebook = createStudyNotebookRepository(db, { loadPrivate: async () => quiz });
  const ref = await createNotebookReference(quiz, historyQuestions[0], uid);
  const note = await createNotebookCommand({
    owner: uid,
    ref,
    change: { kind: 'note', value: 'Private fixture' },
    expectedGeneration: 0,
    expectedRevision: 0,
  });
  await notebook.mutate(uid, note);
  const previous = await notebook.get(uid, note.entryKey);
  await seed(revoked, { slot });
  const capture = await createNotebookCommand({
    owner: uid,
    ref,
    change: { kind: 'outcome', correct: false },
    expectedGeneration: previous.state.generation,
    expectedRevision: previous.entry.revision,
  });
  await assert.rejects(notebook.mutate(uid, capture));
  await seed(grant, { slot });
  await assert.rejects(reports.submit(uid, { ...payload, reason: 'Check this new version.' }));
  await assert.rejects(service.save(uid, await attempt()));
});
