import { before, after, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { initializeTestEnvironment, assertFails } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { createDiscussionRepository as repo } from '../../src/services/discussionRepository.js';
import { secureId } from '../../src/utils/secureId.js';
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
});
beforeEach(() => env.clearFirestore());
after(() => env?.cleanup());
const client = (uid, mod = false, verified = true) =>
  env
    .authenticatedContext(uid, {
      email_verified: verified,
      quizModerator: mod,
      firebase: { sign_in_provider: 'google.com' },
    })
    .firestore();
const bank = 'dp-800';
const make = (thread = null) => ({
  id: secureId(),
  operation: secureId(),
  revision: 0,
  thread,
  alias: 'Learner',
  text: 'A public discussion.',
  questionId: null,
  fingerprint: null,
});
const clearWindow = (uid) =>
  env.withSecurityRulesDisabled((ctx) =>
    deleteDoc(doc(ctx.firestore(), 'users', uid, 'discussionState', 'last'))
  );
test('approved projections, owner edits, moderation, reports, locked and hidden subtrees', async () => {
  const db = client('alice'),
    alice = repo(db),
    bob = repo(client('bob')),
    mod = repo(client('mod', true)),
    guest = repo(env.unauthenticatedContext().firestore());
  const topic = make();
  await alice.save(bank, 'alice', topic);
  await alice.save(bank, 'alice', topic);
  const privateRow = (await alice.list(bank, 'mine', { uid: 'alice' })).items[0];
  assert.equal(privateRow.status, 'pending');
  assert.equal((await guest.list(bank, 'threads')).items.length, 0);
  await assertFails(bob.list(bank, 'mine', { uid: 'alice' }));
  await assertFails(bob.moderate(bank, privateRow, 'publish'));
  await assertFails(alice.save(bank, 'alice', make()));
  await mod.moderate(bank, privateRow, 'publish');
  const published = (await guest.list(bank, 'threads')).items[0];
  assert.equal(published.text, topic.text);
  assert.equal(published.owner, undefined);
  const reply = make(topic.id);
  await bob.save(bank, 'bob', reply);
  await mod.moderate(bank, (await mod.list(bank, 'pending')).items[0], 'publish');
  assert.equal((await guest.list(bank, 'replies', { thread: topic.id })).items.length, 1);
  await clearWindow('bob');
  await bob.report(bank, 'bob', topic.id, null);
  await bob.report(bank, 'bob', topic.id, null);
  const flags = await mod.list(bank, 'reports');
  assert.equal(flags.items.length, 1);
  await assertFails(alice.list(bank, 'reports'));
  await mod.dismiss(bank, flags.items[0].id);
  await mod.moderate(bank, await mod.reviewTarget(bank, topic.id), 'lock');
  await assertFails(repo(client('c')).save(bank, 'c', make(topic.id)));
  await mod.moderate(bank, await mod.reviewTarget(bank, topic.id), 'hide');
  await assertFails(guest.list(bank, 'replies', { thread: topic.id }));
  await mod.moderate(bank, await mod.reviewTarget(bank, topic.id), 'publish');
  await mod.moderate(bank, await mod.reviewTarget(bank, topic.id), 'unlock');
  await clearWindow('alice');
  const old = await mod.reviewTarget(bank, topic.id);
  await alice.save(bank, 'alice', { ...old, operation: secureId(), text: 'Edited text' });
  assert.equal((await guest.list(bank, 'threads')).items.length, 0);
  const edited = await mod.reviewTarget(bank, topic.id);
  await alice.save(bank, 'alice', { ...edited, operation: secureId(), remove: true });
  assert.equal((await mod.reviewTarget(bank, topic.id)).text, '');
});
test('unverified writes, unmatched projections and direct changes to moderation state are denied', async () => {
  const topic = make();
  const db = client('alice');
  await assertFails(repo(client('alice', false, false)).save(bank, 'alice', topic));
  await repo(db).save(bank, 'alice', topic);
  const privateRef = doc(db, 'discussionBanks', bank, 'submissions', topic.id);
  await assertFails(updateDoc(privateRef, { status: 'published' }));
  await assertFails(
    setDoc(doc(client('alice', true), 'discussionBanks', bank, 'threads', topic.id), {
      text: 'unreviewed',
    })
  );
  await assertFails(
    getDoc(
      doc(
        env.unauthenticatedContext().firestore(),
        'discussionBanks',
        bank,
        'submissions',
        topic.id
      )
    )
  );
});
