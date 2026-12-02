import { CUSTOM_QUIZ_API_URL } from '../config/customQuizBackend.js';
import { loadPrivateQuiz } from './privateQuizSource.js';
import { db } from '../config/firebase';
import { createStudyNotebookRepository } from './studyNotebookRepository.js';

export default createStudyNotebookRepository(db, {
  loadPrivate: CUSTOM_QUIZ_API_URL ? loadPrivateQuiz : null,
});
