import { resolveQuestionPresentation } from '../utils/questionPresentation.js';

const banks = import.meta.glob('./questionPresentation/*.json', { eager: true, import: 'default' });

export function getQuestionPresentation(bankId, questionId, stem) {
  if (!bankId || questionId == null) return null;
  const bank = banks['./questionPresentation/' + bankId + '.json'];
  return bank && Object.hasOwn(bank, questionId)
    ? resolveQuestionPresentation(stem, bank[questionId])
    : null;
}
