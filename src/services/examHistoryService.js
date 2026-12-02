import { CUSTOM_QUIZ_API_URL } from '../config/customQuizBackend.js';
import { loadPrivateQuiz } from './privateQuizSource.js';
import { db } from '../config/firebase';
import { createExamHistoryRepository } from './examHistoryRepository.js';
import { createHistorySourceReader } from './examHistorySource.js';

export default {
  ...createExamHistoryRepository(db, { loadPrivate: CUSTOM_QUIZ_API_URL ? loadPrivateQuiz : null }),
  sourceStatus: createHistorySourceReader(db, {
    baseUrl: import.meta.env.BASE_URL,
    loadPrivate: loadPrivateQuiz,
  }),
};
