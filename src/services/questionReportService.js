import { db } from '../config/firebase';
import { createQuestionReportRepository } from './questionReportRepository.js';

export default createQuestionReportRepository(db);
