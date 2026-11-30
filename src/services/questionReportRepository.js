import {
  collection,
  doc,
  documentId,
  getDocFromServer,
  getDocsFromServer,
  limit,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  startAfter,
} from 'firebase/firestore';
import {
  nextReportQuota,
  reportError,
  reportIdentity,
  validateReportPayload,
  validateReportReview,
} from '../utils/questionReports.js';

const PAGE_SIZE = 20;
const submitted = { status: 'submitted', reviewer: null, note: null, updateId: null };

function readReport(snapshot) {
  const { createdAt, payload, review } = snapshot.data();
  if (typeof createdAt?.toMillis !== 'function') throw reportError('INVALID');
  validateReportPayload(payload);
  validateReportReview(review, payload.source);
  return { id: snapshot.id, createdAt: createdAt.toMillis(), payload, review };
}

export function createQuestionReportRepository(db) {
  const owner = (uid) => {
    if (typeof uid !== 'string' || !uid || uid.includes('/')) throw reportError('AUTH');
    return doc(db, 'users', uid);
  };
  return {
    async submit(uid, payload) {
      const id = await reportIdentity(payload);
      const user = owner(uid);
      const report = doc(user, 'questionReports', id);
      const quota = doc(user, 'questionReportState', 'intake');
      for (let attempt = 0; ; attempt++) {
        let observedId;
        try {
          return await runTransaction(db, async (tx) => {
            const existing = await tx.get(report);
            if (existing.exists()) return { id, duplicate: true };
            const state = (await tx.get(quota)).data();
            observedId = state?.lastReportId ?? null;
            if (state && !Array.isArray(state.times)) throw reportError('INVALID');
            const times = state ? [...state.times, state.lastAt] : [];
            const retained = nextReportQuota(
              times.map((time) => time?.toMillis?.()),
              Date.now()
            );
            // Server transforms cannot be array elements. Keep the latest
            // timestamp in a separate field until the next accepted report.
            tx.set(quota, {
              times: times.slice(times.length - retained.length),
              lastReportId: id,
              lastAt: serverTimestamp(),
            });
            tx.set(report, { payload, review: submitted, createdAt: serverTimestamp() });
            return { id, duplicate: false };
          });
        } catch (error) {
          // Rules can see a concurrent quota change before Firestore reports a
          // transaction conflict. Retry only when a server read confirms progress.
          if (error.code !== 'permission-denied' || observedId === undefined || attempt >= 2)
            throw error;
          const current = (await getDocFromServer(quota)).data()?.lastReportId ?? null;
          if (current === observedId) throw error;
        }
      }
    },
    async list(uid, cursor = null) {
      const reports = collection(owner(uid), 'questionReports');
      const ordered = [orderBy('createdAt', 'desc'), orderBy(documentId(), 'desc')];
      if (cursor) ordered.push(startAfter(cursor));
      const result = await getDocsFromServer(query(reports, ...ordered, limit(PAGE_SIZE)));
      return {
        items: result.docs.map(readReport),
        cursor: result.size === PAGE_SIZE ? result.docs.at(-1) : null,
      };
    },
  };
}
