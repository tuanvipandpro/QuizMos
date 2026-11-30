# Design

## Context

Refs #83. Study components already hold the displayed question and original source. Firebase owns account-scoped storage. No reviewer UI or report collection exists.

## Decisions

Require verified non-anonymous sign-in to submit; guests may inspect the reporting explanation. Send only source identity/version, question ID, SHA-256 fingerprints, category, explanation source and bounded user reason. Never automatically send question text, private notes, AI output or credentials. Preview every submitted field. Reject obvious credentials in the reason and explain that private content should not be pasted.

Use immutable owner-scoped reports and a transactional server-enforced quota of five new reports per rolling 24-hour window. Deterministic IDs bind the exact report to content and reason, making retries idempotent. Users can read their own reports but cannot alter review status. Trusted project maintainers review through privileged Firebase tooling; no client administrator grant is introduced. Reviewer records include submitted/in-review/resolved/rejected state, reviewer identity and a resolution note; resolved public-bank reports link a reviewed update entry. No report automatically changes quiz answers.

Components render the form/status, hooks own request generations and external IO stays in a repository. Account/source changes close sensitive UI and invalidate pending responses. Reporting does not mutate study answers, flags, checkpoints or deadlines. Keep the rollout flag disabled until compatible Rules and the intake/reviewer procedure are verified separately.

## Verification

Test provenance, redaction, duplicate/retry behavior, quota boundaries, ownership and forbidden status writes. Use fixture/emulator IO; inspect phone/desktop, VN/EN, themes, keyboard focus, validation, retry and active Exam preservation. No real reports or production publication during routine tests.
