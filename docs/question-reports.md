# Private question reports

Refs #83. Practice and mock exams offer a private report preview. In a running exam, reporting covers question wording, the marked answer or an illustration. Explanation reports become available after submission. The report does not change or pause the study session.

## Intake and access

- A verified, non-anonymous account can submit and read its own reports. The preview shows the complete payload, including the source, question ID, version when available, fingerprint, problem type, explanation source and your reason. Only the metadata and reason are sent. Treat the reason as private and keep question text, AI output, personal data and credentials out of it. The client and Rules reject common credential forms. Those checks are not exhaustive.
- The online transaction creates `users/{uid}/questionReports/{id}` and advances `users/{uid}/questionReportState/intake` together. Rules verify both writes, the payload hash used as the document ID, and five new reports in any rolling 24 hours using server timestamps. An exact retry returns the existing report without consuming quota. The browser clock is used only for early error feedback. Cloud-custom reports must name an instance and version owned by the authenticated reporter.
- Users can read review states and notes from My reports. Only a trusted Firebase operator can update the review map. Ordinary clients have no moderation grants, including clients claiming to be reviewers.

## Trusted review

1. Use the approved Firebase operator account and the project’s authorized intake process to locate the owner-scoped report. Keep the report payload, document ID, creation time and quota record intact.
2. Claim a submitted report by replacing its `review` map with `in-review`, your approved reviewer identifier, a short note and a null `updateId`. Review the versioned evidence against the bank or authorized source. Do not paste private content or credentials into a note.
3. After reviewing the evidence, set `resolved` or `rejected` with the same reviewer identifier and a clear note. For a public-bank resolution, reference the specific matching entry in `src/data/quizUpdates.js`. A private report or rejection keeps `updateId` null. A normal tracked question correction is required before linking its reviewed update.
4. To validate the change before applying it, pass a JSON object containing the report’s `payload`, its `current` review map and the proposed `next` review map to `node scripts/prepare-question-report-review.mjs` on standard input. The script prints the validated review map without connecting to Firebase. Re-read the report before writing and use an update-time precondition when using an administrative SDK so another operator’s claim is not overwritten.

## Rollout

Keep `VITE_QUESTION_REPORTS_ENABLED=false` until compatible production Rules, index availability and the trusted intake/review process are verified with an approved test account. Follow the [Firebase release procedure](../firebase/README.md#before-merge-and-production-enablement). Publishing the candidate Rules permits verified direct client intake under those Rules, so publication needs separate owner authorization. The status query uses the default collection index for descending `createdAt` and document ID.

If rollback is required, disable the client and reconcile the Rules to stop intake while retaining reports and administrative access.

## Verification map

| Requirement                                             | Verification                                                                                                                                                                                                                                                                                       |
| ------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| REPORT-01 Private, versioned preview and input recovery | Domain tests cover source projection and reason validation. Browser tests cover preview, Vietnamese and English, and recovery after a failed submission.                                                                                                                                           |
| REPORT-02 Controlled intake                             | Emulator tests check verified owner access, private source versions, atomic writes, exact retries, concurrent submissions and the rolling quota boundary.                                                                                                                                          |
| REPORT-03 Human review and compatible study             | Domain tests check reviewer ownership and reviewed update IDs. Emulator tests cover privileged review and rejected client status writes. Browser tests check owner/source changes, reviewed-update navigation and exam deadline, answers and flags. Production acceptance remains a separate task. |
