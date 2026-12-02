import { loadPrivateQuiz } from './privateQuizSource.js';
import { createNotebookSourceResolver } from './studyNotebookSources.js';

export function notebookSourceResolver() {
  return createNotebookSourceResolver({
    async loadBank(bank) {
      const response = await fetch(import.meta.env.BASE_URL + bank.file, { cache: 'no-store' });
      if (response.status === 404) return null;
      if (!response.ok) throw new Error('Notebook source unavailable');
      return response.json();
    },
    loadPrivate: loadPrivateQuiz,
  });
}
