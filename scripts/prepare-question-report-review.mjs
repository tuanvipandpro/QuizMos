import { readFileSync } from 'node:fs';
import { quizUpdates } from '../src/data/quizUpdates.js';
import { prepareReportReview, validateReportPayload } from '../src/utils/questionReports.js';

try {
  if (process.argv.length !== 2) throw new Error('Read the review input from standard input.');
  const { payload, current, next } = JSON.parse(readFileSync(0, 'utf8'));
  const { source } = validateReportPayload(payload);
  console.log(JSON.stringify(prepareReportReview(current, next, source, quizUpdates), null, 2));
} catch {
  console.error(
    'Cannot prepare review. Check the report metadata, reviewer, and update reference.'
  );
  process.exitCode = 1;
}
