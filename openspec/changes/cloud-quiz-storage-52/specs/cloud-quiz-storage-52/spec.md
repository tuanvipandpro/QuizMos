## ADDED Requirements

### Requirement: CQ-1 Private CRUD and replay

The system SHALL authenticate Firebase identities and enforce slot, size, version and operation constraints in the Worker.

#### Scenario: Private CRUD and replay

- **WHEN** two uploads contend or a committed response is lost
- **THEN** no duplicate slot or overwritten generation results

### Requirement: CQ-2 Compatibility and recovery

The system SHALL retain drafts, checkpoints and current-source authorization across failures and account changes.

#### Scenario: Compatibility and recovery

- **WHEN** a source is replaced while private learning data is being written
- **THEN** obsolete versions are rejected and a durable operation can resume

### Requirement: CQ-3 Rehearsed migration

The system SHALL validate and reconcile imported owner slots and persist the source metadata for rollback.

#### Scenario: Rehearsed migration

- **WHEN** a frozen migration is replayed
- **THEN** verified records keep their original identity, versions, timestamps and checkpoints
