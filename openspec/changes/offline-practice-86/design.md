# Design

## Context

Learners need to reopen selected public practice banks after losing connectivity.

## Decisions

Register a build-scoped service worker for the static application shell. Keep explicit public downloads in IndexedDB, separate from account-owned Firebase content and existing session drafts.

Validate the downloaded bank digest against the catalog embedded in the build. Fetch and decode every referenced image before replacing a complete package in one transaction. Keep the old package on failure. Scope storage by deployment path and enforce an aggregate size limit.

Use the existing Practice renderer and answer/session keys. Pin the in-memory questions and illustrations during study. Browser service worker activation follows the normal lifecycle so a waiting build does not take over a running exam. Remove downloads in Quiz Bank. A newer build can retire the offline worker and its scoped caches during rollback.

## Verification

- a learner opens the installed build offline -> the library and Practice shell open
- an update fails midway -> the previous questions and images remain available
- a learner reloads offline during Practice -> the selected answers and current position are restored under existing session rules
