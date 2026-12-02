## ADDED Requirements

### Requirement: CQ-1 Private intake

The system SHALL allow verified users to submit bounded threads and replies with duplicate and posting limits.

#### Scenario: Private intake

- **WHEN** a learner posts a thread twice
- **THEN** one pending submission exists and guests cannot see it

### Requirement: CQ-2 Controlled publication

The system SHALL authorize owner and moderator transitions and expose only approved fields.

#### Scenario: Controlled publication

- **WHEN** a moderator hides or locks a thread
- **THEN** readers cannot read hidden replies and new replies to locked threads are denied

### Requirement: CQ-3 Discussion UI

The system SHALL support paginated public reading, owner edits, reporting and moderation in both languages.

#### Scenario: Discussion UI

- **WHEN** a request fails or the account changes
- **THEN** valid input is recoverable and another account cannot see the previous draft
