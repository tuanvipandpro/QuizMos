# Design

## Context

Move private custom-quiz persistence behind a Firebase-authenticated Worker with private R2 content and D1 slot metadata.

## Decisions

Ship a separate Worker and local-only Wrangler configuration. Keep Firestore as the default adapter. The alternative adapter fetches metadata first, loads the chosen immutable content version on demand, and rechecks owner/session after every request. Guest and public study remain independent.

Reserve an owner slot and request fingerprint in D1 before storing an immutable R2 generation. A durable operation moves through uploading, prepared, committed and done. Retry exact requests, condition SQL writes on the operation phase, keep receipts, bound requests, and reconcile unfinished operations and garbage on a schedule.

A server-owned Firestore cutover setting freezes legacy writes. Under Cloudflare authority, History, Notebook and report Rules require a UID/slot/version grant and absence of its permanent revocation marker. Revoke before replacing or deleting, commit the authoritative D1 change and then grant the new version. Out-of-order grants cannot resurrect a retired version.

Preserve identity, timestamps and checkpoints in the migration format. Import only while frozen with a separately authorized migration identity. Compare canonical source, metadata, counts and hashes offline and drill rollback on staging. Live inventory, plan CPU measurement and production cutover require separately confirmed resources and access.

## Verification

- two uploads contend or a committed response is lost -> no duplicate slot or overwritten generation results
- a source is replaced while private learning data is being written -> obsolete versions are rejected and a durable operation can resume
- a frozen migration is replayed -> verified records keep their original identity, versions, timestamps and checkpoints
