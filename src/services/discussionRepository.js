import {
  collection,
  doc,
  documentId,
  getDocsFromServer,
  getDocFromServer,
  query,
  where,
  limit,
  startAfter,
  orderBy,
  runTransaction,
  serverTimestamp,
} from 'firebase/firestore';
import { secureId } from '../utils/secureId.js';

const pageSize = 15;
export const newDiscussionId = secureId;
export function createDiscussionRepository(db) {
  const bankRef = (bank) => doc(db, 'discussionBanks', bank);
  const submissions = (bank) => collection(bankRef(bank), 'submissions');
  const pub = (bank, thread, id) =>
    thread
      ? doc(bankRef(bank), 'threads', thread, 'replies', id)
      : doc(bankRef(bank), 'threads', id);
  const flags = (bank) => collection(bankRef(bank), 'reports');
  const charge = (tx, uid, bank, id, type) =>
    tx.set(doc(db, 'users', uid, 'discussionState', 'last'), {
      bank,
      id,
      type,
      at: serverTimestamp(),
    });
  return {
    async list(bank, view, { uid, thread, cursor } = {}) {
      let ref;
      const constraints = [];
      if (view === 'threads') ref = collection(bankRef(bank), 'threads');
      else if (view === 'replies') ref = collection(pub(bank, null, thread), 'replies');
      else if (view === 'reports') ref = flags(bank);
      else {
        ref = submissions(bank);
        if (view === 'mine') constraints.push(where('owner', '==', uid));
        else constraints.push(where('status', '==', view));
      }
      constraints.push(orderBy(documentId()));
      if (cursor) constraints.push(startAfter(cursor));
      const page = await getDocsFromServer(query(ref, ...constraints, limit(pageSize)));
      return {
        items: page.docs.map((s) => ({ ...s.data(), id: s.id })),
        cursor: page.size === pageSize ? page.docs.at(-1) : null,
      };
    },
    async save(
      bank,
      uid,
      { id, thread, alias, text, questionId, fingerprint, revision, operation, remove = false }
    ) {
      const ref = doc(submissions(bank), id);
      return runTransaction(db, async (tx) => {
        const existing = (await tx.get(ref)).data();
        if (existing?.operation === operation && existing.owner === uid) return;
        if ((existing?.revision || 0) !== revision || (existing && existing.owner !== uid))
          throw Error('The post changed. Refresh and retry.');
        const record = {
          owner: uid,
          thread,
          alias: remove ? '' : alias.trim(),
          text: remove ? '' : text.trim(),
          questionId,
          fingerprint,
          locked: existing?.locked || false,
          status: remove ? 'removed' : 'pending',
          revision: revision + 1,
          operation,
          updatedAt: serverTimestamp(),
        };
        if (
          !remove &&
          (!record.alias || record.alias.length > 60 || !record.text || record.text.length > 2000)
        )
          throw Error('Enter a public alias and a message of up to 2,000 characters.');
        if (!remove) charge(tx, uid, bank, id, 'post');
        if (existing?.status === 'published') tx.delete(pub(bank, thread, id));
        tx.set(ref, record);
      });
    },
    async moderate(bank, item, action) {
      const ref = doc(submissions(bank), item.id);
      return runTransaction(db, async (tx) => {
        const post = (await tx.get(ref)).data();
        if (!post || post.revision !== item.revision || post.status === 'removed')
          throw Error('The post changed. Refresh and retry.');
        const status = action === 'hide' ? 'hidden' : 'published';
        const locked = action === 'lock' ? true : action === 'unlock' ? false : post.locked;
        const next = {
          ...post,
          status,
          locked,
          revision: post.revision + 1,
          updatedAt: serverTimestamp(),
        };
        tx.set(ref, next);
        const publicRef = pub(bank, post.thread, item.id);
        if (status === 'published') {
          const { alias, text, questionId, fingerprint, revision, updatedAt } = next;
          tx.set(publicRef, { alias, text, questionId, fingerprint, revision, updatedAt, locked });
        } else if (post.status === 'published') tx.delete(publicRef);
      });
    },
    async report(bank, uid, id, thread) {
      const ref = doc(flags(bank), uid + '_' + id);
      return runTransaction(db, async (tx) => {
        if ((await tx.get(ref)).exists()) return;
        tx.set(ref, { owner: uid, post: id, thread, at: serverTimestamp() });
        charge(tx, uid, bank, ref.id, 'flag');
      });
    },
    async dismiss(bank, id) {
      return runTransaction(db, async (tx) => {
        tx.delete(doc(flags(bank), id));
      });
    },
    async reviewTarget(bank, id) {
      const snap = await getDocFromServer(doc(submissions(bank), id));
      return snap.exists() ? { ...snap.data(), id } : null;
    },
  };
}
