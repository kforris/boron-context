# Stateless tool continuity

The `toolLoop` namespace exported by Boron is a small, pure compatibility layer. It does not connect to a provider or execute a tool. Use a native provider protocol when available. Use this adapter only for text and serial function tools on a stateless Responses endpoint.

## Contract

1. Start with the authenticated project, current goal and permission policy from the host. Keep the project key and execution identity outside model control.
2. Build an allowlist from the tools supported by the adapter. Pass a Chat-style request and this list to `toolInput`. It returns Responses input items with `store: false` and `parallel_tool_calls: false`. It checks historical call/result pairs, discards provider reasoning and refuses opaque session IDs, unsupported message parts and unmatched results.
3. Count tokens with the target provider's tokenizer including the actual tools. Allow for output and a safety margin. Use `dropOldTurn` only on validated input. Preserve all system instructions. If the current turn cannot fit, stop and request a smaller scope.
4. Pass a completed nonstreaming reply, the actually offered names, all prior call IDs and the requested tool choice to `toolReply`. Only a structured function call may request execution. Text that resembles JSON remains text. Validate arguments against the native schema, apply filesystem boundaries and obtain any required approval in the host.
5. Append the real result once with the same call ID. Persist an operation record before an external effect. If delivery is uncertain, inspect receipts or pause. Never retry a send based only on model output.

## Resuming a task

Feed ordered execution records with stable IDs to `progress`. The host must set `hold` if a receipt is uncertain or state cannot be checked, including when part of the journal has been truncated. Invalidate old tests when source content has changed. A review phase is a cue to check coverage. It is not authorization to ship. For a second model, require a fresh receipt for the correct project, a different eligible model, and permission to share the minimum necessary context. Keep that pass read-only.

Use `toolSignal` only to break ties between eligible tool-capable models. It counts completed and failed transports, ignores small samples and stays within one point. It makes no claim about correctness. Keep delivery checks, project preferences, costs, context size and cooldowns separate.

Run `npx vitest run tests/tool-loop.test.ts` to exercise the contract with synthetic data. The tests require no API keys or network.
