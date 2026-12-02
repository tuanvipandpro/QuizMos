import { doc, getDocFromServer } from 'firebase/firestore';
import { db } from '../config/firebase';
import service from './customQuizService';
import { readCustomQuiz } from '../utils/customQuizModel.js';
export async function loadPrivateQuiz(uid, slot) {
  if (service.content) {
    const meta = (await service.list(uid)).find((row) => row.slotId === slot);
    return meta ? service.content(uid, meta) : null;
  }
  const snap = await getDocFromServer(doc(db, 'users', uid, 'customQuizzes', slot));
  return snap.exists() ? readCustomQuiz(slot, snap.data(), uid) : null;
}
