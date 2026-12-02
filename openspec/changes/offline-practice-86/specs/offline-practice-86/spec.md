## ADDED Requirements

### Requirement: CQ-1 Install and reopen

The system SHALL support the app shell at both configured base paths.

#### Scenario: Install and reopen

- **WHEN** a learner opens the installed build offline
- **THEN** the library and Practice shell open

### Requirement: CQ-2 Explicit complete packages

The system SHALL atomically save, update and remove selected public banks with bounded verified assets.

#### Scenario: Explicit complete packages

- **WHEN** an update fails midway
- **THEN** the previous questions and images remain available

### Requirement: CQ-3 Study isolation

The system SHALL preserve versioned study content and account-scoped drafts and explain online-only operations.

#### Scenario: Study isolation

- **WHEN** a learner reloads offline during Practice
- **THEN** the selected answers and current position are restored under existing session rules
