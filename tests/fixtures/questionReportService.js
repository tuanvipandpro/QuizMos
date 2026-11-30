import { reportIdentity } from '../../src/utils/questionReports.js';

const key = (uid) => 'quiz-e2e-question-reports:' + uid;
const records = (uid) => JSON.parse(sessionStorage.getItem(key(uid)) || '[]');

export default {
  async submit(uid, payload) {
    if (sessionStorage.getItem('quiz-e2e-question-reports-fail'))
      throw new Error('Fixture failure');
    const id = await reportIdentity(payload);
    const items = records(uid);
    if (items.some((item) => item.id === id)) return { id, duplicate: true };
    sessionStorage.setItem(
      key(uid),
      JSON.stringify([
        {
          id,
          createdAt: Date.now(),
          payload,
          review: { status: 'submitted', reviewer: null, note: null, updateId: null },
        },
        ...items,
      ])
    );
    return { id, duplicate: false };
  },
  async list(uid) {
    const items = records(uid);
    if (sessionStorage.getItem('quiz-e2e-question-reports-defer')) {
      sessionStorage.setItem('quiz-e2e-question-reports-list-started', uid);
      await new Promise((resolve) =>
        window.addEventListener('quiz-e2e-question-reports-list-complete', resolve, { once: true })
      );
    }
    return { items, cursor: null };
  },
};
