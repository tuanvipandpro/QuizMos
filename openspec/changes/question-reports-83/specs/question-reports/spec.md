# Spec Delta

## ADDED Requirements

### Requirement: REPORT-01 Reviewed private submission

The system SHALL preview bounded report fields and preserve source/question identity and content fingerprints without automatically submitting source content, private notes, AI output or credentials.

#### Scenario: Inspect and retry

- **WHEN** a learner reviews a report or a submission fails
- **THEN** permitted fields remain inspectable and valid input is retained for retry

### Requirement: REPORT-02 Controlled intake

The system SHALL permit verified authenticated owner submissions, enforce five new reports per rolling day on the server and make identical retries idempotent. Owners SHALL read only their reports and SHALL NOT change review state.

#### Scenario: Concurrent or duplicate submission

- **WHEN** repeated/concurrent requests reach the intake
- **THEN** exact retries reuse the same report and new submissions cannot exceed quota

### Requirement: REPORT-03 Human review and compatible study

The system SHALL expose submitted, in-review, resolved and rejected state with reviewer ownership and reviewed resolution references. Reporting SHALL preserve study state, deadlines and focus. Production activation SHALL require compatible verified Rules.

#### Scenario: Account change and resolution

- **WHEN** the account changes or a trusted reviewer resolves a report
- **THEN** stale account UI cannot expose results and a resolution identifies the reviewed correction rather than modifying answers automatically
