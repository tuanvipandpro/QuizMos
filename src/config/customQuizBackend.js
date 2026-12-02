// The empty value selects the existing Firestore backend. Invalid non-empty
// configuration is handled by the private API adapter without affecting public study.
export const CUSTOM_QUIZ_API_URL = (import.meta.env.VITE_CUSTOM_QUIZ_API_URL || '').trim();
