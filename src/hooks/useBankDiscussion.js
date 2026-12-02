import { useEffect, useRef, useState } from 'react';
import service, { canModerate } from '../services/discussionService';
import { secureId } from '../utils/secureId.js';
import { contentHash } from '../utils/contentHash.js';
import { orderObjectKeys } from '../utils/questionFingerprint.js';

export function useBankDiscussion(quiz, user) {
  const [view, setView] = useState(null),
    [thread, setThread] = useState(null);
  const [rows, setRows] = useState([]),
    [cursor, setCursor] = useState(null),
    [draft, setDraft] = useState(null);
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [message, setMessage] = useState('');
  const [moderator, setModerator] = useState(false),
    [target, setTarget] = useState(null);
  const serial = useRef(0);
  const verified = user?.emailVerified === true && !user.isAnonymous;
  useEffect(() => {
    let current = true;
    canModerate(user?.uid).then(
      (allowed) => {
        if (current) setModerator(allowed);
      },
      () => {}
    );
    return () => {
      current = false;
      serial.current++;
    };
  }, [user?.uid]);
  async function run(fn, success) {
    const token = ++serial.current;
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const value = await fn();
      if (token === serial.current) success(value);
    } catch (e) {
      if (token === serial.current)
        setError(
          e.code === 'permission-denied'
            ? 'Access denied. Check posting limits and thread status.'
            : 'Request failed. Refresh or retry.'
        );
    } finally {
      if (token === serial.current) setBusy(false);
    }
  }
  function load(next = view, parent = thread, after = null) {
    setView(next);
    setThread(parent);
    setTarget(null);
    if (!after) {
      setRows([]);
      setCursor(null);
    }
    return run(
      () => service.list(quiz.id, next, { uid: user?.uid, thread: parent?.id, cursor: after }),
      (page) => {
        setRows((prev) => (after ? [...prev, ...page.items] : page.items));
        setCursor(page.cursor);
      }
    );
  }
  function compose(item = null) {
    setError('');
    setMessage('');
    setDraft({
      id: item?.id || secureId(),
      operation: secureId(),
      revision: item?.revision || 0,
      thread: item ? item.thread : view === 'replies' ? thread.id : null,
      alias: item?.alias || '',
      text: item?.text || '',
      questionId: item?.questionId || '',
      fingerprint: item?.fingerprint || null,
    });
  }
  function edit(field, value) {
    setDraft((current) => ({
      ...current,
      [field]: value,
      operation: secureId(),
      ...(field === 'questionId' ? { fingerprint: null } : {}),
    }));
  }
  function save() {
    if (!draft.alias.trim() || !draft.text.trim()) {
      setError('Enter a public alias and a message of up to 2,000 characters.');
      return;
    }
    return run(
      async () => {
        const q = quiz.questions.find((item) => String(item.id) === draft.questionId);
        const fingerprint =
          draft.fingerprint || (q ? await contentHash(JSON.stringify(orderObjectKeys(q))) : null);
        return service.save(quiz.id, user.uid, {
          ...draft,
          questionId: draft.questionId || null,
          fingerprint,
        });
      },
      () => {
        setDraft(null);
        load('mine', null);
        setMessage('Submitted for review.');
      }
    );
  }
  const mutate = (fn) => run(fn, () => load());
  return {
    view,
    thread,
    rows,
    cursor,
    draft,
    busy,
    error,
    message,
    moderator,
    verified,
    target,
    compose,
    edit,
    save,
    close() {
      serial.current++;
      setView(null);
      setBusy(false);
      setDraft(null);
      setTarget(null);
      setError('');
    },
    navigate(next, parent = null) {
      setDraft(null);
      load(next, parent);
    },
    refresh: () => load(),
    more: () => load(view, thread, cursor),
    cancelDraft: () => setDraft(null),
    remove: (item) =>
      mutate(() =>
        service.save(quiz.id, user.uid, { ...item, operation: secureId(), remove: true })
      ),
    moderate: (item, action) => mutate(() => service.moderate(quiz.id, item, action)),
    report: (item) =>
      run(
        () => service.report(quiz.id, user.uid, item.id, view === 'replies' ? thread.id : null),
        () => setMessage('Reported for moderation.')
      ),
    inspect: (item) => run(() => service.reviewTarget(quiz.id, item.post), setTarget),
    dismiss: (item) => mutate(() => service.dismiss(quiz.id, item.id)),
  };
}
