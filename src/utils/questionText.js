import { caseStudies } from '../data/ab100CaseStudies.js';

export const caseQuestionDivider = '\n\n## Question\n\n';

// Text-only consumers, including exam snapshots, need the shared context too.
export function questionText(question) {
  if (typeof question.caseStudy !== 'string' || !Object.hasOwn(caseStudies, question.caseStudy))
    return question.question;
  const prompt =
    question.includesCaseStudy === true
      ? question.question.split('\n\n').at(-1)
      : question.question;
  return caseStudies[question.caseStudy] + caseQuestionDivider + prompt;
}
