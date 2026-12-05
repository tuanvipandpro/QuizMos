import { caseStudies } from '../data/ab100CaseStudies.js';

export const caseQuestionDivider = '\n\n## Question\n\n';

// Text-only consumers, including exam snapshots, need the shared context too.
export function questionText(question) {
  if (!Object.hasOwn(caseStudies, question.caseStudy)) return question.question;
  const prompt = question.includesCaseStudy
    ? question.question.slice(question.question.lastIndexOf('\n\n') + 2)
    : question.question;
  return caseStudies[question.caseStudy] + caseQuestionDivider + prompt;
}
