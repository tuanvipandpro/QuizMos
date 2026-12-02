import { secureId } from '../../src/utils/secureId.js';
const key = 'quiz-e2e-discussions';
const read = () => JSON.parse(sessionStorage.getItem(key) || '[]');
export async function canModerate(uid) {
  return uid === 'test-moderator';
}
export default {
  async list(bank, view, { uid, thread } = {}) {
    const items = read().filter(
      (p) =>
        p.bank === bank &&
        (view === 'mine'
          ? p.owner === uid
          : view === 'threads'
            ? p.status === 'published' && !p.thread
            : view === 'replies'
              ? p.status === 'published' && p.thread === thread
              : p.status === view)
    );
    return { items, cursor: null };
  },
  async save(bank, uid, command) {
    if (sessionStorage.getItem(key + '-fail')) throw Error('offline');
    const items = read().filter((p) => p.id !== command.id);
    items.push({
      ...command,
      bank,
      owner: uid,
      id: command.id || secureId(),
      status: 'pending',
      revision: command.revision + 1,
    });
    sessionStorage.setItem(key, JSON.stringify(items));
  },
  async moderate(bank, row, action) {
    sessionStorage.setItem(
      key,
      JSON.stringify(
        read().map((p) =>
          p.bank === bank && p.id === row.id
            ? { ...p, status: action === 'hide' ? 'hidden' : 'published', revision: p.revision + 1 }
            : p
        )
      )
    );
  },
};
