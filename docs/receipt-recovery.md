# Recover a paused task

A service can finish an export even when the client never receives its response. Keep the
original task ID. Check the external service's log for the exact operation, destination and
attempt. Boron records the trusted caller's conclusion. It cannot inspect or authenticate
the external log. Use an opaque receipt reference, never a token, URL or raw response.

| Evidence for this attempt                                          | Owner records    | Board outcome                          |
| ------------------------------------------------------------------ | ---------------- | -------------------------------------- |
| The effect is confirmed                                            | `succeeded`      | Send the receipt to independent review |
| Authoritative proof that dispatch never occurred                   | `not_run`        | Allow a fresh claim                    |
| Timeout, missing log entry, partial failure or conflicting reports | Leave unresolved | Keep on hold                           |

A 429 by itself proves neither outcome. A fresh claim still needs host authorization
before any external effect. No command here calls a model or executes a tool.

## Recover a reviewed memory checkpoint

Use the [task example](memory-cli.md#offline-inspector) after adding it and before deletion.
Use the project `revision` from the inspector for REV. Preview first and add `--apply` only
after checking the evidence.

```sh
boron-context memory resume --project demo --id work --purpose verify
boron-context memory inspect --project demo
boron-context memory reconcile --project demo --id work --action export1 --result succeeded --receipt log.27 --revision REV
boron-context memory reconcile --project demo --id work --action export1 --result succeeded --receipt log.27 --revision REV --apply
```

The SDK equivalent is `reconcileTask(project, { id, action, result, receipt, revision, apply })`.
The MCP tool `memory_resume` accepts `{"id":"work","purpose":"verify"}` for action IDs, tools,
outcomes, receipt references and unresolved IDs. It omits goals, progress and questions.
This is a smaller view for the caller. A client with ordinary resume access can still read the
full reviewed record. MCP cannot attest a receipt.

Only an unknown action on a reviewed task can change. Use a distinct receipt for each action.
An identical recorded outcome returns `unchanged`. A conflicting or stale mutation fails.
Each change creates an owner-reviewed revision with a link to its parent digest and clears
sharing. The parent digest alone cannot recover old contents. Use the new revision for the next
action. The text dispatcher holds while any action remains unknown. The host must call it again
and recheck its own conditions after the last resolution.

## Recover a local board item

Board items and memory checkpoints have independent IDs and revisions. Updating one never changes
the other. One board item should cover one independently verifiable unit of work. Use the item
`revision` from **board list** after the hold or lease expiry for ITEM.

```sh
boron-context memory board list --project demo
boron-context memory board reconcile --project demo --id docs --actor checker --receipt check.4 --result succeeded --revision ITEM
boron-context memory board reconcile --project demo --id docs --actor checker --receipt check.4 --result succeeded --revision ITEM --apply
boron-context memory board review --project demo --id docs --actor reviewer --receipt check.4
```

The verifier must differ from the original worker. For a verified success, the final reviewer
must differ from both. These are host-supplied labels. The host authenticates the participants.
For `not_run`, use `board claim` instead of review. The old lease stays invalid.
An exact retry of the same attestation is a no-op, including after the next claim.
The local audit trail holds up to 64 resolutions per item. At capacity, stop for owner review.
On a lock conflict, read the latest state before retrying. Never remove a live lock.

## Limit the material handed to a collaborator

Optionally supply a local scope when adding a board item. In `scope.json` replace VERSION with
the **entry** `version` of a reviewed decision, lesson or piece of evidence from
`memory inspect`. Choose future UTC timestamps appropriate for your work.

```json
{
  "knowledge": [{ "id": "format", "version": "VERSION", "validUntil": "2030-05-01T00:00:00Z" }],
  "authorityRefs": ["policy.export"],
  "commitments": [{ "id": "follow.up", "owner": "desk", "due": "2030-04-20T12:00:00Z" }]
}
```

```sh
boron-context memory board add --project demo --id report --goal "Prepare a report" --file scope.json
boron-context memory board handoff --project demo --id report --purpose verify
boron-context memory board handoff --project demo --id report --purpose continue
```

Both views show current provenance and commitments, including overdue ones. Only `continue`
includes the goal, current knowledge text and references to policies the host must check.
A policy label conveys no permission. Expiry applies to this handoff only. Changed, withdrawn,
superseded or expired knowledge drops out and blocks new claims and final review. Check the view
again before acting. A worker can still record a receipt or hold the item if knowledge expires
during work.

For open work or an item in review, update the knowledge pins in the local file and preview
`boron-context memory board refresh --project demo --id report --file scope.json --revision ITEM`.
Add `--apply` after checking the new scope. Existing policy references and commitments must
remain intact. The owner tracks fulfillment separately.

Board scopes and history stay on this machine and never enter the portable memory bundle.
Back up the private store before upgrading. Older builds with strict board readers cannot read
boards containing scopes or reconciliation history. Existing unscoped boards require no migration.
