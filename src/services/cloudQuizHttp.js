import { cloudQuizId, customQuizError, readCustomQuiz } from '../utils/customQuizModel.js';
import { contentHash } from '../utils/contentHash.js';
import { orderObjectKeys } from '../utils/questionFingerprint.js';

export function createCloudQuizHttp(url, auth, { fetchImpl = fetch } = {}) {
  const root = url.replace(/\/$/, '') + '/v1/custom-quizzes';
  const current = (uid) => {
    if (!uid || auth.getCurrentUser()?.uid !== uid) throw customQuizError('SESSION_CHANGED');
  };
  async function request(uid, path, method = 'GET', input) {
    current(uid);
    let endpoint;
    try {
      endpoint = new URL(root);
    } catch {
      throw customQuizError('MAINTENANCE');
    }
    if (
      (endpoint.protocol !== 'https:' &&
        !(
          endpoint.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(endpoint.hostname)
        )) ||
      endpoint.username ||
      endpoint.password ||
      endpoint.search ||
      endpoint.hash
    )
      throw customQuizError('MAINTENANCE');
    for (let attempt = 0; attempt < 2; attempt++) {
      const token = await auth.getIdToken(uid, attempt > 0);
      current(uid);
      const response = await fetchImpl(root + path, {
        method,
        headers: {
          Authorization: 'Bearer ' + token,
          ...(input ? { 'Content-Type': 'application/json' } : {}),
        },
        cache: 'no-store',
        credentials: 'omit',
        redirect: 'error',
        body: input ? JSON.stringify(input) : undefined,
        signal: AbortSignal.timeout(30000),
      });
      current(uid);
      if (response.status === 401 && !attempt) continue;
      const data = await response.json();
      current(uid);
      if (!response.ok)
        throw customQuizError(
          data.error === 'AUTH_UNAVAILABLE' ? 'NETWORK' : data.error || 'NETWORK'
        );
      return data;
    }
  }
  // Stable IDs include the expected generation and payload, so a response-loss
  // retry even after a reload identifies the same mutation.
  async function operation(uid, kind, fields) {
    const key = await contentHash(JSON.stringify(orderObjectKeys([uid, kind, fields])));
    return [
      key.slice(0, 8),
      key.slice(8, 12),
      key.slice(12, 16),
      key.slice(16, 20),
      key.slice(20, 32),
    ].join('-');
  }
  const identity = (q) => ({ instanceId: q.instanceId, revision: q.revision });
  const mutate = async (uid, q, type, suffix, method, fields) => {
    const operationId = await operation(uid, type, [q.slotId, q.storageGeneration, fields]);
    const result = await request(uid, '/' + q.slotId + suffix, method, { ...fields, operationId });
    return result.slotId;
  };
  return {
    async list(uid) {
      return (await request(uid, '')).map((meta) => ({
        ...meta,
        owner: uid,
        kind: 'cloud-custom',
        name: meta.title,
        id: cloudQuizId(meta.slotId, meta.instanceId),
      }));
    },
    async content(uid, meta) {
      const data = await request(
        uid,
        '/' +
          meta.slotId +
          '/content?' +
          new URLSearchParams({ instance: meta.instanceId, version: String(meta.contentVersion) })
      );
      const {
        contentHash: _hash,
        bytes: _bytes,
        formatVersion: _format,
        slotId,
        storageGeneration,
        ...record
      } = data;
      return { ...readCustomQuiz(slotId, record, uid), storageGeneration };
    },
    async create(uid, { title, questions, instanceId }) {
      return (
        await request(uid, '', 'POST', { title, questions, instanceId, operationId: instanceId })
      ).slotId;
    },
    rename: (uid, q, title) => mutate(uid, q, 'rename', '', 'PATCH', { ...identity(q), title }),
    replace: (uid, q, { title, questions }) =>
      mutate(uid, q, 'replace', '/content', 'PUT', { ...identity(q), title, questions }),
    remove: (uid, q) => mutate(uid, q, 'remove', '', 'DELETE', identity(q)),
    checkpoint: (uid, q, questionIndex, questionId) =>
      mutate(uid, q, 'checkpoint', '/checkpoint', 'PUT', {
        instanceId: q.instanceId,
        contentVersion: q.contentVersion,
        questionIndex,
        questionId: String(questionId),
      }),
  };
}
