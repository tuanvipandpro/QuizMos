import { useEffect, useMemo, useSyncExternalStore } from 'react';
import customQuizService from '../services/customQuizService';
import { createCustomQuizStore } from '../services/customQuizStore.js';
import { clearCustomQuizDrafts } from '../utils/customQuizDrafts.js';

export function useCustomQuizzes(uid, enabled, selection = null, mode = null) {
  const selected = customQuizService.content ? selection : null;
  const context = customQuizService.content ? JSON.stringify([uid, selection, mode]) : null;
  const store = useMemo(
    () =>
      createCustomQuizStore(customQuizService, {
        onInvalidate: (owner, quiz) => {
          try {
            clearCustomQuizDrafts(sessionStorage, owner, quiz);
          } catch {
            /* Versioned identities remain safe when browser storage is unavailable. */
          }
        },
      }),
    []
  );
  const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot);
  useEffect(() => {
    store.activate(uid, enabled, selected, context);
    return () => store.activate(null, false);
  }, [store, uid, enabled, selected, context]);
  useEffect(() => {
    if (!enabled || !uid) return;
    const refresh = () => {
      if (!store.getSnapshot().pending) store.reload();
    };
    window.addEventListener('focus', refresh);
    const timer =
      customQuizService.content &&
      window.setInterval(() => {
        if (!document.hidden) refresh();
      }, 30000);
    return () => {
      window.removeEventListener('focus', refresh);
      if (timer) clearInterval(timer);
    };
  }, [store, uid, enabled]);
  const current =
    snapshot.uid === (uid || null) && (!customQuizService.content || snapshot.context === context);
  return {
    ...store,
    quizzes: current ? snapshot.quizzes : [],
    loading: !!uid && enabled && (!current || snapshot.loading),
    error: current ? snapshot.error : null,
    pending: current ? snapshot.pending : null,
  };
}

export function customQuizProgress(quiz, cloud) {
  return {
    progress: quiz?.checkpoint ? { [quiz.id]: quiz.checkpoint } : {},
    loading: cloud.loading,
    error: cloud.error,
    pendingQuiz: cloud.pending && quiz ? quiz.id : null,
    reload: cloud.reload,
    save: (_, index, questionId) => cloud.checkpoint(quiz, index, questionId),
  };
}
