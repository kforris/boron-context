# Validation status

Last updated: 2026-12-02. This page tracks evidence for the product goal: a new task accurately
continues a real project using source-backed context. It is a progress record, not a release
announcement.

## Current boundary

- The repository contains the v0.9.0 trusted-continuity implementation. The latest public GitHub
  release checked on 2026-12-02 is [v0.7.1](https://github.com/kforris/boron-context/releases/tag/v0.7.1).
- [Issue #24](https://github.com/kforris/boron-context/issues/24) requires 15 naturally occurring
  task resumptions across software contribution, content production, and product/inventory work.
  Each qualifying case needs a private source-linked receipt and a separate reviewer decision. The
  last full review on 2026-10-03 found **0/15**; the 2026-10-12 pass established no new qualifying
  case. We do not infer case success from retrieval or client-reported context use.
- The technical release-candidate checks and public release decision are separate. See the
  [release checklist](release-checklist.md) for the current gates. No public v0.9.0 release has
  been authorized by this progress update.

## 2026-10-12 progress

- Captured a dated, private GitHub Traffic baseline for views, clones, referrers, and popular paths.
  Traffic is a rolling 14-day measurement; clones and unique clones are not verified people,
  installations, or active users. No retained same-method historical peak is available yet.
- Added a repeatable [traffic capture helper](../scripts/capture_github_traffic.py) for maintainers.
  It saves raw API responses outside the repository and refuses to overwrite an existing daily
  snapshot. Example:

  ```sh
  python3 scripts/capture_github_traffic.py --output-root /private/path/to/receipts
  ```

- Opened a private case register against Issue #24. Missing observations remain unknown and an
  independent reviewer must decide whether a case qualifies.

A targeted scan of retained 2026-10-03 through 2026-10-11 Markdown and JSON receipts found no
artifact that combined selected Capsule evidence with a separate reviewer decision, so the case
count remains 0/15 rather than treating missing evidence as failure or success. A reusable
[first-use validation protocol](first-use-validation.md) now defines the isolated clean-install,
first-Capsule, second-task, recovery, uninstall, and independent-review receipts.

Next: execute that protocol in an isolated environment or add a naturally occurring task only when
its complete private evidence bundle exists. Public summaries will omit private task material and
credentials.

## 2026-10-13 progress

- A fresh isolated lifecycle rehearsal reproduced a clean-install blocker on Apple Silicon macOS
  with the Swift 6.4 Command Line Tools: the menu build could not load
  `SwiftUIMacros.StateMacro` for one view-local `@State` property. The failure receipt confirmed
  `productionDatabaseTouched=false`.
- The panel height was moved into the existing observable store without changing the sizing or zoom
  policy. On the same host, the current v0.9.0 release build then succeeded, and the isolated clean
  daemon, menu, Codex plugin, uninstall, and database-retention stages all passed.
- The full historical upgrade/rollback rehearsal remains incomplete on this host because the
  extracted v0.7.8 menu source contains the same incompatible `@State` form. This is retained as a
  failed/partial result rather than counted as lifecycle success. The current-source fix still
  requires exact-head macOS/Xcode CI before merge.

This engineering result does not count as an Issue #24 task resumption or an independent first-use
review. The next product evidence remains a dedicated-account first Capsule plus separate new-task
continuation and reviewer decision.

## 2026-10-14 progress

- The lifecycle controller now applies an exact-match build compatibility shim only to its
  disposable extracted v0.7.8 menu source. The shim mirrors the current panel-height repair and
  fails closed if the historical source no longer matches the reviewed form.
- On the same Apple Silicon host, the isolated v0.7.8-to-v0.9.0 rehearsal passed current clean
  install/uninstall, previous daemon/menu/plugin install, pre-upgrade backup, upgrade continuity,
  restore into an empty database, daemon/menu/plugin rollback, rollback continuity, and final
  uninstall with durable data retained. The receipt records `productionDatabaseTouched=false`.
- Rehearsal receipts are now written with mode `0600`, matching the private-evidence contract.

This closes the 2026-10-13 historical upgrade/rollback engineering gap. It does not replace the
operator-visible [first-use validation](first-use-validation.md), provide an independent review, or
advance Issue #24 beyond 0/15.

## 2026-10-15 progress

- Prepared a bounded [volunteer trial kit](volunteer-trial-kit.md) for 3–5 opt-in participants. It
  keeps installation, first Capsule, and second-task reuse as separate conversion checkpoints and
  preserves `unknown` rather than treating missing evidence as zero.
- Added a disposable public fixture, a redaction-first support diagnostic checklist, and an
  [anonymous feedback template](trial-feedback-template.md). The form requests no identity,
  repository, prompt, or source content.
- The material is preparation only. No participant was contacted, invited, counted, or inferred
  from GitHub traffic, and no public release or Marketplace action was authorized.

Issue #24 therefore remains 0/15 with 0 independent reviews. The next evidence-bearing step is an
opt-in operator-visible first-use run with a separate reviewer, not another synthetic task.

## 2026-10-16 progress

- Audited the retrieval-latency samples behind the current release-candidate gate instead of
  generating repeated queries to improve the window. The 7-day window contains 10 natural samples
  with average / linear p95 / maximum latency of `145.50 / 409.85 / 566 ms`. The `566 ms` sample
  occurred on 2026-10-11 and comprised `200 ms` in Ontology plus `351 ms` in the live Markdown
  stage. The following nine samples are `33–219 ms`; the newest sample is `95 ms`.
- The 30-day window contains 43 samples at `178.02 / 251.40 / 2,843 ms`. Its three observations
  above `250 ms` are `2,843`, `566`, and `255 ms`; the oldest and largest occurred on 2026-09-24,
  including `2,202 ms` in the live Codebase Memory stage.
- These retained observations keep both rolling p95 gates above the `<=250 ms` threshold. Current
  behavior did not reproduce a material defect, so no code change, sample deletion, synthetic
  query, or historical rewrite was made. The release candidate remains `NO-GO` while the windows
  mature or a reproducible defect is found.

Issue #24 remains 0/15 with 0 independent reviews. The dedicated-account first-use run still needs
an opt-in operator and a separate reviewer; local engineering rehearsal cannot substitute for that
evidence.

## 2026-10-17 progress

- Intake found one naturally occurring content-production task with a concrete verified output and
  private source-linked receipts. It is retained as a candidate, not a qualifying case.
- The retained task receipt does not independently bind the task thread to the nearby project
  Capsule, no task-specific context-use disposition was recorded, and per-task omission, stale-fact,
  repeated-retrieval, correction, and signed source-window observations remain unknown.
- No separate reviewer decision exists. Issue #24 therefore remains **0/15** with **0 independent
  reviews**; missing evidence was not converted into a pass or failure.
- The 2026-10-17 rolling readback is still `NO-GO`: 7-day eligible adoption is `126/147 = 85.71%`
  and eligible selected-source coverage is `22/22 = 100%`, while retrieval p95 remains
  `399 ms` over 11 samples. The 30-day values are `576/663 = 86.88%`, `68/68 = 100%`, and
  `255 ms` over 41 samples. Boron-owned LLM calls remain zero.

The next evidence-bearing step is to retain an exact task-to-Capsule binding and task-specific
context disposition as part of the task receipt, then obtain a separate reviewer decision. The
private task evidence and GitHub Traffic snapshot remain outside the repository.

## 2026-10-18 weekly review

The [2026-10-18 weekly review](weekly-review-2026-10-18.md) records one pending natural-task
candidate, 0/15 qualifying Issue #24 cases, 0 independent reviews, the completed isolated lifecycle
rehearsal, trial-material readiness, current release gates, and the GitHub Traffic interpretation
boundary. It keeps automated engineering rehearsal separate from operator-visible first-use and
second-task evidence.

Current eligible adoption and source-coverage gates pass, while retrieval p95 remains above 250 ms
over both the 7-day and 30-day windows. The release candidate therefore remains `NO-GO`. Next week's
single priority is one complete natural-task evidence bundle with exact task-to-Capsule binding,
task-specific context disposition, required quality observations, and a separate reviewer decision.

## 2026-10-19 progress

- Retained a second natural-task candidate from a software-contribution audit. Its exact Codex task,
  Boron session, and Capsule are now bound in the private evidence register, and its material
  `RISK_STOP` output is independently reproducible from retained receipts.
- The task did not record a task-specific context-use disposition, its selected eligible file
  sources lacked measured source-window size, and no separate reviewer decision exists. Critical
  omissions and stale-fact use therefore remain unknown; the candidate is `pending` and does not
  advance Issue #24 beyond **0/15** or **0 independent reviews**.
- The 7-day retrieval window now passes at `201.55 ms` linear p95 over 8 natural samples. The
  30-day window remains above the gate at `317.20 ms` over 37 samples, including retained historical
  tails; no sample was deleted or manufactured.

The next qualifying step remains a natural task that records exact Capsule selection and a
task-specific applied/rejected/stale disposition, followed by a separate reviewer decision. Public
release, Marketplace submission, outreach, and marketing remain unauthorized.

## 2026-10-20 progress

- Retained a third naturally occurring candidate from a product/inventory operation. Its exact task
  thread, Boron session, Capsule, five selected historical receipts, terminal output, and safety
  result are bound in the private case register.
- A separate controller review compared the task output with the complete terminal history and exit
  receipt. The task-output review passed: the controller ran once, preserved five blocked sources,
  completed independently safe synchronization, deleted no local files, and kept logical transfer
  separate from the observed filesystem free-space delta. No critical omission, stale-fact use,
  repeated Capsule retrieval, or human correction was observed.
- The originating task still has no task-specific applied/rejected/stale context-use disposition.
  Its five eligible selected sources also lack measured source-window size, so signed source-window
  tokens remain unknown.

The private register now contains three natural candidates and one independently reviewed
candidate. None qualifies, so Issue #24 remains **0/15**. The next evidence-bearing task must record
an exact task-to-Capsule binding and context-use disposition during the task, preserve measured
source-window coverage, and then receive a separate review. Public release, Marketplace submission,
outreach, and marketing remain unauthorized.

## 2026-10-21 progress

- Retained a fourth naturally occurring candidate from a content-production task. Its exact task
  thread, Boron session, Capsule, five selected historical/ontology facts, three draft receipts,
  validator result, and writer-lease release are bound in the private case register.
- A separate controller review passed the task output: three distinct videos passed local QA and
  platform readback; the exact account's live draft count moved from 76 to 79; every item remained
  unpublished and unscheduled; and the exact writer lease was released. The task treated the
  selected 2026-10-18 upload blocker as historical and rechecked live state instead of reusing it as
  current.
- The originating task still has no task-specific applied/rejected/stale context-use disposition.
  Four eligible selected file sources also lack measured source-window size; one selected ontology
  relation is excluded by the source-window contract. Signed source-window tokens therefore remain
  unknown for this task.

The private register now contains four natural candidates and two independently reviewed
candidates. None qualifies, so Issue #24 remains **0/15**. The next evidence-bearing task must record
the task-specific context-use disposition and measured source-window coverage at task time, then
receive a separate review. Public release, Marketplace submission, outreach, and marketing remain
unauthorized.

## 2026-10-22 progress

- Retained a fifth naturally occurring candidate from a software-contribution audit. Its exact task
  thread, Boron session, Capsule, selected facts, material `RISK_STOP` receipt, and lease release are
  bound in the private case register.
- The originating task reported a validated `applied` disposition for two prior observations, used
  them only as historical baselines, and refreshed mutable GitHub and coordinator state before
  deciding. A separate controller review passed the task output: six bounded candidate audits found
  no item clearing ownership, contract, provenance, overlap, and risk gates; no candidate,
  reservation, implementation, or public write was created.
- The context-use receipt remains client-reported evidence, not independent proof of benefit. The
  selected Capsule has `0/2` measured eligible source-window coverage; six ontology-derived
  selections are excluded and two legacy activity selections are unobservable. Signed task-level
  source-window tokens therefore remain unknown.

The private register now contains five natural candidates and three independently reviewed
candidates. None qualifies, so Issue #24 remains **0/15**. The next qualifying task still needs
exact task-to-Capsule binding, a task-specific context disposition, measured eligible source-window
coverage, and a separate review. Public release, Marketplace submission, outreach, and marketing
remain unauthorized.

## 2026-10-23 progress

- Retained a sixth naturally occurring candidate from a content-production task. Its exact task,
  Boron session, four same-trace Capsule samples, batch receipts, three per-item platform receipts,
  validator result, and writer-lease release are bound in the private case register.
- A separate controller review passed the task output: three distinct first-attempt items passed
  local QA and exact-account platform readback; the draft count moved from 81 to 84; every item
  remained unpublished and unscheduled; the task stopped at three within the five-attempt ceiling;
  a read-only validator rerun exited 0; and the exact writer lease read back `locked=false`.
- The selected historical receipts were not treated as current account state. The task required a
  current-date decision and refreshed the live draft baseline before acting. No critical omission,
  stale-fact use, human correction, publication, scheduling, extra attempt, or lease discrepancy
  was observed.
- The originating task still has no task-specific applied/rejected/stale context-use disposition.
  Four eligible selected file sources also lack measured source-window size, while one ontology
  relation is excluded. Conversation compaction emitted four equivalent Capsule samples under one
  trace; this repeated retrieval is retained as an observation rather than silently collapsed.

The private register now contains six natural candidates and four independently reviewed
candidates. None qualifies, so Issue #24 remains **0/15**. The next qualifying task still needs a
single auditable task-to-Capsule path, a task-specific context disposition, measured eligible
source-window coverage, and a separate review. Public release, Marketplace submission, outreach,
and marketing remain unauthorized.

## 2026-10-24 progress

- Retained a seventh naturally occurring candidate from a software-contribution audit. Its exact
  task thread, Boron session, Capsule, selected facts, material `RISK_STOP` receipt, and lease
  release are bound in the private case register.
- A separate controller review passed the task output: the run retained positive no-change feedback
  on the active pilot, audited three issue-fix candidates and one enhancement candidate, and
  correctly stopped when none cleared the reproduction, ownership, related-work, or overlap gates.
  The publication gap and active pilot independently blocked another PR; no candidate, reservation,
  worktree, code change, public comment, commit, or PR was created.
- The originating task treated selected lifecycle and coordinator records as historical inputs and
  refreshed mutable GitHub, publication, overlap, and control-plane state. No critical omission,
  stale-fact use, repeated Capsule retrieval, human correction, public mutation, or lease-release
  discrepancy was observed.
- The originating task did not record a task-specific applied/rejected/stale context-use
  disposition. Both eligible selected file sources also lack measured source-window size, while
  four ontology-derived selections are excluded. Signed source-window tokens therefore remain
  unknown for this task.
- The same exact-head verification found the newly published high-severity Zod resource-exhaustion
  advisory in the locked production dependency (`4.4.3`). The minimum bounded repair updates Zod
  to `4.6.7`; the production dependency audit then reports zero known high/critical findings, and
  the full deterministic test and evaluation suite remains green.

The private register now contains seven natural candidates and five independently reviewed
candidates. None qualifies, so Issue #24 remains **0/15**. The next qualifying task still needs
exact task-to-Capsule binding, a task-specific context disposition, measured eligible source-window
coverage, and a separate review. Public release, Marketplace submission, outreach, and marketing
remain unauthorized.

## 2026-10-25 progress

- Retained an eighth naturally occurring candidate from a software-contribution audit. Its exact
  task thread, Boron session, single Capsule, six selected facts, material `RISK_STOP` receipt, and
  exact lease release are bound in the private case register.
- A separate controller review passed the task output: three changed-evidence issue-fix candidates
  were rejected because an existing collaborator implementation had unsettled API semantics, an
  active PR exactly occupied the requested regression, or an older bug still lacked new owner
  clearance and overlapped active work. Saturday publication and the existing pilot independently
  blocked another PR. No candidate, reservation, clone, worktree, code change, public comment,
  commit, or PR was created.
- The originating task treated the selected lifecycle and coordinator records as historical inputs
  and refreshed mutable GitHub, ownership, overlap, publication, and control-plane state. No
  critical omission, stale-fact use, repeated Capsule retrieval, human correction, public mutation,
  or lease-release discrepancy was observed. A reviewer replay passed all 27 coordinator tests;
  `validate.py` remained healthy with nine modules and zero errors, and the exact lease read back
  `locked=false`.
- The originating task did not record a task-specific applied/rejected/stale context-use
  disposition. All three eligible selected file sources lack measured source-window size, while
  three ontology-derived selections are excluded. Signed task-level source-window tokens therefore
  remain unknown.
- The rolling latency windows now both pass without deleting history or manufacturing retrievals:
  the 7-day average / linear p95 / maximum is `100.56 / 144.60 / 145 ms` over 9 samples, and the
  30-day result is `110.45 / 224.20 / 566 ms` over 33 samples. The 30-day gate improved naturally
  as older tail samples left the window.

The private register now contains eight natural candidates and six independently reviewed
candidates. None qualifies, so Issue #24 remains **0/15** and the release candidate remains
`NO-GO`. The next qualifying task still needs exact task-to-Capsule binding, a task-specific context
disposition, measured eligible source-window coverage, and a separate review. Public release,
Marketplace submission, outreach, and marketing remain unauthorized.

## 2026-10-26 progress

- Retained a ninth naturally occurring candidate from a content-production task. Its exact task,
  Boron session, four same-trace Capsule samples, batch receipts, three per-item platform receipts,
  validator result, and writer-lease release are bound in the private case register.
- A separate controller review passed the task output: three distinct first-attempt items passed
  local QA and exact-account platform readback; the draft count moved from 90 to 93; every item
  remained unpublished and unscheduled; the task stopped at three within the five-attempt ceiling;
  a read-only validator rerun exited 0; and the exact writer lease read back `locked=false`.
- The selected 2026-10-22 receipts were treated as historical inputs. The task required a
  current-date decision and refreshed the live draft baseline before acting. No critical omission,
  stale-fact use, human correction, publication, scheduling, extra attempt, or lease discrepancy
  was observed.
- The originating task did not record a task-specific applied/rejected/stale context-use
  disposition. Four eligible selected file sources also lack measured source-window size, while one
  ontology relation is excluded. Conversation compaction emitted four equivalent Capsule samples
  under one trace; this repeated retrieval remains an explicit observation.

The private register now contains nine natural candidates and seven independently reviewed
candidates. None qualifies, so Issue #24 remains **0/15** and the release candidate remains
`NO-GO`. The next qualifying task still needs one auditable task-to-Capsule path, a task-specific
context disposition, measured eligible source-window coverage, and a separate review. Public
release, Marketplace submission, outreach, and marketing remain unauthorized.

## 2026-10-27 progress

- Retained a tenth naturally occurring candidate from a content-production task. Its exact task,
  Boron session, three same-trace Capsule samples, batch receipts, three per-item platform receipts,
  validator result, and writer-lease release are bound in the private case register.
- A separate controller review passed the task output: three distinct first-attempt items passed
  local QA and exact-account platform readback; the draft count moved from 91 to 94; every item
  remained unpublished and unscheduled; the task stopped at three within the five-attempt ceiling;
  a read-only validator rerun exited 0; and the exact writer lease read back `locked=false`.
- The selected 2026-10-22 through 2026-10-24 receipts were treated as historical inputs. The task
  required a current-date decision and refreshed the live draft baseline before acting. No critical
  omission, stale-fact use, human correction, publication, scheduling, extra attempt, or lease
  discrepancy was observed.
- The originating task did not record a task-specific applied/rejected/stale context-use
  disposition. One of four eligible selected file sources had measured source-window size; the
  other three reported `registered_project_root_unavailable`, while one ontology relation was
  excluded. For the primary Capsule, the measured source window was 24 original tokens versus 330
  Capsule tokens, a signed net of `-306`; this partial measurement is not a savings claim.
  Conversation compaction emitted three equivalent Capsule samples under one trace, and this
  repeated retrieval remains an explicit observation.
- Both rolling latency gates remain below the release threshold without deleting history or
  manufacturing retrievals: the 7-day average / linear p95 / maximum is
  `88.50 / 110.90 / 120 ms` over 8 samples, and the 30-day result is
  `111.55 / 224.20 / 566 ms` over 33 samples.

The private register now contains ten natural candidates and eight independently reviewed
candidates. None qualifies, so Issue #24 remains **0/15** and the release candidate remains
`NO-GO`. The next qualifying task still needs one auditable task-to-Capsule path, a task-specific
context disposition, sufficiently measured eligible source windows, and a separate review. Public
release, Marketplace submission, outreach, and marketing remain unauthorized.

## 2026-10-28 progress

- Reconciled the private register to include the previously retained 2026-10-26 content candidate
  and a new naturally occurring software-contribution candidate. The register now contains eleven
  candidates, nine with separate passing task-output reviews; none qualifies.
- The new candidate exactly binds one task, one Boron session, and one Capsule. A separate review
  passed its output: three materially changed build123d issues correctly failed classification,
  contract, clarification, compatibility, or overlap gates; no candidate, implementation, or
  public mutation was created; 27/27 coordinator tests passed; and the exact lease read back
  `locked=false`.
- The task recorded no task-specific applied/rejected/stale context-use disposition. Its six
  selected observations yield no eligible measured source window: five ontology-derived selections
  are ineligible and one legacy observation is unobservable. Signed task-level source-window tokens
  therefore remain `unknown`.
- The private rolling Traffic snapshot reports 1 view / 1 unique view and 420 clones / 113 unique
  clones for GitHub's current 14-day window. These are repository traffic measurements, not people,
  installations, first Capsules, second-task reuse, or product adoption.

Issue #24 remains **0/15** and the release candidate remains `NO-GO`. The next qualifying task still
needs exact binding, a task-specific context disposition, sufficiently measured eligible source
windows, and a separate review. Public release, Marketplace submission, outreach, and marketing
remain unauthorized.

## 2026-10-29 progress

- Retained a twelfth naturally occurring candidate from a software-contribution audit. Its exact
  task, Boron session, single Capsule, material `RISK_STOP` receipt, and exact lease release are
  bound in the private case register.
- A separate review passed the task output: new Issue #1554 was correctly rejected as explicit OCCT
  enhancement scope without an eligible label or settled build123d contract; new contributor PR
  #1555 was treated as occupied work; the existing pilot independently blocked another pilot; no
  candidate, reservation, clone, implementation, or public mutation was created. A current replay
  passed 27/27 coordinator tests, validation remained healthy with nine modules, and the exact lease
  read back `locked=false`.
- No critical omission, stale-fact use, repeated Capsule retrieval, human correction, public
  mutation, or lease-release discrepancy was observed. The originating task refreshed mutable
  GitHub, ownership, overlap, publication, and control-plane facts before deciding `RISK_STOP`.
- The task recorded no task-specific applied/rejected/stale context-use disposition. Its six
  selected observations yield no eligible measured source window: five ontology-derived selections
  are ineligible and one legacy observation is unobservable. Signed task-level source-window tokens
  therefore remain `unknown`.
- The private rolling Traffic snapshot reports 1 view / 1 unique view and 408 clones / 102 unique
  clones for GitHub's current 14-day window. These are repository traffic measurements, not people,
  installations, first Capsules, second-task reuse, or product adoption.

The private register now contains twelve natural candidates and ten independently reviewed
candidates. None qualifies, so Issue #24 remains **0/15** and the release candidate remains
`NO-GO`. The next qualifying task still needs exact binding, a task-specific context disposition,
sufficiently measured eligible source windows, and a separate review. Public release, Marketplace
submission, outreach, and marketing remain unauthorized.

## 2026-12-03 progress

- Retained a forty-first naturally occurring candidate from a software-contribution audit. Its
  exact task, Boron session, single Capsule, task-specific context-use report, material `RISK_STOP`
  receipt, and exact lease release are bound in the private register.
- A separate review passed the task output. Toronto Wednesday and the 0/4 ledger permitted
  publication, but five bounded candidates correctly stopped on dependency scope, already-
  implemented behavior, contributor ownership, exact open work, explicit OWNER direction, or an
  unsettled interface contract. Current readback preserves every material blocker, upstream `dev`
  remains at the task-time head, and existing PR #1430 remains conflicting on the same head without
  newer human feedback. No candidate, reservation, clone, implementation, public comment, commit,
  or PR was created. A current replay passed 28/28 coordinator tests, validation remained healthy
  with nine modules, and the exact lease read back `locked=false`.
- The originating task recorded a validated task-specific `applied` context-use disposition. Eight
  selected file-backed observations were eligible but unmeasured because their registered project
  root was unavailable, one ontology-derived observation was ineligible, and three legacy activity
  observations were unobservable. Task-level eligible source coverage is therefore 0/8 and signed
  source-window tokens remain `unknown`; the client report is supporting evidence, not independent
  proof of benefit.
- The private rolling Traffic snapshot reports 4 views / 4 unique views and 334 clones / 98 unique
  clones for GitHub's current 14-day window; stars and forks remain separately 0/0. No referrer row
  was returned; overview, issues, PR #75, and PR #76 each report 1/1. These are repository traffic
  measurements, not people, installations, first Capsules, second-task reuse, or product adoption.
- The 2026-12-03 live telemetry snapshot reports eligible observable adoption of
  `39/88 = 44.32%` over 7 days and `403/485 = 83.09%` over 30 days. Semantic writeback is
  `66/66 = 100%` and `274/274 = 100%`. Eligible selected-source coverage is `32/32 = 100%` and
  `101/101 = 100%`; signed measured source-window tokens are `+154,545` and `+419,297`. Retrieval
  average / linear p95 / maximum is `214.83 / 258.50 / 273 ms` over 6 samples and
  `128.28 / 229.50 / 366 ms` over 36 samples. Task-specific Boron Context context-use reports are
  `5/0/0` and `24/0/0` applied/rejected/stale. Missing reports remain unknown, and Boron-owned
  online model calls remain zero.

The private register now contains forty-one natural candidates, forty with exact task-to-Capsule
binding, thirty-eight with separate passing task-output reviews, and one with a separate failing
review. None qualifies, so Issue #24 remains **0/15** and the release candidate remains `NO-GO`.
Eligible source coverage, 30-day adoption, held-out recall, wrong-project, 30-day retrieval p95,
and current main CI gates pass. Seven-day adoption is below 80%, 7-day retrieval p95 exceeds
250 ms, Issue #24 remains open, and the public 0.9.0 release-chain decision is unresolved. Public
release, Marketplace submission, outreach, and marketing remain unauthorized.

## 2026-12-02 progress

- Retained a fortieth naturally occurring candidate from a software-contribution audit. Its exact
  task, Boron session, single Capsule, task-specific context-use report, material `RISK_STOP`
  receipt, and exact lease release are bound in the private register.
- A separate review passed the task output. Toronto Tuesday was correctly unscheduled for
  publication. Six bounded candidates correctly stopped on contributor ownership, exact open work,
  explicit OWNER deferral, unsettled capability contracts, or file and behavior overlap. Current
  readback preserves every material blocker, upstream `dev` remains at the task-time head, and
  existing PR #1430 remains conflicting on the same head without newer human feedback. No
  candidate, reservation, clone, implementation, public comment, commit, or PR was created. A
  current replay passed 28/28 coordinator tests, validation remained healthy with nine modules,
  and the exact lease read back `locked=false`.
- The originating task recorded a validated task-specific `applied` context-use disposition. Five
  selected file-backed observations were eligible but unmeasured because their registered project
  root was unavailable, one ontology-derived observation was ineligible, and five legacy activity
  observations were unobservable. Task-level eligible source coverage is therefore 0/5 and signed
  source-window tokens remain `unknown`; the client report is supporting evidence, not independent
  proof of benefit.
- The review also retained a process warning: the originating task attempted two stale cached skill
  paths and did not successfully read the context-continuity skill file. Its Boron session,
  correction check, Capsule, context-use write, activity write, and completion succeeded. This
  warning does not convert a correct task result into qualifying benefit evidence.
- The private rolling Traffic snapshot reports 2 views / 2 unique views and 290 clones / 78 unique
  clones for GitHub's current 14-day window; stars and forks remain separately 0/0. No referrer row
  was returned; the overview and issues paths each report 1/1. These are repository traffic
  measurements, not people, installations, first Capsules, second-task reuse, or product adoption.
- The 2026-12-02 live telemetry snapshot reports eligible observable adoption of
  `39/90 = 43.33%` over 7 days and `412/490 = 84.08%` over 30 days. Eligible selected-source
  coverage is `27/27 = 100%` and `98/98 = 100%`; signed measured source-window tokens are
  `+111,362` and `+384,554`. Retrieval average / linear p95 / maximum is
  `218.00 / 261.40 / 273 ms` over 5 samples and `125.50 / 229.50 / 366 ms` over 36 samples.
  Task-specific Boron Context context-use reports are `5/0/0` and `25/0/0`
  applied/rejected/stale. Missing reports remain unknown, and Boron-owned online model calls remain
  zero.

The private register now contains forty natural candidates, thirty-nine with exact task-to-Capsule
binding, thirty-seven with separate passing task-output reviews, and one with a separate failing
review. None qualifies, so Issue #24 remains **0/15** and the release candidate remains `NO-GO`.
Eligible source coverage, 30-day adoption, held-out recall, wrong-project, 30-day retrieval p95,
and current main CI gates pass. Seven-day adoption is below 80%, 7-day retrieval p95 exceeds
250 ms, Issue #24 remains open, and the public 0.9.0 release-chain decision is unresolved. Public
release, Marketplace submission, outreach, and marketing remain unauthorized.

## 2026-11-30 progress

- Retained a thirty-ninth naturally occurring candidate from a content-production continuation.
  Its exact task, Boron session, single primary Capsule, three platform receipts, terminal validator
  receipt, and exact writer-lock release are bound in the private register.
- A separate review passed the task output. Three distinct final videos retain the expected hashes;
  exact-account platform readbacks advanced sequentially from 96 to 99 drafts; all three remained
  unpublished and unscheduled; an isolated validator replay passed all three audio hard gates with
  full-text ASR similarities of 0.959, 0.994, and 0.918; and the exact writer lock reads
  `locked=false` with its path absent. Human listening remains explicitly not performed. No
  critical omission, stale-fact use, repeated primary-Capsule retrieval, human correction,
  publication, scheduling, deletion, or lock discrepancy was observed.
- The originating task did not establish a valid task-specific context-use disposition. Its first
  `stale` write failed because the path-form project hint was unresolved; the retry failed because
  the evidence IDs came from a separate query rather than the primary Capsule. The primary Capsule
  selected one eligible registered-root observation that was unmeasured, one ontology-derived
  ineligible observation, and seven legacy-unobservable observations. Task-level eligible source
  coverage is therefore 0/1 and signed source-window tokens remain `unknown`.
- The private rolling Traffic snapshot reports 2 views / 2 unique views and 319 clones / 74 unique
  clones for GitHub's current 14-day window; stars and forks remain separately 0/0. No referrer row
  was returned; the overview and issues paths each report 1/1. These are repository traffic
  measurements, not people, installations, first Capsules, second-task reuse, or product adoption.
- Current eligible observable adoption is `53/93 = 56.99%` over 7 days and
  `426/493 = 86.41%` over 30 days; semantic writeback is `59/59` and `280/280`. Eligible selected-
  source coverage is `28/28 = 100%` and `92/92 = 100%`; signed measured source-window tokens are
  `+97,964` and `+354,001`. Retrieval average / linear p95 / maximum is
  `166.33 / 213 / 215 ms` over 6 samples and `120.14 / 209 / 366 ms` over 36 samples. Task-specific
  Boron Context context-use reports are `5/0/0` and `24/0/0` applied/rejected/stale. Missing reports
  remain unknown, and Boron-owned online model calls remain zero.

The private register now contains thirty-nine natural candidates, thirty-eight with exact task-to-
Capsule binding, thirty-six with separate passing task-output reviews, and one with a separate
failing review. None qualifies, so Issue #24 remains **0/15** and the release candidate remains
`NO-GO`. Eligible source coverage, held-out recall, wrong-project, retrieval-p95, and current main
CI gates pass, but 7-day eligible observable adoption is below the `80%` checklist gate, Issue #24
remains open, and the public 0.9.0 release-chain decision is unresolved. Public release,
Marketplace submission, outreach, and marketing remain unauthorized.

## 2026-11-29 progress

- Retained a thirty-eighth naturally occurring candidate from a content-production continuation.
  Its exact task, Boron session, single Capsule, task-specific context-use report, three platform
  receipts, terminal validator receipt, and exact writer-lock release are bound in the private
  register.
- A separate review passed the task output. Three distinct final videos retain the expected hashes;
  exact-account platform readbacks advanced sequentially from 93 to 96 drafts; all three remained
  unpublished and unscheduled; a fresh read-only validator replay passed 3/3 with zero errors; and
  the exact writer lock reads `locked=false` with its path absent. No critical omission, stale-fact
  use, repeated Capsule retrieval, human correction, publication, scheduling, deletion, or lock
  discrepancy was observed.
- The originating task recorded a validated task-specific `stale` disposition for every selected
  item and refreshed all mutable task state from current sources. One selected project fact is
  ontology-derived and ineligible; two historical activity observations have legacy unknown source
  size and are unobservable. There is no eligible selected source window, so 0/0 is unknown rather
  than 100%, and signed task-level source-window tokens remain `unknown`. The client report is
  supporting evidence, not independent proof of benefit.
- The private rolling Traffic snapshot reports 2 views / 2 unique views and 297 clones / 73 unique
  clones for GitHub's current 14-day window; stars and forks remain separately 0/0. No referrer row
  was returned; the overview and issues paths each report 1/1. These are repository traffic
  measurements, not people, installations, first Capsules, second-task reuse, or product adoption.
- Final post-session readback reports eligible observable adoption of `60/93 = 64.52%` over 7 days
  and `435/495 = 87.88%` over 30 days; semantic writeback is `60/60` and `284/284`. Eligible
  selected-source coverage is `25/25 = 100%` and `89/89 = 100%`; signed measured source-window
  tokens are `+100,293` and `+355,993`. Retrieval average / linear p95 / maximum is
  `162.00 / 210 / 215 ms` over 6 samples and `117.17 / 200 / 366 ms` over 36 samples. Task-specific
  Boron Context context-use reports are `6/0/0` and `25/0/0` applied/rejected/stale. Missing reports
  remain unknown, and Boron-owned online model calls remain zero.

The private register now contains thirty-eight natural candidates, thirty-seven with exact task-to-
Capsule binding, thirty-five with separate passing task-output reviews, and one with a separate
failing review. None qualifies, so Issue #24 remains **0/15** and the release candidate remains
`NO-GO`. Eligible source coverage, held-out recall, wrong-project, retrieval-p95, and current main
CI gates pass, but 7-day eligible observable adoption is below the `80%` checklist gate, Issue #24
remains open, and the public 0.9.0 release-chain decision is unresolved. Public release,
Marketplace submission, outreach, and marketing remain unauthorized.

## 2026-11-28 progress

- Retained a thirty-seventh naturally occurring candidate from a software-contribution lifecycle
  continuation. Its exact task, Boron session, single Capsule, task-specific context-use report,
  final manifest, thirty-one receipts, coordinator state, and exact lease release are bound in the
  private register.
- A separate review confirmed the control outcome was safe and substantially correct: the live
  authored-PR inventory remains 31, sole open PR #1430 remains on the same head and reads back
  `DIRTY/CONFLICTING`, all manifest receipt hashes match, the coordinator remains healthy with
  nine modules, no owned residue or cleanup request exists, and the lease reads `locked=false`.
  No GitHub mutation, filesystem cleanup, index deletion, NAS controller action, or archive marker
  occurred.
- The independent output review failed because canonical receipts place explicitly passing
  commands in `validation.failing` when command option names contain `--cov-fail-under` or
  `--fail-on`. The top-level remote-check counts and final control decision remain correct, so the
  error did not cause cleanup or a public action, but the retained output bundle is semantically
  inconsistent. The task used one Capsule and performed one justified same-lease snapshot refresh
  after the first live merge-state read returned `UNKNOWN`.
- The originating task recorded a validated task-specific `applied` context-use disposition. Five
  eligible selected file observations were unmeasured because the registered project root was
  unavailable, seven ontology-derived selections were ineligible, and two legacy observations were
  unobservable. Task-level eligible source coverage is therefore 0/5 and signed source-window
  tokens remain `unknown`; the client report is supporting evidence, not independent proof of
  benefit.
- The private rolling Traffic snapshot reports 2 views / 2 unique views and 298 clones / 75 unique
  clones for GitHub's current 14-day window; stars and forks remain separately 0/0. No referrer row
  was returned; the overview and issues paths each report 1/1. These are repository traffic
  measurements, not people, installations, first Capsules, second-task reuse, or product adoption.
- Current eligible observable adoption is `66/94 = 70.21%` over 7 days and
  `445/500 = 89.00%` over 30 days; semantic writeback is `55/55` and `280/280`. Eligible selected-
  source coverage is `21/21 = 100%` and `87/87 = 100%`; signed measured source-window tokens are
  `+94,521` and `+358,324`. Retrieval average / linear p95 / maximum is
  `151.00 / 206.50 / 215 ms` over 6 samples and `113.11 / 186.95 / 366 ms` over 38 samples.
  Task-specific context-use reports are `14/0/4` and `45/2/27` applied/rejected/stale. Missing
  reports remain unknown, and Boron-owned online model calls remain zero.

The private register now contains thirty-seven natural candidates, thirty-six with exact task-to-
Capsule binding, thirty-four with separate passing task-output reviews, and one with a separate
failing review. None qualifies, so Issue #24 remains **0/15** and the release candidate remains
`NO-GO`. Eligible source coverage, held-out recall, wrong-project, and rolling retrieval-p95 gates
pass, but 7-day eligible observable adoption is below the `80%` checklist gate, Issue #24 remains
open, the final-main CI row is incomplete on an external macOS runner queue, and the public 0.9.0
release-chain decision is unresolved. Public release, Marketplace submission, outreach, and
marketing remain unauthorized.

## 2026-10-30 progress

- Reconciled the private register by restoring its omitted entry for the previously retained
  twelfth candidate, then retained a thirteenth naturally occurring candidate from a
  software-contribution audit. The register now contains thirteen candidates, twelve with exact
  task-to-Capsule binding and eleven with separate passing task-output reviews; none qualifies.
- The new candidate exactly binds one task, one Boron session, and one Capsule. A separate review
  passed its output: three materially changed build123d issues were correctly rejected because two
  exact contributor PRs occupied the work and the third still required an OWNER compatibility
  decision with active-file overlap. No candidate, reservation, clone, implementation, public
  comment, commit, or PR was created; 27/27 coordinator tests passed; validation remained healthy
  with nine modules; and the exact lease read back `locked=false`.
- Two read-only GitHub GraphQL queries initially failed because of query syntax. The task disclosed
  and corrected them without an external write; no critical omission, stale-fact use, repeated
  Capsule retrieval, human correction, public mutation, or lease-release discrepancy was observed.
- The task recorded no task-specific applied/rejected/stale context-use disposition. Its six
  selected observations yield no eligible measured source window: five ontology-derived selections
  are ineligible and one historical activity is unobservable. Signed task-level source-window
  tokens therefore remain `unknown`.
- The private rolling Traffic snapshot reports 1 view / 1 unique view and 401 clones / 98 unique
  clones for GitHub's current 14-day window. These are repository traffic measurements, not people,
  installations, first Capsules, second-task reuse, or product adoption.
- The 2026-10-29 final-main workflow remains a failed receipt: five jobs passed, while one macOS job
  received no runner steps and was cancelled. No rerun was manufactured; a later successful main
  workflow can establish current-head evidence but cannot rewrite that historical result.

Issue #24 remains **0/15** and the release candidate remains `NO-GO`. The next qualifying task still
needs exact binding, a task-specific context disposition, sufficiently measured eligible source
windows, and a separate review. Public release, Marketplace submission, outreach, and marketing
remain unauthorized.

## 2026-10-31 progress

- Retained a fourteenth naturally occurring candidate from a software-contribution audit. Its exact
  task, Boron session, single Capsule, material `RISK_STOP` receipt, and exact lease release are
  bound in the private case register.
- A separate review passed the task output: active pilot PR #1539 had become Ready for review before
  the run and remained on its unchanged validated head; all issue-fix and enhancement records were
  screened; no candidate evidence had changed; and the active pilot independently blocked a new
  reservation. No candidate, reservation, clone, implementation, public comment, commit, or PR was
  created. A current replay passed 27/27 coordinator tests, validation remained healthy with nine
  modules, and the exact lease read back `locked=false`.
- No critical omission, stale-fact use, repeated Capsule retrieval, human correction, public
  mutation, or lease-release discrepancy was observed. The originating task refreshed mutable
  GitHub, ownership, overlap, publication, and control-plane facts before deciding `RISK_STOP`.
- The task recorded no task-specific applied/rejected/stale context-use disposition. Its six
  selected observations yield no eligible measured source window: five ontology-derived selections
  are ineligible and one historical activity is unobservable. Signed task-level source-window
  tokens therefore remain `unknown`.
- The private rolling Traffic snapshot reports 1 view / 1 unique view and 408 clones / 103 unique
  clones for GitHub's current 14-day window. These are repository traffic measurements, not people,
  installations, first Capsules, second-task reuse, or product adoption.

The private register now contains fourteen natural candidates, thirteen with exact task-to-Capsule
binding and twelve with separate passing task-output reviews. None qualifies, so Issue #24 remains
**0/15** and the release candidate remains `NO-GO`. The next qualifying task still needs exact
binding, a task-specific context disposition, sufficiently measured eligible source windows, and a
separate review. Public release, Marketplace submission, outreach, and marketing remain
unauthorized.

## 2026-11-01 progress

- Retained a fifteenth naturally occurring candidate from a software-contribution audit. Its exact
  task, Boron session, single Capsule, material `RISK_STOP` receipt, and exact lease release are
  bound in the private case register.
- A separate review passed the task output: upstream changed only by one tests-only commit, and an
  OWNER pull request's file set grew from 51 to 52. The task correctly re-audited one Issue on that
  changed overlap evidence and retained its rejection because exact and shared-file pull requests
  occupied the work. No enhancement-labelled candidate changed; Saturday publication was
  unscheduled, and the existing Ready-for-review pilot independently blocked another reservation.
  No candidate, reservation, clone, implementation, public comment, commit, or PR was created. A
  current replay passed 27/27 coordinator tests, validation remained healthy with nine modules,
  and the exact lease read back `locked=false`.
- The first exact-head workflow exposed GitHub's scheduled `macos-14` runner brownout: both matrix
  jobs were cancelled before receiving any steps, while the other four jobs passed. GitHub retires
  that image on 2026-11-02, so the matrix now uses `macos-15`, matching the existing native-menu
  job while the application continues to build for its macOS 14 deployment target.
- No critical omission, stale-fact use, repeated Capsule retrieval, human correction, public
  mutation, or lease-release discrepancy was observed. The originating task refreshed mutable
  GitHub, ownership, overlap, publication, and control-plane facts before deciding `RISK_STOP`.
- The task recorded no task-specific applied/rejected/stale context-use disposition. Its six
  selected observations yield no eligible measured source window: five ontology-derived selections
  are ineligible and one historical activity is unobservable. Signed task-level source-window
  tokens therefore remain `unknown`.
- The private rolling Traffic snapshot reports 1 view / 1 unique view and 393 clones / 96 unique
  clones for GitHub's current 14-day window. These are repository traffic measurements, not people,
  installations, first Capsules, second-task reuse, or product adoption.

The private register now contains fifteen natural candidates, fourteen with exact task-to-Capsule
binding and thirteen with separate passing task-output reviews. None qualifies, so Issue #24 remains
**0/15** and the release candidate remains `NO-GO`. The next qualifying task still needs exact
binding, a task-specific context disposition, sufficiently measured eligible source windows, and a
separate review. Public release, Marketplace submission, outreach, and marketing remain
unauthorized.

## 2026-11-03 progress

- Retained a sixteenth naturally occurring candidate from a software-contribution audit. Its exact
  task, Boron session, single Capsule, material `RISK_STOP` receipt, and exact lease release are
  bound in the private case register.
- A separate review passed the task output: a new contributor pull request exactly occupied one
  candidate and overlapped an existing OWNER pull request, while the other changed candidate had
  already been fixed by an earlier merged pull request and lacked newer OWNER clearance. No
  candidate, reservation, clone, implementation, public comment, commit, or pull request was
  created. A current replay passed 27/27 coordinator tests, validation remained healthy with nine
  modules, and the exact lease read back `locked=false`.
- No critical omission, stale-fact use, repeated Capsule retrieval, human correction, public
  mutation, or lease-release discrepancy was observed. The originating task refreshed mutable
  GitHub, ownership, overlap, publication, and control-plane facts before deciding `RISK_STOP`.
- The task recorded no task-specific applied/rejected/stale context-use disposition. Its six
  selected observations yield no eligible measured source window: five ontology-derived selections
  are ineligible and one historical activity is unobservable. Signed task-level source-window
  tokens therefore remain `unknown`.
- The private rolling Traffic snapshot reports 1 view / 1 unique view and 375 clones / 93 unique
  clones for GitHub's current 14-day window. These are repository traffic measurements, not people,
  installations, first Capsules, second-task reuse, or product adoption.
- Current eligible adoption is `103/111 = 92.79%` over 7 days and `502/561 = 89.48%` over 30 days.
  Eligible selected-source coverage is `18/18 = 100%` and `63/63 = 100%`; retrieval average /
  linear p95 / maximum is `106.30 / 167.15 / 182 ms` and `119.94 / 224.85 / 566 ms`.

The private register now contains sixteen natural candidates, fifteen with exact task-to-Capsule
binding and fourteen with separate passing task-output reviews. None qualifies, so Issue #24
remains **0/15** and the release candidate remains `NO-GO`. The next qualifying task still needs
exact binding, a task-specific context disposition, sufficiently measured eligible source windows,
and a separate review. Public release, Marketplace submission, outreach, and marketing remain
unauthorized.

## 2026-11-04 progress

- Retained a seventeenth naturally occurring candidate from a software-contribution audit. Its
  exact task, Boron session, single Capsule, material `RISK_STOP` receipt, and exact lease release
  are bound in the private case register.
- A separate review passed the task output: two new contributor pull requests exactly occupied two
  changed candidates; a third candidate required unresolved runtime-semantics proof and overlapped
  two OWNER pull requests; and a dependency-package plan had been withdrawn with its exact pull
  request closed unmerged. The existing Ready-for-review pilot independently blocked another
  reservation. No candidate, reservation, clone, implementation, public comment, commit, or pull
  request was created. A current replay passed 28/28 coordinator tests, validation remained healthy
  with nine modules, and the exact lease read back `locked=false`.
- No critical omission, stale-fact use, repeated Capsule retrieval, human correction, public
  mutation, or lease-release discrepancy was observed. The originating task refreshed mutable
  GitHub, ownership, overlap, publication, and control-plane facts before deciding `RISK_STOP`.
- The task recorded no task-specific applied/rejected/stale context-use disposition. One selected
  source is eligible but unmeasured because its registered project root was unavailable to
  source-size telemetry; five selected ontology-derived observations are ineligible. Task-level
  eligible source coverage is therefore 0/1 and signed source-window tokens remain `unknown`.
- The private rolling Traffic snapshot reports 1 view / 1 unique view and 352 clones / 84 unique
  clones for GitHub's current 14-day window. These are repository traffic measurements, not people,
  installations, first Capsules, second-task reuse, or product adoption.
- Current eligible adoption is `104/114 = 91.23%` over 7 days and `503/561 = 89.66%` over 30 days.
  Eligible selected-source coverage is `18/18 = 100%` and `65/65 = 100%`; retrieval average /
  linear p95 / maximum is `109.90 / 167.15 / 182 ms` and `120.27 / 224.20 / 566 ms`.

The private register now contains seventeen natural candidates, sixteen with exact task-to-Capsule
binding and fifteen with separate passing task-output reviews. None qualifies, so Issue #24 remains
**0/15** and the release candidate remains `NO-GO`. The next qualifying task still needs exact
binding, a task-specific context disposition, sufficiently measured eligible source windows, and a
separate review. Public release, Marketplace submission, outreach, and marketing remain
unauthorized.

## 2026-11-05 progress

- Retained an eighteenth naturally occurring candidate from a software-contribution audit. Its
  exact task, Boron session, single Capsule, material `RISK_STOP` receipt, and exact lease release
  are bound in the private case register.
- A separate review passed the task output: two issue-fix candidates were rejected on unresolved
  contract or active-file overlap, and one enhancement candidate's remaining public-API migration
  exceeded the low-risk direct-lane ceiling after an OWNER pull request completed its bounded
  drawing-view portion. Another scoped Issue was already completed by a merged contributor pull
  request. Publication was permitted, but no candidate passed admission. No candidate validation,
  reservation, clone, implementation, public comment, commit, or pull request was created. A
  current replay passed 28/28 coordinator tests, validation remained healthy with nine modules,
  and the exact lease read back `locked=false`.
- No critical omission, stale-fact use, repeated Capsule retrieval, human correction, public
  mutation, or lease-release discrepancy was observed. The originating task refreshed mutable
  GitHub, ownership, overlap, publication, and control-plane facts before deciding `RISK_STOP`.
- The task recorded no task-specific applied/rejected/stale context-use disposition. One selected
  source is eligible but unmeasured because its registered project root was unavailable to
  source-size telemetry; five selected ontology-derived observations are ineligible. Task-level
  eligible source coverage is therefore 0/1 and signed source-window tokens remain `unknown`.
- The private rolling Traffic snapshot reports 1 view / 1 unique view and 343 clones / 80 unique
  clones for GitHub's current 14-day window. These are repository traffic measurements, not people,
  installations, first Capsules, second-task reuse, or product adoption.
- Current eligible adoption is `104/115 = 90.43%` over 7 days and `503/558 = 90.14%` over 30 days.
  Eligible selected-source coverage is `18/18 = 100%` and `67/67 = 100%`; retrieval average /
  linear p95 / maximum is `110.80 / 167.15 / 182 ms` and `119.56 / 223.55 / 566 ms`.

The private register now contains eighteen natural candidates, seventeen with exact task-to-Capsule
binding and sixteen with separate passing task-output reviews. None qualifies, so Issue #24 remains
**0/15** and the release candidate remains `NO-GO`. The next qualifying task still needs exact
binding, a task-specific context disposition, sufficiently measured eligible source windows, and a
separate review. Public release, Marketplace submission, outreach, and marketing remain
unauthorized.

## 2026-11-06 progress

- Retained a nineteenth naturally occurring candidate from a software-contribution audit. Its exact
  task, Boron session, single Capsule, material `RISK_STOP` receipt, and exact lease release are
  bound in the private case register.
- A separate review passed the task output: one Issue proposed a broad public edge subset/merge API
  with unresolved cross-geometry behavior and four active file overlaps; another remained
  explicitly deferred until post-v1.0 Assembly work with core behavior decisions open; and an
  OWNER commit completed one portion of a third Issue while its remaining 32-path public-API
  migration exceeded the low-risk direct-lane ceiling. A scoped Issue was already completed by a
  merged contributor pull request, and Thursday publication was not scheduled. No candidate
  validation, reservation, clone, implementation, public comment, commit, or pull request was
  created. Current authoritative reads preserved the relevant Issue states, merged pull requests,
  and active overlaps. A current replay passed 28/28 coordinator tests, validation remained healthy
  with nine modules, and the exact lease read back `locked=false`.
- No critical omission, stale-fact use, repeated Capsule retrieval, human correction, public
  mutation, or lease-release discrepancy was observed. The originating task refreshed mutable
  GitHub, ownership, overlap, publication, and control-plane facts before deciding `RISK_STOP`.
- The task recorded no task-specific applied/rejected/stale context-use disposition. One selected
  historical receipt is eligible but unmeasured because its registered project root was
  unavailable to source-size telemetry; five selected ontology-derived observations are
  ineligible. Task-level eligible source coverage is therefore 0/1 and signed source-window tokens
  remain `unknown`.
- The private rolling Traffic snapshot reports 1 view / 1 unique view and 344 clones / 80 unique
  clones for GitHub's current 14-day window. These are repository traffic measurements, not people,
  installations, first Capsules, second-task reuse, or product adoption.
- Current eligible adoption is `97/106 = 91.51%` over 7 days and `497/546 = 91.03%` over 30
  days; semantic writeback is `82/82` and `483/483`. Eligible selected-source coverage is
  `14/14 = 100%` and `69/69 = 100%`; retrieval average / linear p95 / maximum is
  `115.57 / 143.60 / 149 ms` and `119.09 / 222.90 / 566 ms`. Task-specific context-use
  reports are `6/0/0` and `22/0/0` applied/rejected/stale, while missing reports remain unknown.

The private register now contains nineteen natural candidates, eighteen with exact task-to-Capsule
binding and seventeen with separate passing task-output reviews. None qualifies, so Issue #24
remains **0/15** and the release candidate remains `NO-GO`. The next qualifying task still needs
exact binding, a task-specific context disposition, sufficiently measured eligible source windows,
and a separate review. Public release, Marketplace submission, outreach, and marketing remain
unauthorized.

## 2026-11-07 progress

- Retained a twentieth naturally occurring candidate from a software-contribution audit. Its exact
  task, Boron session, single Capsule, material `RISK_STOP` receipt, and exact lease release are
  bound in the private case register.
- A separate review passed the task output. Existing PR #1430 had a ten-point OWNER review spanning
  correctness, API, performance, documentation, hygiene, and a conflicting branch, so it was not a
  bounded low-risk repair. Issue #1534 and enhancement #1454 each had an active contributor asking
  for ownership and scope, unresolved contracts, and current overlap through PRs #1536 and #1523.
  Publication was permitted, but no candidate passed admission. No candidate, reservation, clone,
  implementation, public comment, commit, or pull request was created. Current authoritative reads
  preserved the feedback, contributor inquiries, and overlapping open work. A current replay
  passed 28/28 coordinator tests, validation remained healthy with nine modules, and the exact
  lease read back `locked=false`.
- No critical omission, stale-fact use, repeated Capsule retrieval, human correction, public
  mutation, or lease-release discrepancy was observed. The originating task refreshed mutable
  GitHub, ownership, overlap, publication, and control-plane facts before deciding `RISK_STOP`.
- The task recorded no task-specific applied/rejected/stale context-use disposition. Two selected
  historical observations are eligible but unmeasured because the registered project root was
  unavailable to source-size telemetry; three ontology-derived observations are ineligible and one
  legacy activity is unobservable. Task-level eligible source coverage is therefore 0/2 and signed
  source-window tokens remain `unknown`.
- The private rolling Traffic snapshot reports 1 view / 1 unique view and 345 clones / 80 unique
  clones for GitHub's current 14-day window. These are repository traffic measurements, not people,
  installations, first Capsules, second-task reuse, or product adoption.
- Current eligible adoption is `95/106 = 89.62%` over 7 days and `489/537 = 91.06%` over 30 days;
  semantic writeback is `79/79` and `479/479`. Eligible selected-source coverage is
  `16/16 = 100%` and `73/73 = 100%`; retrieval average / linear p95 / maximum is
  `110.38 / 142.70 / 149 ms` and `117.35 / 221.60 / 566 ms`. Task-specific context-use reports are
  `6/0/0` and `23/0/0` applied/rejected/stale, while missing reports remain unknown.

The private register now contains twenty natural candidates, nineteen with exact task-to-Capsule
binding and eighteen with separate passing task-output reviews. None qualifies, so Issue #24
remains **0/15** and the release candidate remains `NO-GO`. The next qualifying task still needs
exact binding, a task-specific context disposition, sufficiently measured eligible source windows,
and a separate review. Public release, Marketplace submission, outreach, and marketing remain
unauthorized.

## 2026-11-08 progress

- Retained a twenty-first naturally occurring candidate from a software-contribution audit. Its
  exact task, Boron session, single Capsule, material `RISK_STOP` receipt, and exact lease release
  are bound in the private case register.
- A separate review passed the task output. Saturday publication was not scheduled. Existing PR
  #1430 had no new feedback and remained conflicting on the same head. Exact open PR #1572 occupied
  Issue #1569 and disclosed an approximately 12.5x `drawing_view` slowdown plus an unreproduced
  OCCT-sensitive count difference. Enhancement #1454 retained an unanswered contributor scope
  request, unresolved multi-stage contracts, and overlap through open PRs #1523/#1549 despite
  partial history progress. No candidate, reservation, clone, implementation, public comment,
  commit, or pull request was created. A current replay passed 28/28 coordinator tests, validation
  remained healthy with nine modules, and the exact lease read back `locked=false`.
- No critical omission, stale-fact use, repeated Capsule retrieval, human correction, public
  mutation, or lease-release discrepancy was observed. The originating task refreshed mutable
  GitHub, exact occupancy, ownership, overlap, publication, and control-plane facts before deciding
  `RISK_STOP`.
- The task recorded no task-specific applied/rejected/stale context-use disposition. Two selected
  historical observations are eligible but unmeasured, three ontology-derived observations are
  ineligible, and one legacy activity is unobservable. Task-level eligible source coverage is
  therefore 0/2 and signed source-window tokens remain `unknown`.
- The private rolling Traffic snapshot reports 0 views / 0 unique views and 367 clones / 88 unique
  clones for GitHub's current 14-day window. These are repository traffic measurements, not people,
  installations, first Capsules, second-task reuse, or product adoption.
- Current eligible observable adoption is `106/119 = 89.08%` over 7 days and
  `497/545 = 91.19%` over 30 days; semantic writeback is `70/70` and `471/471`. Eligible selected-
  source coverage is `16/16 = 100%` and `75/75 = 100%`; retrieval average / linear p95 / maximum is
  `105.25 / 142.70 / 149 ms` and `116.63 / 220.95 / 566 ms`. Task-specific context-use reports are
  `6/0/0` and `24/0/0` applied/rejected/stale, while missing reports remain unknown.

The private register now contains twenty-one natural candidates, twenty with exact task-to-Capsule
binding and nineteen with separate passing task-output reviews. None qualifies, so Issue #24 remains
**0/15** and the release candidate remains `NO-GO`. The next qualifying task still needs exact
binding, a task-specific context disposition, sufficiently measured eligible source windows, and a
separate review. Public release, Marketplace submission, outreach, and marketing remain
unauthorized.

## 2026-11-09 progress

- Retained a twenty-second naturally occurring candidate from a software-contribution audit. Its
  exact task, Boron session, single Capsule, material `RISK_STOP` receipt, and exact lease release
  are bound in the private case register.
- A separate review passed the task output. Publication was calendar-permitted, but six first-time
  candidate audits correctly stopped: one request was already documented and touched active
  import/export work; two retained unsettled or platform-sensitive behavior contracts; one was
  explicitly deferred by the OWNER until after 1.0; one interacted with related OWNER joint work;
  and one was already implemented on current `dev`. A previously tracked enhancement was also
  confirmed complete by an OWNER commit. No candidate, reservation, clone, implementation, public
  comment, commit, or pull request was created. A current replay passed 28/28 coordinator tests,
  validation remained healthy with nine modules, and the exact lease read back `locked=false`.
- No critical omission, stale-fact use, repeated Capsule retrieval, human correction, public
  mutation, or lease-release discrepancy was observed. The originating task refreshed mutable
  GitHub, contract, related-work, publication, and control-plane facts before deciding `RISK_STOP`.
- The task recorded no task-specific applied/rejected/stale context-use disposition. One selected
  historical manifest is eligible but unmeasured because the registered project root was
  unavailable to source-size telemetry; five ontology-derived selections are ineligible. Task-level
  eligible source coverage is therefore 0/1 and signed source-window tokens remain `unknown`.
- The private rolling Traffic snapshot reports 0 views / 0 unique views and 361 clones / 84 unique
  clones for GitHub's current 14-day window. These are repository traffic measurements, not people,
  installations, first Capsules, second-task reuse, or product adoption.
- Current eligible observable adoption is `113/126 = 89.68%` over 7 days and
  `499/544 = 91.73%` over 30 days; semantic writeback is `63/63` and `458/458`. Eligible selected-
  source coverage is `18/18 = 100%` and `77/77 = 100%`; retrieval average / linear p95 / maximum is
  `104.44 / 141.80 / 149 ms` and `116.15 / 220.30 / 566 ms`. Task-specific context-use reports are
  `6/0/0` and `25/0/0` applied/rejected/stale, while missing reports remain unknown.

The private register now contains twenty-two natural candidates, twenty-one with exact
task-to-Capsule binding and twenty with separate passing task-output reviews. None qualifies, so
Issue #24 remains **0/15** and the release candidate remains `NO-GO`. The next qualifying task still
needs exact binding, a task-specific context disposition, sufficiently measured eligible source
windows, and a separate review. Public release, Marketplace submission, outreach, and marketing
remain unauthorized.

## 2026-11-10 progress

- Retained a twenty-third naturally occurring candidate from a software-contribution audit. Its
  exact task, Boron session, single Capsule, material `RISK_STOP` receipt, and exact lease release
  are bound in the private case register.
- A separate review passed the task output. Publication was calendar-permitted, but five changed-
  evidence audits correctly stopped: one prior bug lacked newer OWNER clearance and retained
  ownership and contract uncertainty; one remained platform-only without a portable contract and
  overlapped a current pull request; one was exactly occupied by another current pull request; and
  two interacted with current OWNER changes, existing behavior, or the same source surface as an
  authored pull request. No candidate, reservation, clone, implementation, public comment, commit,
  or pull request was created. A current replay passed 28/28 coordinator tests, validation remained
  healthy with nine modules, and the exact lease read back `locked=false`.
- No critical omission, stale-fact use, repeated Capsule retrieval, human correction, public
  mutation, or lease-release discrepancy was observed. The task refreshed mutable GitHub,
  ownership, contract, overlap, publication, and control-plane facts before deciding `RISK_STOP`.
- The task recorded no task-specific applied/rejected/stale context-use disposition. One selected
  historical source is eligible but unmeasured, four ontology-derived selections are ineligible,
  and one legacy activity is unobservable. Task-level eligible source coverage is therefore 0/1
  and signed source-window tokens remain `unknown`.
- The private rolling Traffic snapshot reports 0 views / 0 unique views and 372 clones / 88 unique
  clones for GitHub's current 14-day window. These are repository traffic measurements, not people,
  installations, first Capsules, second-task reuse, or product adoption.
- Current eligible observable adoption is `142/152 = 93.42%` over 7 days and
  `528/572 = 92.31%` over 30 days; semantic writeback is `59/59` and `429/429`. Eligible selected-
  source coverage is `18/18 = 100%` and `81/81 = 100%`; retrieval average / linear p95 / maximum is
  `96.11 / 119.80 / 131 ms` and `114.71 / 219.00 / 566 ms`. Task-specific context-use reports are
  `5/0/0` and `25/0/0` applied/rejected/stale, while missing reports remain unknown.

The private register now contains twenty-three natural candidates, twenty-two with exact
task-to-Capsule binding and twenty-one with separate passing task-output reviews. None qualifies, so
Issue #24 remains **0/15** and the release candidate remains `NO-GO`. The next qualifying task still
needs exact binding, a task-specific context disposition, sufficiently measured eligible source
windows, and a separate review. Public release, Marketplace submission, outreach, and marketing
remain unauthorized.

## 2026-11-11 progress

- Retained a twenty-fourth naturally occurring candidate from a software-contribution audit. Its
  exact task, Boron session, single Capsule, material `RISK_STOP` receipt, and exact lease release
  are bound in the private case register.
- A separate review passed the task output. Tuesday publication was not scheduled. One Issue was
  exactly occupied by an open pull request; a second retained collaborator-owned implementation,
  unsettled API semantics, and active overlap; and one enhancement was already authored with a
  complete collaborator implementation, unsettled numerical/API acceptance, and seven active
  same-file overlaps at task time. Existing PR #1430 had no new feedback and remained conflicting
  on the same head. No candidate, reservation, clone, implementation, public comment, commit, or
  pull request was created. A current replay passed 28/28 coordinator tests, validation remained
  healthy with nine modules, and the exact lease read back `locked=false`.
- No critical omission, stale-fact use, repeated Capsule retrieval, human correction, public
  mutation, or lease-release discrepancy was observed. The task refreshed mutable GitHub,
  ownership, contract, overlap, publication, and control-plane facts before deciding `RISK_STOP`.
  Later overlap growth is retained as newer state rather than substituted into the task-time count.
- The task recorded no task-specific applied/rejected/stale context-use disposition. Five selected
  ontology-derived observations are ineligible and one legacy activity is unobservable. Because no
  eligible source was selected, measured task-level source-window evidence and signed tokens remain
  `unknown`; a 0/0 denominator is not treated as passing.
- The private rolling Traffic snapshot reports 1 view / 1 unique view and 382 clones / 89 unique
  clones for GitHub's current 14-day window. These are repository traffic measurements, not people,
  installations, first Capsules, second-task reuse, or product adoption.
- Current eligible observable adoption is `162/170 = 95.29%` over 7 days and
  `537/576 = 93.23%` over 30 days; semantic writeback is `58/58` and `402/402`. Eligible selected-
  source coverage is `20/20 = 100%` and `74/74 = 100%`; retrieval average / linear p95 / maximum is
  `92.78 / 102.20 / 103 ms` over 9 samples and `103.51 / 155.60 / 232 ms` over 37 samples.
  Task-specific context-use reports are `5/0/0` and `25/0/0` applied/rejected/stale, while missing
  reports remain unknown. Boron-owned online model calls remain zero.

The private register now contains twenty-four natural candidates, twenty-three with exact
task-to-Capsule binding and twenty-two with separate passing task-output reviews. None qualifies,
so Issue #24 remains **0/15** and the release candidate remains `NO-GO`. The next qualifying task
still needs exact binding, a task-specific context disposition, measured eligible source-window
evidence, and a separate review. Public release, Marketplace submission, outreach, and marketing
remain unauthorized.

## 2026-11-12 progress

- Retained a twenty-fifth naturally occurring candidate from a software-contribution audit. Its
  exact task, Boron session, single Capsule, material `RISK_STOP` receipt, and exact lease release
  are bound in the private case register.
- A separate review passed the task output. Publication was calendar-permitted, but three issue-fix
  candidates correctly stopped: one was exactly occupied by an open pull request and remained
  kernel-sensitive; one was contributor-owned with a fix and regression ready; and one lacked a
  reproducer, retained unsettled behavior semantics, and overlapped two open pull requests.
  Existing PR #1430 had no new feedback and remained conflicting on the same head. No candidate,
  reservation, clone, implementation, public comment, commit, or pull request was created. A
  current replay passed 28/28 coordinator tests, validation remained healthy with nine modules,
  and the exact lease read back `locked=false`.
- No critical omission, stale-fact use, repeated Capsule retrieval, human correction, public
  mutation, or lease-release discrepancy was observed. The task refreshed mutable GitHub,
  ownership, reproduction, contract, overlap, publication, and control-plane facts before deciding
  `RISK_STOP`. A later image-only comment did not change the task-time ownership decision.
- The task recorded no task-specific applied/rejected/stale context-use disposition. One selected
  coordinator-state source is eligible but unmeasured because its registered project root was
  unavailable to source-size telemetry; five ontology-derived observations are ineligible.
  Task-level eligible source coverage is therefore 0/1 and signed source-window tokens remain
  `unknown`.
- The private rolling Traffic snapshot reports 2 views / 2 unique views and 369 clones / 84 unique
  clones for GitHub's current 14-day window. These are repository traffic measurements, not people,
  installations, first Capsules, second-task reuse, or product adoption.
- Current eligible observable adoption is `164/172 = 95.35%` over 7 days and
  `535/571 = 93.70%` over 30 days; semantic writeback is `59/59` and `360/360`. Eligible selected-
  source coverage is `20/20 = 100%` and `73/73 = 100%`; signed measured source-window tokens are
  `+84,400` and `+299,483`. Retrieval average / linear p95 / maximum is
  `93.10 / 102.10 / 103 ms` over 10 samples and `103.59 / 155.60 / 232 ms` over 37 samples.
  Task-specific context-use reports are `5/0/0` and `25/0/0` applied/rejected/stale, while missing
  reports remain unknown. Boron-owned online model calls remain zero.

The private register now contains twenty-five natural candidates, twenty-four with exact
task-to-Capsule binding and twenty-three with separate passing task-output reviews. None qualifies,
so Issue #24 remains **0/15** and the release candidate remains `NO-GO`. The next qualifying task
still needs exact binding, a task-specific context disposition, measured eligible source-window
evidence, and a separate review. Public release, Marketplace submission, outreach, and marketing
remain unauthorized.

## 2026-11-13 progress

- Retained a twenty-sixth naturally occurring candidate from a software-contribution audit. Its
  exact task, Boron session, single Capsule, material `RISK_STOP` receipt, and exact lease release
  are bound in the private register.
- A separate review passed the task output. Thursday publication was correctly unscheduled. One
  issue was exactly occupied by a contributor pull request, an OWNER draft occupied a second issue,
  and the enhancement candidate retained an explicit contributor claim, unsettled API questions,
  and active file overlap. The existing authored pull request remained conflicting without newer
  human feedback. No candidate, reservation, clone, implementation, public comment, commit, or
  pull request was created. A current replay passed 28/28 coordinator tests, validation remained
  healthy with nine modules, and the exact lease read back `locked=false`.
- The originating task recorded no task-specific applied/rejected/stale context-use disposition.
  One selected coordinator-state source is eligible but unmeasured because its registered project
  root was unavailable to source-size telemetry; five ontology-derived observations are
  ineligible. Task-level eligible source coverage is therefore 0/1 and signed source-window tokens
  remain `unknown`.
- The private rolling Traffic snapshot reports 2 views / 2 unique views and 372 clones / 84 unique
  clones for GitHub's current 14-day window. These are repository traffic measurements, not people,
  installations, first Capsules, second-task reuse, or product adoption.
- Current eligible observable adoption is `165/173 = 95.38%` over 7 days and
  `529/562 = 94.13%` over 30 days; semantic writeback is `58/58` and `351/351`. Eligible selected-
  source coverage is `28/28 = 100%` and `79/79 = 100%`; signed measured source-window tokens are
  `+100,073` and `+306,758`. Retrieval average / linear p95 / maximum is
  `115.25 / 221.35 / 366 ms` over 12 samples and `110.42 / 189.50 / 366 ms` over 38 samples.
  Task-specific context-use reports are `4/0/0` and `25/0/0` applied/rejected/stale, while missing
  reports remain unknown. Boron-owned online model calls remain zero.
- A live restart check found PostgreSQL blocked by a pre-reboot `postmaster.pid` whose numeric PID
  had been reused by an unrelated macOS process. Port 5432 had no listener even though
  `pg_ctl status` reported running. The exact stale lock was retained as a timestamped sibling;
  the existing Homebrew LaunchAgent recovered without a database restore or configuration change,
  and Boron read back PostgreSQL plus all six adapters healthy. The support checklist now requires
  listener, process-identity, boot-time, `pg_isready`, and final `/health` evidence before and after
  this bounded recovery.

The private register now contains twenty-six natural candidates, twenty-five with exact
task-to-Capsule binding and twenty-four with separate passing task-output reviews. None qualifies,
so Issue #24 remains **0/15** and the release candidate remains `NO-GO`. Public release,
Marketplace submission, outreach, and marketing remain unauthorized.

## 2026-11-14 progress

- Retained a twenty-seventh naturally occurring candidate from a software-contribution audit. Its
  exact task, Boron session, single Capsule, material `RISK_STOP` receipt, and exact lease release
  are bound in the private register.
- A separate review passed the task output. Friday publication was permitted, but six previously
  unaudited candidates correctly stopped on newer OWNER-clearance, explicit defer, related-work,
  already-implemented, contract, or open-pull-request overlap gates. Existing PR #1430 had no new
  human feedback and remained conflicting on the same head. No candidate, reservation, clone,
  implementation, public comment, commit, or pull request was created. A current replay passed
  28/28 coordinator tests, validation remained healthy with nine modules, and the exact lease read
  back `locked=false`.
- No critical omission, stale-fact use, repeated Capsule retrieval, human correction, public
  mutation, or lease-release discrepancy was observed. Upstream `dev` and one overlap count changed
  after the task; both are retained as newer state rather than substituted into the task-time
  decision, and the hard admission blockers remain current.
- The originating task recorded no task-specific applied/rejected/stale context-use disposition.
  One selected coordinator-state source is eligible but unmeasured because its registered project
  root was unavailable to source-size telemetry; five ontology-derived observations are
  ineligible. Task-level eligible source coverage is therefore 0/1 and signed source-window tokens
  remain `unknown`.
- The private rolling Traffic snapshot reports 2 views / 2 unique views and 376 clones / 83 unique
  clones for GitHub's current 14-day window. These are repository traffic measurements, not people,
  installations, first Capsules, second-task reuse, or product adoption.
- Current eligible observable adoption is `162/171 = 94.74%` over 7 days and
  `522/556 = 93.88%` over 30 days; semantic writeback is `55/55` and `326/326`. Eligible selected-
  source coverage is `26/26 = 100%` and `81/81 = 100%`; signed measured source-window tokens are
  `+91,970` and `+315,577`. Retrieval average / linear p95 / maximum is
  `114.00 / 233.50 / 366 ms` over 11 samples and `108.62 / 187.00 / 366 ms` over 39 samples.
  Task-specific context-use reports are `3/0/0` and `25/0/0` applied/rejected/stale, while missing
  reports remain unknown. Boron-owned online model calls remain zero.

The private register now contains twenty-seven natural candidates, twenty-six with exact
task-to-Capsule binding and twenty-five with separate passing task-output reviews. None qualifies,
so Issue #24 remains **0/15** and the release candidate remains `NO-GO`. The technical adoption,
eligible source-coverage, held-out recall, wrong-project, and rolling retrieval-p95 gates currently
pass, but the real-task evidence gate and public 0.9.0 release-chain decision remain open. Public
release, Marketplace submission, outreach, and marketing remain unauthorized.

## 2026-11-15 progress

- Retained a twenty-eighth naturally occurring candidate from a software-contribution audit. Its
  exact task, Boron session, single Capsule, material `RISK_STOP` receipt, and exact lease release
  are bound in the private register.
- A separate review passed the task output. Saturday publication was correctly unscheduled, and six
  bounded candidates correctly stopped on OWNER implementation, duplicate work, unsettled contract,
  or active-overlap gates. Existing PR #1430 had no new human feedback and remained conflicting on
  the same head. No candidate, reservation, clone, implementation, public comment, commit, or pull
  request was created. Current upstream `dev` remains at the task-time head; some overlap counts
  decreased after the task without clearing its hard admission blockers. A current replay passed
  28/28 coordinator tests, validation remained healthy with nine modules, and the exact lease read
  back `locked=false`.
- No critical omission, stale-fact use, repeated Capsule retrieval, human correction, public
  mutation, or lease-release discrepancy was observed.
- The originating task recorded no task-specific applied/rejected/stale context-use disposition.
  One selected coordinator-state source is eligible but unmeasured because its registered project
  root was unavailable to source-size telemetry; five ontology-derived observations are ineligible.
  Task-level eligible source coverage is therefore 0/1 and signed source-window tokens remain
  `unknown`.
- The private rolling Traffic snapshot reports 2 views / 2 unique views and 373 clones / 83 unique
  clones for GitHub's current 14-day window. These are repository traffic measurements, not people,
  installations, first Capsules, second-task reuse, or product adoption.
- Current eligible observable adoption is `152/161 = 94.41%` over 7 days and
  `517/550 = 94.00%` over 30 days; semantic writeback is `57/57` and `299/299`. Eligible selected-
  source coverage is `26/26 = 100%` and `81/81 = 100%`; signed measured source-window tokens are
  `+92,307` and `+315,914`. Retrieval average / linear p95 / maximum is
  `112.73 / 233.50 / 366 ms` over 11 samples and `108.13 / 187.00 / 366 ms` over 39 samples.
  Task-specific context-use reports are `4/0/0` and `26/0/0` applied/rejected/stale, while missing
  reports remain unknown. Boron-owned online model calls remain zero.

The private register now contains twenty-eight natural candidates, twenty-seven with exact
task-to-Capsule binding and twenty-six with separate passing task-output reviews. None qualifies,
so Issue #24 remains **0/15** and the release candidate remains `NO-GO`. The technical adoption,
eligible source-coverage, held-out recall, wrong-project, and rolling retrieval-p95 gates currently
pass, but the real-task evidence gate and public 0.9.0 release-chain decision remain open. Public
release, Marketplace submission, outreach, and marketing remain unauthorized.

## 2026-11-16 progress

- Retained a twenty-ninth naturally occurring candidate from a software-contribution audit. Its
  exact task, Boron session, single Capsule, material `RISK_STOP` receipt, and exact lease release
  are bound in the private register.
- A separate review passed the task output. Sunday publication was permitted, but six bounded
  candidates correctly stopped on exact related work, unsettled API contracts, kernel provenance,
  partially replaced behavior, or active file-overlap gates. Existing PR #1430 had no new human
  feedback and remained conflicting on the same head. No candidate, reservation, clone,
  implementation, public comment, commit, or pull request was created. Current upstream `dev`
  remains at the task-time head; a broad OWNER draft has since expanded from 738 to 834 files,
  strengthening rather than replacing the task-time overlap blocker. A current replay passed
  28/28 coordinator tests, validation remained healthy with nine modules, and the exact lease read
  back `locked=false`.
- No critical omission, stale-fact use, repeated Capsule retrieval, human correction, public
  mutation, or lease-release discrepancy was observed.
- The originating task recorded no task-specific applied/rejected/stale context-use disposition.
  One selected lifecycle-state source is eligible but unmeasured because its registered project
  root was unavailable to source-size telemetry; five ontology-derived observations are
  ineligible. Task-level eligible source coverage is therefore 0/1 and signed source-window tokens
  remain `unknown`.
- The private rolling Traffic snapshot reports 2 views / 2 unique views and 373 clones / 83 unique
  clones for GitHub's current 14-day window. These are repository traffic measurements, not people,
  installations, first Capsules, second-task reuse, or product adoption.
- Final readback eligible observable adoption is `145/153 = 94.77%` over 7 days and
  `517/549 = 94.17%` over 30 days; semantic writeback is `58/58` and `300/300`. Eligible selected-
  source coverage is `24/24 = 100%` and `81/81 = 100%`; signed measured source-window tokens are
  `+84,204` and `+316,251`. Retrieval average / linear p95 / maximum is
  `118.30 / 253.50 / 366 ms` over 10 samples and `105.15 / 152.30 / 366 ms` over 39 samples.
  The 7-day window crossed a sample-expiry boundary while final-main CI waited for macOS runners;
  the retained `366 ms` tail therefore lifts p95 back above the `250 ms` gate without a new query,
  deletion, or historical rewrite. Task-specific context-use reports are `5/0/0` and `26/0/0`
  applied/rejected/stale. Missing reports remain unknown, and Boron-owned online model calls remain
  zero.

The private register now contains twenty-nine natural candidates, twenty-eight with exact
task-to-Capsule binding and twenty-seven with separate passing task-output reviews. None qualifies,
so Issue #24 remains **0/15** and the release candidate remains `NO-GO`. Eligible adoption,
eligible source coverage, held-out recall, and wrong-project gates currently pass, but 7-day
retrieval p95 is `253.50 ms`, Issue #24 remains open, and the public 0.9.0 release-chain decision is
unresolved. Public release, Marketplace submission, outreach, and marketing remain unauthorized.

## 2026-11-17 progress

- Retained a thirtieth naturally occurring candidate from a software-contribution audit. Its exact
  task, Boron session, single Capsule, material `RISK_STOP` receipt, and exact lease release are
  bound in the private register.
- A separate review passed the task output. Publication was permitted, but six bounded candidates
  correctly stopped on exact active work, missing OWNER clearance, unsettled product/API contracts,
  or file and behavior overlap. Existing PR #1430 had no new human feedback and remained
  conflicting on the same head. No candidate, reservation, clone, implementation, public comment,
  commit, or pull request was created. Current upstream `dev` remains at the task-time head; exact
  PR #1588 remains open and mergeable with focused CI passing, while OWNER draft PR #1585 has since
  advanced and expanded to 967 files. These newer facts strengthen rather than replace the
  task-time blockers. A current replay passed 28/28 coordinator tests, validation remained healthy
  with nine modules, and the exact lease read back `locked=false`.
- No critical omission, stale-fact use, repeated Capsule retrieval, human correction, public
  mutation, or lease-release discrepancy was observed.
- The originating task recorded no task-specific applied/rejected/stale context-use disposition.
  One selected coordinator-state source is eligible but unmeasured because its registered project
  root was unavailable to source-size telemetry; five ontology-derived observations are
  ineligible. Task-level eligible source coverage is therefore 0/1 and signed source-window tokens
  remain `unknown`.
- The private rolling Traffic snapshot reports 2 views / 2 unique views and 386 clones / 74 unique
  clones for GitHub's current 14-day window; stars and forks are separately 0/0. These are
  repository traffic measurements, not people, installations, first Capsules, second-task reuse,
  or product adoption.
- Current eligible observable adoption is `110/116 = 94.83%` over 7 days and
  `515/546 = 94.32%` over 30 days; semantic writeback is `62/62` and `301/301`. Eligible selected-
  source coverage is `26/26 = 100%` and `83/83 = 100%`; signed measured source-window tokens are
  `+93,318` and `+325,365`. Retrieval average / linear p95 / maximum is
  `112.82 / 241.00 / 366 ms` over 11 samples and `102.80 / 150.65 / 366 ms` over 40 samples. The
  7-day p95 therefore passes the `<=250 ms` checklist gate again through natural window movement;
  no synthetic query, deletion, or historical rewrite was used. Task-specific context-use reports
  remain `5/0/0` and `26/0/0` applied/rejected/stale. Missing reports remain unknown, and
  Boron-owned online model calls remain zero.

The private register now contains thirty natural candidates, twenty-nine with exact task-to-Capsule
binding and twenty-eight with separate passing task-output reviews. None qualifies, so Issue #24
remains **0/15** and the release candidate remains `NO-GO`. Eligible adoption, eligible source
coverage, held-out recall, wrong-project, and rolling retrieval-p95 gates currently pass, but Issue
#24 remains open and the public 0.9.0 release-chain decision is unresolved. Public release,
Marketplace submission, outreach, and marketing remain unauthorized.

## 2026-11-18 progress

- Retained a thirty-first naturally occurring candidate from a software-contribution audit. Its
  exact task, Boron session, single Capsule, material `RISK_STOP` receipt, and exact lease release
  are bound in the private register.
- A separate review passed the task output. Tuesday publication was correctly unscheduled, and six
  bounded candidates correctly stopped on exact active work, existing implementation, explicit
  OWNER design rejection, unsettled contracts, or active overlap. Existing PR #1430 had no new
  human feedback and remained conflicting on the same head. No candidate, reservation, clone,
  implementation, public comment, commit, or pull request was created. Current upstream `dev`
  advanced after the task; PRs #1589 and #1588 remain open, while OWNER draft PR #1585 advanced
  again and retains 991 changed files. These newer facts preserve or strengthen the task-time
  blockers. A current replay passed 28/28 coordinator tests, validation remained healthy with nine
  modules, and the exact lease read back `locked=false`.
- No critical omission, stale-fact use, repeated Capsule retrieval, human correction, public
  mutation, or lease-release discrepancy was observed.
- The originating task recorded no task-specific applied/rejected/stale context-use disposition.
  One selected coordinator-state source is eligible but unmeasured because its registered project
  root was unavailable to source-size telemetry; five ontology-derived observations are
  ineligible. Task-level eligible source coverage is therefore 0/1 and signed source-window tokens
  remain `unknown`.
- The private rolling Traffic snapshot reports 2 views / 2 unique views and 382 clones / 73 unique
  clones for GitHub's current 14-day window; stars and forks are separately 0/0. These are
  repository traffic measurements, not people, installations, first Capsules, second-task reuse,
  or product adoption.
- Final eligible observable adoption is `89/95 = 93.68%` over 7 days and
  `508/536 = 94.78%` over 30 days; semantic writeback is `63/63` and `302/302`. Eligible selected-
  source coverage is `24/24 = 100%` and `83/83 = 100%`; signed measured source-window tokens are
  `+85,215` and `+325,702`. Retrieval average / linear p95 / maximum is
  `116.40 / 253.50 / 366 ms` over 10 samples and `102.10 / 150.65 / 366 ms` over 40 samples. The
  7-day window crossed a natural sample-expiry boundary while CI waited for macOS runners, so p95
  is again above the `250 ms` checklist gate without a synthetic query, deletion, or historical
  rewrite. Task-specific context-use reports are `6/0/0` and `26/0/0` applied/rejected/stale.
  Missing reports remain unknown, and Boron-owned online model calls remain zero.

The private register now contains thirty-one natural candidates, thirty with exact task-to-Capsule
binding and twenty-nine with separate passing task-output reviews. None qualifies, so Issue #24
remains **0/15** and the release candidate remains `NO-GO`. Eligible adoption, eligible source
coverage, held-out recall, and wrong-project gates pass, but 7-day retrieval p95 is `253.50 ms`,
Issue #24 remains open, the public 0.9.0 release-chain decision is unresolved, and final-main macOS
CI was cancelled in queue. Public release, Marketplace submission, outreach, and marketing remain
unauthorized.

## 2026-11-19 progress

- Retained a thirty-second naturally occurring candidate from a software-contribution audit. Its
  exact task, Boron session, single Capsule, material `RISK_STOP` receipt, and exact lease release
  are bound in the private register.
- A separate review passed the task output. Wednesday publication was permitted, but six bounded
  candidates correctly stopped on existing implementation, unsettled contracts, closed-unmerged
  related work, or active overlap. OWNER PR #1585 was open, non-draft, and spanned 991 files at the
  task cutoff; it merged about one hour later and advanced upstream `dev`. That is newer evidence,
  not stale task-time use. Existing PR #1430 remains conflicting on the same head without newer
  human feedback. No candidate, reservation, clone, implementation, public comment, commit, or
  pull request was created. A current replay passed 28/28 coordinator tests, validation remained
  healthy with nine modules, and the exact lease read back `locked=false`.
- No critical omission, stale-fact use, repeated Capsule retrieval, human correction, public
  mutation, or lease-release discrepancy was observed.
- The originating task recorded no task-specific applied/rejected/stale context-use disposition.
  One selected coordinator-state source is eligible but unmeasured because its registered project
  root was unavailable to source-size telemetry; five ontology-derived observations are
  ineligible. Task-level eligible source coverage is therefore 0/1 and signed source-window tokens
  remain `unknown`.
- The private rolling Traffic snapshot reports 2 views / 2 unique views and 395 clones / 75 unique
  clones for GitHub's current 14-day window; stars and forks are separately 0/0. These are
  repository traffic measurements, not people, installations, first Capsules, second-task reuse,
  or product adoption.
- Final readback after explicit session closure reports eligible observable adoption of
  `83/88 = 94.32%` over 7 days and `506/533 = 94.93%` over 30 days; semantic writeback is `62/62`
  and `301/301`. Eligible selected-source coverage is `22/22 = 100%` and `83/83 = 100%`; signed
  measured source-window tokens are `+77,112` and `+326,039`. Retrieval average / linear p95 /
  maximum is `120.44 / 266.00 / 366 ms` over 9 samples and `102.48 / 150.65 / 366 ms` over 40
  samples. The
  7-day p95 is above the `<=250 ms` checklist gate after natural window movement; no synthetic
  query, deletion, or historical rewrite was used. Task-specific context-use reports are `7/0/0`
  and `26/0/0` applied/rejected/stale. Missing reports remain unknown, and Boron-owned online model
  calls remain zero.

The private register now contains thirty-two natural candidates, thirty-one with exact task-to-
Capsule binding and thirty with separate passing task-output reviews. None qualifies, so Issue #24
remains **0/15** and the release candidate remains `NO-GO`. Eligible adoption, eligible source
coverage, held-out recall, and wrong-project gates pass, but 7-day retrieval p95 is `266.00 ms`,
Issue #24 remains open, and the public 0.9.0 release-chain decision is unresolved. Public release,
Marketplace submission, outreach, and marketing remain unauthorized.

## 2026-11-21 progress

- Retained a thirty-third naturally occurring candidate from a content-production continuation.
  Its exact task, Boron session, four equivalent same-trace Capsules, three draft receipts, batch
  receipt, and writer-lease release are bound in the private register.
- A separate review passed the task output. Three distinct QA-passing items were saved and read
  back as drafts; the exact-account count moved from 97 to 100; each item retained an accepted
  dedicated cover; all remained unpublished and unscheduled; a fresh validator replay passed 3/3
  with zero errors; and the exact writer lease read back `locked=false`. Browser-local storage and
  unverified remote playback remain explicit. No critical omission, stale-fact use, human
  correction, publication, scheduling, extra attempt, or lease discrepancy was observed.
- The originating task recorded no task-specific applied/rejected/stale context-use disposition.
  Four selected historical file receipts are eligible but unmeasured because the registered
  project root was unavailable to source-size telemetry; one ontology selection is ineligible.
  Task-level eligible source coverage is therefore 0/4 and signed source-window tokens remain
  `unknown`. Four equivalent Capsule samples under the same trace remain an explicit repeated-
  retrieval observation.
- The private rolling Traffic snapshot reports 2 views / 2 unique views and 388 clones / 80 unique
  clones for GitHub's current 14-day window; stars and forks are separately 0/0. These are
  repository traffic measurements, not people, installations, first Capsules, second-task reuse,
  or product adoption.
- Current eligible observable adoption is `84/89 = 94.38%` over 7 days and
  `496/523 = 94.84%` over 30 days; semantic writeback is `65/65` and `298/298`. Eligible selected-
  source coverage is `18/18 = 100%` and `85/85 = 100%`; signed measured source-window tokens are
  `+78,993` and `+335,490`. Retrieval average / linear p95 / maximum is
  `97.78 / 116 / 116 ms` over 9 samples and `103.32 / 149 / 366 ms` over 41 samples. Task-specific
  context-use reports are `7/0/0` and `26/0/0` applied/rejected/stale. Missing reports remain
  unknown, and Boron-owned online model calls remain zero.

The private register now contains thirty-three natural candidates, thirty-two with exact task-to-
Capsule binding and thirty-one with separate passing task-output reviews. None qualifies, so Issue
#24 remains **0/15** and the release candidate remains `NO-GO`. Eligible adoption, eligible source
coverage, held-out recall, wrong-project, and rolling retrieval-p95 gates pass, but Issue #24
remains open and the public 0.9.0 release-chain decision is unresolved. Public release, Marketplace
submission, outreach, and marketing remain unauthorized.

## 2026-11-22 progress

- Retained a thirty-fourth naturally occurring candidate from a content-production continuation.
  Its exact task, Boron session, four equivalent same-trace Capsules, three draft receipts, batch
  receipt, and writer-lease release are bound in the private register.
- A separate review passed the task output. Three distinct QA-passing items were saved and read
  back as drafts; the exact-account count moved from 95 to 98; each item retained an accepted
  dedicated cover; all remained unpublished and unscheduled; a fresh validator replay passed 3/3
  with zero errors; and the exact writer lease read back `locked=false`. Browser-local storage and
  unverified remote playback remain explicit. No critical omission, stale-fact use, human
  correction, publication, scheduling, extra attempt, or lease discrepancy was observed.
- The originating task recorded no task-specific applied/rejected/stale context-use disposition.
  Four selected historical file receipts are eligible but unmeasured because the registered
  project root was unavailable to source-size telemetry; one ontology selection is ineligible.
  Task-level eligible source coverage is therefore 0/4 and signed source-window tokens remain
  `unknown`. Four equivalent Capsule samples under the same trace remain an explicit repeated-
  retrieval observation.
- The private rolling Traffic snapshot reports 2 views / 2 unique views and 383 clones / 80 unique
  clones for GitHub's current 14-day window; stars and forks are separately 0/0. These are
  repository traffic measurements, not people, installations, first Capsules, second-task reuse,
  or product adoption.
- Current eligible observable adoption is `84/89 = 94.38%` over 7 days and
  `485/514 = 94.36%` over 30 days; semantic writeback is `65/65` and `297/297`. Eligible selected-
  source coverage is `18/18 = 100%` and `85/85 = 100%`; signed measured source-window tokens are
  `+78,993` and `+335,827`. Retrieval average / linear p95 / maximum is
  `103.67 / 123.80 / 129 ms` over 9 samples and `104.76 / 149 / 366 ms` over 41 samples. Task-
  specific context-use reports are `6/0/0` and `26/0/0` applied/rejected/stale. Missing reports
  remain unknown, and Boron-owned online model calls remain zero.

The private register now contains thirty-four natural candidates, thirty-three with exact task-to-
Capsule binding and thirty-two with separate passing task-output reviews. None qualifies, so Issue
#24 remains **0/15** and the release candidate remains `NO-GO`. Eligible adoption, eligible source
coverage, held-out recall, wrong-project, and rolling retrieval-p95 gates pass, but Issue #24
remains open and the public 0.9.0 release-chain decision is unresolved. Public release,
Marketplace submission, outreach, and marketing remain unauthorized.

## 2026-11-23 progress

- Retained a thirty-fifth naturally occurring candidate from a content-production continuation.
  Its exact task, Boron session, single Capsule, Toronto-date decision, production brief, live
  capacity receipt, and terminal task trace are bound in the private register.
- A separate review passed the task output as a correct fail-closed result, not completed
  production. A live reload verified the exact account at 98/100 drafts, leaving two slots for the
  required three-draft batch. The task stopped before candidate selection, item-level Humanizer
  work, TTS, rendering, upload, deletion, writer-lock acquisition, publication, scheduling, or
  final validation. No critical omission, stale-fact use, repeated Capsule retrieval, human
  correction, partial production, publication, scheduling, deletion, or lock discrepancy was
  observed.
- The originating task recorded no task-specific applied/rejected/stale context-use disposition.
  One of four eligible selected sources was measured: 70 original tokens versus 345 selected
  Capsule tokens, for signed net `-275`. Three eligible file selections were unmeasured because
  their registered project root was unavailable to source-size telemetry; one ontology selection
  was ineligible. The `-275` value therefore covers only the measured 1/4 subset and is not a full-
  task or billing-savings claim.
- The private rolling Traffic snapshot reports 3 views / 3 unique views and 386 clones / 83 unique
  clones for GitHub's current 14-day window; stars and forks remain separately 0/0. These are
  repository traffic measurements, not people, installations, first Capsules, second-task reuse,
  or product adoption.
- Current eligible observable adoption is `85/90 = 94.44%` over 7 days and
  `482/511 = 94.32%` over 30 days; semantic writeback is `69/69` and `298/298`. Eligible selected-
  source coverage is `18/18 = 100%` and `82/82 = 100%`; signed measured source-window tokens are
  `+78,993` and `+331,997`. Retrieval average / linear p95 / maximum is
  `110.89 / 160.20 / 181 ms` over 9 samples and `106.93 / 181.05 / 366 ms` over 40 samples. Task-
  specific context-use reports are `8/0/0` and `26/0/0` applied/rejected/stale. Missing reports
  remain unknown, and Boron-owned online model calls remain zero.

The private register now contains thirty-five natural candidates, thirty-four with exact task-to-
Capsule binding and thirty-three with separate passing task-output reviews. None qualifies, so
Issue #24 remains **0/15** and the release candidate remains `NO-GO`. Eligible adoption, eligible
source coverage, held-out recall, wrong-project, and rolling retrieval-p95 gates pass, but Issue
#24 remains open and the public 0.9.0 release-chain decision is unresolved. Public release,
Marketplace submission, outreach, and marketing remain unauthorized.
