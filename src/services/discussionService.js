import { db, auth } from '../config/firebase';
import { createDiscussionRepository } from './discussionRepository.js';
export default createDiscussionRepository(db);
export async function canModerate(uid) {
  const user = auth.currentUser;
  if (!uid || user?.uid !== uid) return false;
  const result = await user.getIdTokenResult();
  return auth.currentUser?.uid === uid && result.claims.quizModerator === true;
}
