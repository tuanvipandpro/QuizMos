# Private custom-quiz storage

Refs #52. The default frontend uses Firestore. A separate Worker uses Firebase ID tokens, private R2 objects and D1 metadata. Public banks, guest uploads, sign-in, AI and profile storage keep their existing paths. Each owner has three slots and every saved quiz has 1–100 validated questions. Wire requests are capped at 1 MiB and the custom content envelope at 750 KiB. A configured alternative fails closed on storage, credential or permission errors.

## Deployment contract

Use the local example in `worker/custom-quizzes/wrangler.local.jsonc` for local Wrangler/Miniflare work. For each approved staging or production environment supply its own Worker, private R2 `QUIZZES_BUCKET`, D1 `QUIZZES_DB`, reviewed SQL migrations, `FIREBASE_PROJECT_ID`, exact `ALLOWED_ORIGINS`, `CUSTOM_MODE`, and periodic recovery trigger. Never reuse the App AI database, bindings, deployment credentials or inference budget. Keep public R2 access disabled. Verify Workers Free CPU with signed tokens and the largest accepted input, request/R2/D1 volumes, billing activation and storage estimates on the designated account before provisioning or rollout. The local elapsed-time measurement includes I/O and cannot certify the platform CPU limit.

Provide the server identity as Worker secrets `SOURCE_CLIENT_EMAIL` and `SOURCE_SIGNING_KEY`. The Worker exchanges a signed service assertion for a short-lived Google OAuth token and writes server-owned source markers. Keep IAM narrowly scoped and audit access. Review current production Firestore Rules and indexes before publishing the additive candidate. No client can write `quizmosControl/customStorage`, source grants or revocations. Production frontend configuration uses the public repository variable `VITE_CUSTOM_QUIZ_API_URL` (Worker origin). Separate delivery authorization is required to change it or deploy resources.

## Storage and recovery

The metadata list omits questions. The client fetches the selected instance/version, checks the question schema and clears in-memory content on account/selection changes. Private routes refresh on entry, window focus and at 30-second intervals while visible. Every mutation checks the authenticated owner, operation ID and expected instance/revision or content version at the server. Rename keeps progress. Replacement advances the content version and resets the checkpoint. Deletion releases the slot; reuse creates a new instance. Device drafts use the original UID/instance/version keys.

D1 reserves an operation and a slot before R2 upload. The immutable object key is derived from owner and operation. Once upload completes, a prepared operation can be completed by either the caller or scheduled recovery. Replacing or deleting content revokes the old generation before publishing the D1 change. D1 atomically updates the slot, garbage journal and operation phase. New-generation grants follow that commit. History, Notebook and question-report Rules check the grant **and** absence of a permanent revocation. A delayed grant cannot revive retired content. A maintenance gap can temporarily deny dependent writes; retry after recovery. Existing History snapshots remain readable independently.

Exact retries reuse a receipt; conflicting payloads with the same operation ID fail. Recovery expires incomplete uploads after 24 hours and retries object cleanup after a further 24-hour grace period, checking current and pending references first. Retain small operation receipts and instance tombstones for idempotency and protection against ID reuse. Reconciliation works in bounded batches. Monitor pending operations, oldest pending age, garbage backlog, D1 size and per-account rate limiting. Stop cutover if recovery or the measured Free-plan limits are unsuitable.

## Frozen import and reconciliation

1. Inventory the authorized Firebase project and check actual current clients, Rules, copies/backups and rollback ownership. Use isolated storage for private snapshots outside Git. A project with zero private quizzes still requires a verified inventory.
2. Publish the reviewed Rules under separate authorization. Absent control defaults to Firestore. An operator sets `quizmosControl/customStorage.authority` to `frozen` before the consistent backup. This rejects custom writes from older clients as well. Configure the separate Worker in `import` mode with the designated verified Firebase operator UID in `MIGRATION_UID`. No ordinary client can use the import endpoints.
3. In an authorized operator process supply `QUIZ_MIGRATION_PROJECT`, the HTTPS Worker origin in `QUIZ_MIGRATION_API`, a short-lived Firebase ID token for that operator in `QUIZ_MIGRATION_ID_TOKEN` and a short-lived Google Firestore IAM access token in `QUIZ_FIRESTORE_ACCESS_TOKEN`. Supply credentials through private runtime settings. The tool prints counts and failures. Snapshots contain private material.
4. Use the following sequence with a new private file path. Backup reads all user slot documents through a paged collection-group query and records document update times. Import validates the frozen source against the backup, preserves timestamps including nanoseconds, and resumes by deterministic operation identity. Verify compares every target owner/slot, content, version, timestamps and checkpoint, including detection of extra target records.

```sh
node scripts/private-quiz-migration.mjs backup /private/source.json
node scripts/private-quiz-migration.mjs dry-run /private/source.json
node scripts/private-quiz-migration.mjs import /private/source.json --apply
node scripts/private-quiz-migration.mjs verify /private/source.json
```

5. After parity, enable Worker live mode, change the control authority to `cloudflare`, and publish the verified frontend build with the API URL. Use designated owner/other-account acceptance for create, rename, replace, old URL rejection, checkpoint/Resume, Mock Exam, Notebook, History and private reports. Keep the source backup through the agreed retention window.
6. To roll back after target writes, quiesce intake, let prepared operations drain, freeze the control, then switch the Worker to operator import mode. Run `node scripts/private-quiz-migration.mjs rollback /private/pre-restore-backup.json --apply`. This saves a new backup, conditionally reconciles the old Firestore slot documents (including target deletions) and compares restored content. Keep writes frozen until parity and a staging rollback drill pass. Only then return authority and frontend configuration to Firestore. Reconcile a fresh frozen snapshot before any subsequent migration.

## Verification

CFQ-01–06 use signed credentials and local D1/R2 for auth, validation, concurrency, idempotency, pointer changes and failure recovery. CFQ-07–09 use Firestore emulator coverage of the authority switch and a browser flow through the real Worker handler, local D1/R2, checkpoint, Resume and timed exam. CFQ-10 uses frozen deterministic import and field-by-field inventory parity. CFQ-11/12 require measured platform CPU and staging/production acceptance. No remote rollout is implied by a source merge.
