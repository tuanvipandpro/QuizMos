# Proposal

## Why

Refs #83. Learners need a way to identify potentially incorrect quiz content and follow a reviewed resolution without losing the exact revision they saw.

## What Changes

- Capture a categorized report with question identity, content fingerprint, explanation source and a user-reviewed summary.
- Provide authenticated, bounded intake and a status view with duplicate-safe retry and controlled human review.
- Keep private quiz content, credentials, notes and AI output out of submissions; preserve study sessions and drafts.
- Keep the client behind a disabled-by-default rollout gate until compatible production Rules and moderation access are verified.

## Capabilities

### New Capabilities

- `question-reports`: Private, versioned issue reporting and human-reviewed resolution status.

### Modified Capabilities

None.

## Impact

Study controls, translations, owner-scoped report services, candidate Firestore Rules and emulator/browser verification. No automatic content correction or production publication.
