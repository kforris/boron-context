<div align="center">

<img src="docs/assets/brand/boron-context-icon.png" alt="Boron Context" width="124" />

# Boron Context

**Keep your project memory when you change AI tools.**

[English](README.md) · [简体中文](README.zh-CN.md)

[![CI](https://img.shields.io/github/actions/workflow/status/kforris/boron-context/ci.yml?branch=main&style=flat-square&label=CI)](https://github.com/kforris/boron-context/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/kforris/boron-context?style=flat-square)](https://github.com/kforris/boron-context/releases/latest)
[![License: MIT](https://img.shields.io/badge/license-MIT-111111.svg?style=flat-square)](LICENSE)
[![Status: pre-alpha](https://img.shields.io/badge/status-pre--alpha-b7ff4a.svg?style=flat-square)](#project-status)

</div>

Boron saves the project decisions, progress and tool results you select on your machine.
You choose which records to share when you switch tools.

If an export times out, the file may already exist. Boron can pass that uncertainty and the
next check to a new agent. The handoff gives the agent no permission to retry the export.

## Try a handoff

**[Portable beta](docs/portable-beta.md) · Run one command with Node.js 22.** Download the demo from [GitHub Releases](https://github.com/kforris/boron-context/releases/tag/v0.10.0-beta.1). No model key needed.

```sh
npx --yes https://github.com/kforris/boron-context/releases/download/v0.10.0-beta.1/boron-context-0.10.0-beta.1.tgz demo
```

To run the demo from source, use Node.js 22 and npm. Once you install the dependencies,
the demo runs offline without a model key, PostgreSQL or a background service.

```sh
git clone https://github.com/kforris/boron-context.git
cd boron-context
npm ci --ignore-scripts
npm run demo:memory
```

The demo saves a sample task, exports the selected record and removes the first temporary store.
A second store imports it. After review, an independent MCP client reads the handoff.

| What the client sees                             | What the next agent should do                          |
| ------------------------------------------------ | ------------------------------------------------------ |
| `JSON ships first`                               | Preserve the original decision.                        |
| `result: unknown`                                | Check the export log before acting.                    |
| `repeat: false` and `executionAuthorized: false` | Wait for evidence and fresh approval before any retry. |

This example uses synthetic data. The host agent must enforce these checks. Boron cannot stop an
independent shell command, and the public demo does not switch model providers.

**From the source checkout** · [Recover a paused task using its receipt](docs/receipt-recovery.md).
If the first agent finished an export but lost the response, the next agent can verify the outcome
and submit it for review without exporting twice. Build from main for these commands. The beta 1
download predates them.

**Next** · [Connect OpenCode](docs/memory-cli.md#opencode-and-other-agents) ·
[Install the full Codex service](#quick-start) · [Inspect the example](scripts/memory-demo.mjs)

If the next agent needed information you thought you had saved,
[share a redacted example](https://github.com/kforris/boron-context/issues/new?template=handoff.yml).

[Get started](#quick-start) · [How it works](#how-it-works) ·
[Codex integration](#automatic-with-codex) · [Spatial Inspector](#spatial-inspector) ·
[Documentation](#documentation) ·
[Security](SECURITY.md)

## Why Boron

The vision behind Boron Context is for agents to understand a project better over time.
A new session may have no access to the previous chat summary. In the
[example project note](examples/first-use-project/PROJECT-CONTEXT.md), the team chose JSON
for its first release. A week later, the next agent needs the reason for that choice and
a way to check what shipped.

Boron looks up the project in a database you control and returns a short **Context Capsule**
with sources. It leaves raw chat transcripts out and keeps private Codex state intact.
If two projects match, resolve the ambiguity before proceeding. Uncertain claims stay open
for review.

You can inspect sources, request corrections and [back up the database](docs/operating-manual.md).
Boron can retrieve evidence without calling a model. If you connect a cloud agent, the context
that agent receives may leave your machine. Review its data policy before sharing project material.

## Quick start

Current requirements: Apple Silicon macOS, Node.js 20.19 or newer, and PostgreSQL 15 or newer.

```bash
git clone https://github.com/kforris/boron-context.git
cd boron-context
npm install

createdb boron_context
export BORON_DATABASE_URL='postgresql://127.0.0.1/boron_context'
npm run db:migrate
npm run build
npm run service:install
```

Install the bundled Codex plugin.

```bash
codex plugin marketplace add .
codex plugin add boron-context@boron-context
```

Review the two Boron lifecycle commands once in a Codex surface that exposes hook review
(`/hooks` in the CLI), then start a new task. Confirm that the task contains
`Boron automatic project context`.

### Optional: add Boron to the macOS menu bar

Install the native read-only Context Meter.

```bash
python3 scripts/install_menubar.py
```

The installer builds the Swift app, places it at `~/Applications/Boron Meter.app`, registers a
per-user LaunchAgent, and starts it immediately. A Boron hexagon and health status appear in the
macOS menu bar. Click it to inspect the local daemon, context flow, source coverage, latest
read-only audit, and adapter state.

<p align="center">
  <a href="docs/assets/screenshots/v0.7.1/boron-menubar-finished-state.png">
    <img src="docs/assets/screenshots/v0.7.1/boron-menubar-finished-state.png" alt="Finished Boron Context Meter in the macOS menu bar" width="620" />
  </a>
</p>

<p align="center"><sub>Real example from a populated local installation; metrics vary with each machine's projects and usage.</sub></p>

See the [operating manual](docs/operating-manual.md) for upgrades, menu-bar troubleshooting,
verification, and recovery.

## How it works

```mermaid
flowchart LR
    S["Task starts"] --> I["Resolve exact project"]
    I --> R["Deterministic Retrieval Plan"]
    O["Ontology"] --> R
    C["Codebase"] --> R
    W["Wiki"] --> R
    R --> K["Bounded Context Capsule"]
    K --> A["Agent works"]
    A --> V["Verified milestones only"]
    V --> O
```

The local service first matches the project and its entities in the PostgreSQL Ontology.
A deterministic Retrieval Plan selects relevant sources. Boron ranks the results, removes
duplicates and fits the evidence into the space available in the capsule.

Retrieval makes **zero LLM calls**. The client agent interprets the results and writes back
only the decisions and outcomes it has verified.

### Three context sources

| Source       | Owns                                                                                        |
| ------------ | ------------------------------------------------------------------------------------------- |
| **Ontology** | Projects, entities, typed relationships, constraints, policies, activities, and provenance. |
| **Codebase** | Repositories, symbols, dependencies, routes, and code-derived evidence.                     |
| **Wiki**     | Decisions, runbooks, recurring problems, exceptions, and lessons learned.                   |

Each result carries a source label. Use `live` for a current connection, `snapshot` for
a saved copy and `ontology` for a record in the project graph.

## Automatic with Codex

After you review and trust the hooks, the plugin handles the start and end of each task.

- `SessionStart` syncs task ownership and loads a capsule for the current project.
- The agent can request more evidence through MCP and record verified decisions and outcomes.
- If the session ends without an explicit completion, `SessionEnd` marks it `partial`.
- The next task can resume from the last confirmed state.

Boron keeps task ownership in a separate retrieval index, outside the Ontology graph and
the Codex sidebar. The sync sends IDs, classification, authority, confidence and evidence
digests. It excludes task titles, prompts, previews, transcripts and working directories.

Other agent clients can use the same local MCP server or authenticated HTTP API. Continuity becomes
automatic only when that client actually integrates Boron.

## Spatial Inspector

Explore the review graph on a desktop or in Quest 3 passthrough. Start with a project
and drill down to a single call.

- **L0** groups the project by architecture.
- **L1** shows representative symbols in the selected group.
- **L2** fetches a limited set of direct callers and callees in a separate query.

The view contains names, sources, confirmation status and derived relationships. Source
files and repository text stay out of the projection. The optional LAN gateway runs as a
separate, paired, read-only HTTPS process. The privileged daemon still listens only on
loopback. See the
[Quest setup and trust procedure](docs/operating-manual.md#quest-3-lan-spatial-inspector-recommended).

## Trust and privacy

- The gateway binds to loopback by default and requires a generated bearer token.
- Raw conversations, credentials, complete documents, and repository dumps are not context records.
- Only deterministic authoritative evidence or explicit human approval becomes `confirmed`.
- Model-inferred or weakly matched relationships remain `candidate`.
- Equal-authority identity conflicts fail closed instead of choosing by row order.
- Unknown temporary directories do not create confirmed projects.
- Hook failures fail open, so Boron cannot prevent the coding agent from starting.
- Optional Quest LAN access uses a separate read-only process, single-use pairing, and mandatory
  CA SHA-256 fingerprint comparison. The daemon listener stays local.

Read the [security policy](SECURITY.md) and
[project identity repair contract](docs/project-identity-repair.md) before remote exposure or bulk
identity changes.

## Project status

Boron Context is **pre-alpha** and currently optimized for local development on Apple Silicon macOS.
The [latest GitHub release](https://github.com/kforris/boron-context/releases/latest) and the
[development version](package.json) can differ. See [validation status](docs/validation-status.md)
for the evidence behind the current release decision.

The source tree includes the following capabilities.

- trusted Codex lifecycle hooks and resumable, leased sessions;
- privacy-safe, idempotent task-to-project synchronization;
- collision-safe Codex and operator-approved independent project identities with auditable supersession;
- PostgreSQL Ontology, live Codebase Memory, and bounded live Markdown retrieval from OpenWiki plus
  confirmed registered project roots;
- candidate/confirmed relationship boundaries and human correction requests;
- Context Meter, structured context-quality health, adoption health, and source-truth audit surfaces;
- an authenticated local Inspector, paired read-only Quest 3 LAN WebXR projection, and optional
  native macOS menu-bar meter; and
- macOS and Linux CI.

Interfaces may change before `1.0`. Linux service packaging, a signed binary installer, setup UX, and
configurable inference/confirmation rules remain roadmap work.

## Documentation

| Goal                                          | Start here                                                                                                         |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Install, upgrade, or recover                  | [Operating manual](docs/operating-manual.md) · [简体中文](docs/operating-manual.zh-CN.md)                          |
| Understand the architecture                   | [System design](docs/architecture/system-design.md)                                                                |
| Inspect APIs, configuration, and plugin tools | [Reference](docs/reference.md)                                                                                     |
| Understand the context-engineering method     | [Methodology](docs/context-engineering-methodology.md) · [简体中文](docs/context-engineering-methodology.zh-CN.md) |
| Review task-to-project ownership              | [Codex task context](docs/codex-thread-project-reconciliation.md)                                                  |
| Repair project identity safely                | [Project identity repair](docs/project-identity-repair.md)                                                         |
| Run the held-out continuity evaluation        | [Evaluation contract](docs/continuity-evaluation.md)                                                               |
| Validate clean install and task continuation  | [First-use validation](docs/first-use-validation.md)                                                               |
| Prepare a bounded volunteer trial             | [Volunteer trial kit](docs/volunteer-trial-kit.md)                                                                 |
| Review release-candidate gates                | [Release checklist](docs/release-checklist.md)                                                                     |
| Follow validation progress                    | [Validation status](docs/validation-status.md)                                                                     |
| See what changed in v0.9.0                    | [Release notes](docs/releases/v0.9.0.md) · [Changelog](CHANGELOG.md)                                               |
| Follow the product direction                  | [Roadmap](docs/architecture/product-roadmap.md)                                                                    |
| Contribute                                    | [Contributing guide](CONTRIBUTING.md)                                                                              |

## Development

```bash
npm run check
npm run eval:continuity
npm run eval:production-shaped
npm run format:check
npm audit --omit=dev --audit-level=high
```

PostgreSQL integration and native menu-bar checks are documented in the
[operating manual](docs/operating-manual.md#10-verification-after-upgrade). Contributions are
welcome. Please keep source provenance, privacy boundaries, and candidate/confirmed semantics
explicit.

## License

[MIT](LICENSE)
