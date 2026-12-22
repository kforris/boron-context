# Owner-controlled project memory

Run `npm ci`, then `npm run demo:memory` from the checkout. The demo builds the CLI,
moves a task between two temporary stores, removes the first, rejects replay and reads it
with an independent MCP client. No model, database, background process or network is needed
after install. This is an executable fixture, not an evaluation of a model's behavior.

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
server to uninstall. For another client, use the same command array as a stdio server.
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
