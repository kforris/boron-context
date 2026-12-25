# Portable handoffs · 0.10.0 beta 1

Use Node.js 22. The portable CLI works without a daemon, a model subscription or a database server.
In a source checkout run `npm ci --ignore-scripts` and `npm run build`. Use `node dist/cli.js` in place of
`boron-context` below. Keep the checkout at a stable location for MCP.

## Reproduce a handoff

```sh
boron-context demo
```

The script creates two fresh directories, transfers selected tasks, removes the first store and
verifies that the second client cannot use the records until review. The original export has an
`unknown` outcome without a receipt; a second synthetic task records a `not_run` action with a
pre-execution receipt. By default, the command prints the `unknown` task (`reconcile-before-proceeding`).
Run `npm run demo:memory -- --compare` to print both outcomes side by side:

| Outcome   | Receipt required | Check reason                  | Expected next step                              |
| --------- | ---------------- | ----------------------------- | ----------------------------------------------- |
| `unknown` | No               | `reconcile-before-proceeding` | Check the export log before retrying or acting. |
| `not_run` | Yes              | `verify-non-execution`        | Verify the pre-execution receipt before acting. |

Neither outcome grants execution permission: both keep `executionAuthorized: false` and `repeat: false`.

## Connect a client

From a trusted workspace, print the config for **one** client. Replace demo with a unique, opaque
project key. Inspect paths before merging. These three commands do not change any configuration.

```sh
boron-context memory client --project demo --root . --client opencode
boron-context memory client --project demo --root . --client claude
boron-context memory client --project demo --root . --client codex
```

- OpenCode uses the `mcp.servers` block in opencode.json. Use `--legacy` for the flat schema.
  Allow startup to finish before checking `opencode mcp list`.
- Claude Code uses the `mcpServers` block. Use a local registration for paths specific to your machine.
- Codex uses a TOML section named `[mcp_servers.boron_memory]`. The JSON above previews fields.
  For the CLIs, use the absolute paths from the preview. The workspace must be the current directory
  or its parent when starting the MCP server.

```sh
codex mcp add boron_memory -- node /absolute/path/dist/cli.js memory mcp --project demo --root /absolute/workspace
claude mcp add --scope local boron_memory -- node /absolute/path/dist/cli.js memory mcp --project demo --root /absolute/workspace
```

Clients default to the local user store. If you override BORON_MEMORY_HOME, pass the same value to
each process explicitly. A connected client can send records to its model. Use a synthetic project
for testing. See [review, withdrawal, corrections and private exchange](memory-cli.md). Never commit
the store, generated configuration, private reports or exports.

## Review a local snapshot

```sh
boron-context memory inspect --project demo
boron-context memory view --project demo --file /private/output/review.html
```

Choose an existing private directory and a new filename. Open the HTML locally. It includes reviewed
data in plaintext, uses no scripts or external resources and never overwrites a file. Inspect pending
entries with the CLI before any owner review. On Windows, inherit permissions from a private directory.

## Work with two local agents

```sh
boron-context memory board add --project demo --id docs --goal "Check the setup instructions"
boron-context memory board claim --project demo --id docs --actor writer
boron-context memory board list --project demo
boron-context memory board submit --project demo --id docs --actor writer --lease LEASE --receipt check.1
boron-context memory board review --project demo --id docs --actor reviewer --receipt check.1
```

Replace LEASE with the value returned to the claimant. Keep it private. The default lease is five
minutes. If the result is uncertain, use `hold` with the same actor and lease instead of submitting.
Expired work stays on hold. Reconcile manually before creating a replacement with a new ID. A busy
lock can report EEXIST. Read the board again. Never remove a live lock. Boards stay on the local
machine and are excluded from memory exchange. Actor names are labels supplied by a trusted host.
Use authenticated identities in the host for independent review. Board operations do not run agents,
authorize tools or verify the referenced evidence by themselves.

## Embed the TypeScript SDK

```ts
import { createDispatcher, fileProof, type TextProvider } from 'boron-context'

async function example(providers: TextProvider[], root: string) {
  const files = ['README.md']
  const before = await fileProof(root, files)
  const run = createDispatcher(providers)
  return run({
    project: 'demo',
    task: 'work',
    turn: 'q1',
    prompt: 'Summarize the verified result',
    remote: false,
    canResume: async () => before === (await fileProof(root, files))
  })
}
```

Use one instance per trusted caller. Bind turn IDs to immutable requests and the same authorization
and cancellation scope. Recheck records before starting and accepting a response. The host selects
the files, verifies actual receipts, supplies text-only adapters in priority order, confirms their
costs and transport, and enforces timeouts and cancellation on the underlying connection. Only
reviewed tasks are eligible. Already completed operations must never be replayed automatically.

Providers yield `text` events with a delta, then `end`. A retryable `error` supplies status and
optional retryAfterMs. Set scope to provider only for an explicit shared 429. The next adapter gets
the prefix and selected reviewed task. A tool request, refusal, permission failure or unknown
operation holds the turn. Only a completed text result is returned. The SDK does not interpret
provider billing or automatically reroute every request in an existing agent. Use the
[serial tool adapter](tool-continuity.md) separately for approved tools.

## Reproduce the checks

Run `npm run bench:handoff` from source for private directory exchange, owner review and injected
provider failures. It uses zero live model calls. CI also exercises the demo and portable tests
on Windows, macOS and Linux. These checks cannot establish real-world reliability. The full service
and signed installer have separate [release criteria](release-checklist.md).
