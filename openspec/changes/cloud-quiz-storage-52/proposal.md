# Why

Refs #52. Move private custom-quiz persistence behind a Firebase-authenticated Worker with private R2 content and D1 slot metadata.

## What Changes

- Private CRUD and replay.
- Compatibility and recovery.
- Rehearsed migration.

## Capabilities

### New Capabilities

- `cloud-quiz-storage-52`: Move private custom-quiz persistence behind a Firebase-authenticated Worker with private R2 content and D1 slot metadata.

### Modified Capabilities

None.

## Impact

Ship a separate Worker and local-only Wrangler configuration. Keep Firestore as the default adapter. The alternative adapter fetches metadata first, loads the chosen immutable content version on demand, and rechecks owner/session after every request. Guest and public study remain independent.
