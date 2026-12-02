# Design

## Context

Learners need moderated question-linked threads and replies on public certification banks.

## Decisions

Store private submissions and moderation reports separately from approved public projections. Use Firebase Auth, a verified non-anonymous owner and the server-issued quizModerator claim. Accept a learner-selected public alias and plain text. Paginate collection reads.

Couple approval, hiding, deletion and locking to the appropriate public projection atomically. Link optional questions by stable ID and content hash. Edits require reapproval. Removing a thread hides its subtree. Require an existing unlocked thread for posting and approving replies.

Limit writes per account using a transaction and server time. Keep drafts across recoverable errors and remount sensitive state on account or bank switches. The feature lives on public quiz overview. Publish compatible Rules and validate moderator operations before switching on the client.

## Verification

- a learner posts a thread twice -> one pending submission exists and guests cannot see it
- a moderator hides or locks a thread -> readers cannot read hidden replies and new replies to locked threads are denied
- a request fails or the account changes -> valid input is recoverable and another account cannot see the previous draft
