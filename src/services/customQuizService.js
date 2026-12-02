import { db } from '../config/firebase';
import { createCustomQuizService } from './customQuizRepository.js';

import { CUSTOM_QUIZ_API_URL } from '../config/customQuizBackend.js';
import authService from './authService';
import { createCloudQuizHttp } from './cloudQuizHttp.js';
export default CUSTOM_QUIZ_API_URL
  ? createCloudQuizHttp(CUSTOM_QUIZ_API_URL, authService)
  : createCustomQuizService(db);
