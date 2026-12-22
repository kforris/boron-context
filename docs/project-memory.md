# Project memory across agents

[中文说明](#中文说明) · [API reference](reference.md) · [Validation status](validation-status.md)

**Design note.** This document records the original transfer proposal. See the
[offline memory CLI](memory-cli.md) for the implementation and current limits.
本页保留初始提案，实际用法和限制请参阅[命令行指南](memory-cli.md)。

## What you control today

The local service stores project records in PostgreSQL. A task can request a bounded selection
of evidence, inspect its provenance and report which records it used. A decision can outlive the
client that recorded it. The receiving agent still needs access to the service and the right
project. It may also need the repository or other original sources to verify current state.

| Question                       | What the current source tree provides                                                                                                                       |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Can a new client read context? | The included Codex plugin uses lifecycle hooks. An adapter can query the [local API or MCP tools](reference.md).                                            |
| Can I check a claim?           | The Inspector exposes sources and review requests. Historical observations retain their dates.                                                              |
| Can I move the data?           | The [operating manual](operating-manual.md) covers database backup and restore to an empty target. Source files and client settings need separate handling. |
| Does everything stay local?    | The core can retrieve evidence locally. A connected agent may forward the supplied context to its provider.                                                 |

## Try a handoff

Use the [disposable fixture](../examples/first-use-project/PROJECT-CONTEXT.md) and follow the
[trial procedure](volunteer-trial-kit.md#3-observe-the-first-capsule). Open a second task with no
chat transcript. Ask for the next project step and inspect the selected evidence and the output.
If you try a different client, record the client and model used on each side.

The second task should produce a CSV comparison note, preserve JSON as the first export format
and leave generated exports out of version control. A returned Capsule proves retrieval. To check
continuity, compare the actual result with the source and check for unrelated project data.
Treat a missing source or an unknown operation result as a reason to verify before proceeding.

## Proposed next step

Give the owner a way to move one project between installations. Start with a human-readable
preview of what will leave the machine. Include selected decisions, evidence references,
timestamps, unresolved questions and the last verified result. Make missing evidence visible.

The receiving client should let the owner map the destination project, review conflicts and
reject individual records before importing. Importing the same file twice should create no
duplicates. Leave credentials, conversation transcripts, active sessions and execution permissions
behind. Require fresh confirmation for any external action.

The first acceptance test should use two distinct clients and a clean installation. Disconnect the
original service, import the selected project and verify that the new agent completes the fixture.
Repeat with a conflicting decision, an unavailable source and a second unrelated project.
An installable OpenCode adapter is a candidate for the second client.

## 中文说明

**当前源码**把项目记录保存在本地 PostgreSQL。Codex 有配套插件，其他客户端可以通过
[本地接口](reference.md)取得带来源的资料。接收方需要正确识别项目，并能访问 Boron 服务。
要复核实时状态，可能还需要原仓库或其他来源。可以[备份和恢复数据库](operating-manual.zh-CN.md)，
源文件和客户端配置仍需另行处理。送给云端 Agent 的资料受对应服务商的数据处理规则约束。

**现在可以验证的事**是换一个会话后，项目决定能否延续。使用[示例项目](../examples/first-use-project/PROJECT-CONTEXT.md)，
按[试用步骤](volunteer-trial-kit.md#3-observe-the-first-capsule)开始。第二次任务不要附上原聊天记录。
检查最终交付物是否只比较 CSV 方案、保留先支持 JSON 的决策，并且没有提交生成文件。
还要核对来源和项目归属。只看到检索结果，仍无法判断任务是否正确完成。

**下一步提案**是允许用户只带走一个项目。导出前先展示选中的决策、来源、时间、未决问题和
最后一次核实的结果。接收方先确认目标项目，检查冲突，逐条决定是否导入。重复导入不应产生
重复记录。不得打包密钥、原始聊天、活跃会话或执行授权。需要外发时重新确认。

首个验收场景建议使用两个不同的客户端。在干净环境中断开原服务，导入选中的项目，再核对新
客户端的实际交付。还要测试决策冲突、来源失效和无关项目混入。OpenCode 是第二个客户端的候选。
