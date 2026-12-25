# Owner-controlled project memory

Run `npm ci`, then `npm run demo:memory` from the checkout. The demo builds the CLI,
moves a task between two temporary stores, removes the first, rejects replay and reads it
with an independent MCP client. No model, database, background process or network is needed
after install. This is an executable fixture, not an evaluation of a model's behavior.

For a timeout or an ambiguous tool result, [check the receipt and recover the same task](receipt-recovery.md).
The verification view works over MCP. Only the trusted host or owner can record a resolution.

## Offline Inspector

Use `node dist/cli.js` in place of `boron-context` before installing the built package.
The store defaults to ~/.boron/memory. Set BORON_MEMORY_HOME to a private directory outside
repositories and cloud folders. Use the same unique opaque project key on both installations.
Use your Boron project UUID when connecting the existing daemon.

Save a redacted task as task.json. Decisions, evidence and questions use
`{"kind":"decision","text":"JSON first"}` with kind decision, evidence or question.

```json
{
  "kind": "task",
  "goal": "Compare CSV options",
  "progress": "JSON ships first",
  "next": "Verify the last export",
  "questions": ["Did the export finish?"],
  "actions": [
    { "id": "export1", "tool": "export", "result": "unknown" },
    { "id": "check1", "tool": "test", "result": "succeeded", "receipt": "run.8" }
  ]
}
```

Use the revision printed by the immediately preceding inspection or mutation. Replace
uppercase placeholders. Each change invalidates earlier previews.

```sh
boron-context memory add --project demo --id work --file task.json
boron-context memory inspect --project demo
boron-context memory edit --project demo --id work --file task.json --revision INSPECT
boron-context memory share --project demo --id work --revision EDIT
boron-context memory preview --project demo --select work
boron-context memory export --project demo --select work --revision PREVIEW --file transfer.json
# On the destination
boron-context memory import --project demo --file transfer.json
boron-context memory import --project demo --file transfer.json --revision IMPORT --select work --apply
boron-context memory review --project demo --id work --revision INSPECT_AFTER_IMPORT
boron-context memory resume --project demo --id work
boron-context memory delete --project demo --id work --revision REVIEW
```

Local owner input is reviewed by default. Supply --source LABEL for third-party material,
which starts as a candidate. For imported entries the original sourceState is historical.
Review locally before use and separately share before export. Review and share accept
--select one,two. Edits reset sharing. Deletion replaces the contents with a tombstone
and retains the ID and historical digests. Share that revision explicitly to propagate it.
Past exports, provider copies and backups must be handled separately. Only selected IDs
enter the destination. Resolve one conflict at a time with --winner local or --winner remote
on import. Both histories are retained as digests and the result needs fresh review.
Replaying an already applied entry or older ancestor is a no-op.

The format accepts single-line summaries up to 1200 characters, short ASCII identifiers,
opaque references, dates and history digests. Common credential and personal-path patterns
are blocked. Review all text and identifiers for sensitive content. Detection is incomplete.
Files are plaintext. Use trusted local directories and protected transport. Hashes check
consistency, not authorship. There is no transferred login, execution grant, automatic tool
replay or receipt verifier. Reconcile unknown outcomes against the original service.
Agents with independent shell access can bypass local file controls.

### Resume with tool receipts

Use `unknown` for a lost connection, a timeout or any operation whose outcome needs
reconciliation. When the host records that a tool was rejected before execution, it
can instead supply a reference to that decision.

```json
{ "id": "attempt2", "tool": "export", "result": "not_run", "receipt": "gate.42" }
```

Resume marks this action with `verify-non-execution`. Check the referenced decision
at its source. A failed tool may already have made changes. Never infer `not_run`
from error text or retry automatically. Older readers reject this new result value,
so upgrade readers before storing or transferring records that use it. Existing
checkpoints need no migration.

For a shorter view, run `boron-context memory resume --project demo --id work --compact`
or call `memory_resume` with `{"id":"work","compact":true}`. Each action carries its
own `repeat` and `reason` fields in place of the separate checks list. Consecutive
successful `read` actions with the same receipt use the last ID and keep earlier IDs
in order in `earlierIds`. Give each resource version its own receipt. Other actions
remain separate. This view preserves the goal, progress, next step and questions.
Use the default view to see every step. Neither view modifies stored or shared records.

## OpenCode and other agents

```sh
boron-context memory opencode --project demo --root .
boron-context memory opencode --project demo --root . --apply
opencode mcp list
```

The first command prints the [OpenCode MCP configuration](https://opencode.ai/docs/mcp-servers/).
Use --legacy for clients with a flat mcp map. Apply creates a new project opencode.json
and refuses to overwrite an existing config. Merge the preview manually where necessary.
Keep generated config local because it refers to this machine's paths. Remove the boron_memory
server to uninstall. On initial startup the managed OpenCode service may show
"No MCP servers configured" or "pending". Wait a few seconds and run `opencode mcp list`
again in the same directory and service. A one-shot --standalone invocation may exit
before discovery completes. For another client, use the same command array as a stdio server.
Start the client in the specified trusted root or its descendants. The CLI binds one project
per process. Never run untrusted project configs. The original Codex plugin is unchanged.

Ask the agent to call memory_resume (optional id or offset, ten records per page).
memory_checkpoint accepts a fresh id and task object and only stages a private candidate.
Reviewers can see all staged data through inspect. Agents may send retrieved content
to their provider. MCP does not give agents owner review or sync operations.

## PostgreSQL bridge

`boron-context memory capture --project UUID --id EVIDENCE_UUID` reads a single scoped
evidence excerpt and timestamp using BORON_DATABASE_URL. It excludes raw metadata, URI
and thread data. Review the candidate locally. Start the standard daemon with an explicit
BORON_MEMORY_HOME to include reviewed entries in resolved project capsules, alongside
normal ontology results. No schema migration or automatic full-database import occurs.

## Intent and correction

`boron-context memory intent --project demo --query "What did we choose?"` and
MCP memory_intent suggest up to three reviewed IDs from the latest 64 eligible records.
Default English/Chinese phrase matching works offline. The optional local encoder adds
cosine classification against bilingual examples and ranks matching records. Low scores
(below 0.55), small margins (under 0.05), contradictory signals and model errors hold.
These are initial heuristics. The router cannot grant authorization or run tools.

Point BORON_MEMORY_ENCODER at an absolute trusted executable. It receives a JSON array
of strings over standard input and returns a JSON array of numeric vectors in order.
It sees the query and reviewed project summaries. Use only an offline executable you
control. A Python example in examples/memory-encoder.py uses a local sentence-transformers
installation and BORON_LOCAL_MODEL pointing at a local snapshot. Make it executable on
Unix. No model downloads are performed by Boron. The unit tests inject synthetic vectors
to exercise ranking, veto and failure paths. Validate thresholds with your own data.

To record explicit task feedback, save one of these objects as feedback.json.

```json
{ "task": "work", "feedback": "correct", "replaces": "format", "text": "Ship JSON before CSV" }
```

```json
{ "task": "work", "feedback": "reinforce", "text": "Keep examples short" }
```

Run `boron-context memory feedback --project demo --file feedback.json --revision INSPECT`.
A reviewed task is required. Corrections also require a reviewed decision. Boron derives a
stable lesson ID, deduplicates submissions and stages the lesson. Use review after checking it.
The corrected decision disappears from resume and intent results while that lesson applies.
Use `boron-context memory withdraw --project demo --id LESSON --revision INSPECT`
to clear review and sharing, or delete the lesson. Withdraw an active correction before
approving a different one. Editing the original invalidates the old correction.
No background collection, model training or automatic approval occurs.

## Optional NAS or cloud exchange

Sync only the portable projection. Local files remain usable without a network.
Use a trusted mounted directory supporting exclusive file creation and atomic rename
or an HTTPS object directory supporting GET, conditional PUT and strong ETags. Replace
REMOTE with the same directory on both sides. Never use your private store as a replica.

```sh
# A
boron-context memory push --project demo --remote REMOTE --select work
boron-context memory push --project demo --remote REMOTE --select work --revision PUSH --apply
# B
boron-context memory pull --project demo --remote REMOTE
boron-context memory pull --project demo --remote REMOTE --select work --revision PULL --apply
```

Push only includes shared revisions. Unselected remote records remain intact. Pull changes
only explicitly selected IDs and clears local review and sharing on changed records.
Resolve divergent edits by pulling one ID with --winner local or --winner remote,
reviewing the merged revision, sharing and pushing again. Each preview binds the endpoint,
local state and remote revision. Repeat preview after concurrent changes.

Use a credential-free URL. Optional BORON_SYNC_TOKEN is sent only when BORON_SYNC_ORIGIN
equals the HTTPS origin (scheme, host and optional nondefault port). Redirects are blocked.
Data is visible to the storage provider. No end-to-end encryption is included.

Before a changed push, the prior remote bundle is saved under the local recovery directory.
Inspect it with the import preview and restore into a fresh local store if needed. Keep
independent backups and prune private recovery copies manually. A crash can leave a .lock
file. Check all writers are stopped before removing a stale lock. On an ambiguous error
inspect the remote again before retrying. Corrupt data fails closed. File replicas assume
cooperating writers on the same filesystem. Asynchronously mirrored folders cannot guarantee
mutual exclusion. No periodic background synchronization is installed.

Run `npx vitest run tests/project-memory.test.ts tests/memory-transfer.test.ts` to exercise
the Inspector, MCP, correction and withdrawal, two offline homes, concurrent changes,
invalid data and simulated HTTPS failures without connecting to an external service.
