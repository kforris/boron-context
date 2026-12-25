<div align="center">

<img src="docs/assets/brand/boron-context-icon.png" alt="Boron Context" width="124" />

# Boron Context

**换一个 AI，项目记忆依然在你手里。**

[English](README.md) · [简体中文](README.zh-CN.md)

[![CI](https://img.shields.io/github/actions/workflow/status/kforris/boron-context/ci.yml?branch=main&style=flat-square&label=CI)](https://github.com/kforris/boron-context/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/kforris/boron-context?style=flat-square)](https://github.com/kforris/boron-context/releases/latest)
[![License: MIT](https://img.shields.io/badge/license-MIT-111111.svg?style=flat-square)](LICENSE)
[![Status: pre-alpha](https://img.shields.io/badge/status-pre--alpha-b7ff4a.svg?style=flat-square)](#项目状态)

</div>

**上一个 Agent 导出文件时超时了。换一个 Agent，它会再导出一次吗？**

Boron 把你选定的项目决策、进度和工具结果保存在本机。换工具后，新 Agent 能查到上次做到哪一步、
哪些结果还没核实、接下来应该查什么。哪些记录可以带走由你决定，接手任务仍需遵守原来的操作权限。

## 试一次任务交接

**[便携版 Beta](docs/portable-beta.md)** · **[中文快照审阅指南](docs/portable-beta.zh-CN.md)** · 安装 Node.js 22 后运行下面一行。示例包来自 [GitHub Releases](https://github.com/kforris/boron-context/releases/tag/v0.10.0-beta.1)，无需模型密钥。

```sh
npx --yes https://github.com/kforris/boron-context/releases/download/v0.10.0-beta.1/boron-context-0.10.0-beta.1.tgz demo
```

也可以从源码运行。

准备 Node.js 22 和 npm。以下演示从源码目录运行，装好依赖后可以离线使用，无需模型密钥、
PostgreSQL 或后台服务。

```sh
git clone https://github.com/kforris/boron-context.git
cd boron-context
npm ci --ignore-scripts
npm run demo:memory
```

演示会把一条示例任务导出，移除原来的临时数据目录，再从第二个目录导入。审核通过后，
独立的 MCP 客户端读回这条任务。

| 客户端读到的内容                                | 接手的 Agent 应该怎么做              |
| ----------------------------------------------- | ------------------------------------ |
| `JSON ships first`                              | 保留先发布 JSON 的原决定。           |
| `result: unknown`                               | 先查导出日志，确认上次是否成功。     |
| `repeat: false` 和 `executionAuthorized: false` | 等待证据和新的授权，再决定是否重试。 |

这里使用模拟数据，宿主 Agent 负责执行这些检查。Boron 无法阻止独立的终端命令。
公开演示的范围是交接记忆，不包含自动切换模型供应商。

[接入 OpenCode](docs/memory-cli.md#opencode-and-other-agents) ·
[安装完整 Codex 服务](#快速开始) · [查看演示源码](scripts/memory-demo.mjs)

**换 Agent 时，你还得把什么重新说一遍？**
欢迎[提交一条脱敏后的交接反馈](https://github.com/kforris/boron-context/issues/new?template=handoff.yml)。
如果它帮你接上了一次中断的任务，也欢迎给项目点一个 Star。

[快速开始](#快速开始) · [工作原理](#工作原理) · [Codex 自动接入](#codex-自动接入) ·
[Spatial Inspector](#spatial-inspector) · [文档导航](#文档导航) · [安全说明](SECURITY.md)

## 为什么需要 Boron

我们希望编码 Agent 每次接手任务时，都能更了解项目。Boron 从你选择的项目决策、约束和已核实的结果
中选出带出处的项目摘要。它不会保存原始对话，也不会修改 Codex 私有状态。存疑的记录留待审核。
详见[项目记录示例](examples/first-use-project/PROJECT-CONTEXT.md)。

自动压缩能让一段很长的对话继续下去。新会话却未必能读到上次的摘要。借助 Boron，下一次任务
可以直接查到相关的项目依据，省去重新翻阅聊天记录的过程。

| 任务开始                                   | 工作期间                           | 下一次任务                           |
| ------------------------------------------ | ---------------------------------- | ------------------------------------ |
| 解析准确项目，只检索相关且有来源的上下文。 | 把未确定事实与已确认语义明确分开。 | 复用已验证结果，而不是重放整段对话。 |

你可以查看来源、请求纠正错误，或[备份数据库](docs/operating-manual.zh-CN.md)。Boron 检索资料
无需调用大模型。接入云端 Agent 时，交给它的上下文仍可能离开你的电脑，请先核对分享范围。

## 快速开始

当前要求：Apple Silicon macOS、Node.js 20.19 或更新版本，以及 PostgreSQL 15 或更新版本。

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

安装仓库内置的 Codex plugin：

```bash
codex plugin marketplace add .
codex plugin add boron-context@boron-context
```

在支持 hook 审查的 Codex 入口中检查一次 Boron 的两个生命周期命令（CLI 使用 `/hooks`），
然后新建任务。确认任务中出现 `Boron automatic project context`。

### 可选：加载到 macOS 菜单栏

安装只读的原生 Context Meter：

```bash
python3 scripts/install_menubar.py
```

安装脚本会构建 Swift 程序、安装到 `~/Applications/Boron Meter.app`、注册当前用户的
LaunchAgent，并立即启动。macOS 顶部菜单栏会出现 Boron 六边形图标和健康状态；点击图标即可
查看本地 daemon、Context Flow、来源覆盖、最近一次只读审计与 adapter 状态。

<p align="center">
  <a href="docs/assets/screenshots/v0.7.1/boron-menubar-finished-state.png">
    <img src="docs/assets/screenshots/v0.7.1/boron-menubar-finished-state.png" alt="Boron Context macOS 菜单栏 Meter 成品效果" width="620" />
  </a>
</p>

<p align="center"><sub>已有本地数据的真实运行示例；指标会随每台机器的项目与使用情况变化。</sub></p>

升级、菜单栏故障排查、验证与恢复流程见[运营手册](docs/operating-manual.zh-CN.md)。

## 工作原理

```mermaid
flowchart LR
    S["任务开始"] --> I["解析准确项目"]
    I --> R["确定性 Retrieval Plan"]
    O["Ontology"] --> R
    C["Codebase"] --> R
    W["Wiki"] --> R
    R --> K["有边界的 Context Capsule"]
    K --> A["Agent 执行任务"]
    A --> V["只写回已验证里程碑"]
    V --> O
```

每个请求都先在 PostgreSQL Ontology 中解析项目和实体，再由确定性的 Retrieval Plan 选择与
当前任务相关的代码或知识来源。Boron 对证据进行排序、去重，并打包为有边界的 Capsule。

Boron 当前自身发起的 LLM 调用数为 **0**。推理由客户端 Agent 完成；只有在真实结果验证后，
才写回选中的语义里程碑。

### 三类上下文来源

| 来源         | 负责内容                                                               |
| ------------ | ---------------------------------------------------------------------- |
| **Ontology** | 项目、实体、typed relationship、约束、policy、activity 与 provenance。 |
| **Codebase** | 仓库、symbol、dependency、route 与代码证据。                           |
| **Wiki**     | 决策、runbook、重复问题、例外与经验。                                  |

三类来源各自保留权威边界。证据会明确标记为 `live`、`snapshot` 或 `ontology`；已保存的快照
不会被描述成实时外部连接。

## Codex 自动接入

完成一次信任审查后，内置 plugin 会形成无感的连续上下文循环：

- `SessionStart` 同步不含内容的任务归属，并加载项目级 Capsule；
- 当前任务需要更多证据时，Agent 可以通过 MCP 扩展上下文；
- 已验证的决策和结果会作为语义 activity 写回；
- 如果没有显式完成，`SessionEnd` 会把未收口 session 关闭为 `partial`；
- 下一次任务从已确认的项目状态继续。

历史任务归属存放在 Boron 专用检索索引中，而不是 Ontology 图或 Codex 侧边栏。同步只发送 ID、
分类、authority、confidence 和证据摘要，不发送任务标题、prompt、preview、transcript 或工作
目录。

其他 Agent 可以通过同一个本地 MCP server 或带认证的 HTTP API 接入。只有客户端真正集成
Boron 后，连续上下文才会自动发生。

## Spatial Inspector

Boron 可以把审阅图投射到桌面 3D workbench 或 Quest 3 passthrough 中，同时不把 daemon 变成
远程服务。视图按层级逐步展开：

- **L0**：项目与架构 cluster；
- **L1**：所选 cluster 的代表性 symbol；
- **L2**：单独查询、带上限的一跳 caller/callee 图。

投影只包含名称、provenance/confirmation state 和 typed derived edge，不包含源文件或仓库正文。
可选 LAN gateway 是独立、配对式、只读的 HTTPS 进程；高权限 daemon 仍只监听 loopback。
设置步骤与信任边界见
[Quest 操作说明](docs/operating-manual.zh-CN.md#quest-3-lan-spatial-inspector)。

## 信任与隐私

- Gateway 默认只绑定 loopback，并要求使用自动生成的 bearer token。
- 原始对话、凭据、完整文档和仓库 dump 不属于上下文记录。
- 只有确定性权威证据或明确人工批准可以成为 `confirmed`。
- 模型推断或弱匹配关系保持 `candidate`。
- 同权威身份冲突会 fail-closed，不按数据库行顺序选择。
- 未登记的临时目录不会自动创建 confirmed 项目。
- Hook 失败时 fail-open，不会阻止 Coding Agent 启动。
- 可选 Quest LAN 接入使用独立只读进程、单次 pairing 和强制 CA SHA-256 指纹比对，不扩大
  daemon 的监听范围。

远程暴露服务或批量修改身份前，请阅读[安全策略](SECURITY.md)与
[项目身份修复契约](docs/project-identity-repair.md)。

## 项目状态

Boron Context 当前为 **pre-alpha**，主要面向 Apple Silicon macOS 上的本地开发。
[GitHub 最新发行版](https://github.com/kforris/boron-context/releases/latest)与
[开发版本](package.json)可能不同，发布依据见[验证记录](docs/validation-status.md)。

当前源码已包含以下能力。

- 受信任的 Codex 生命周期 hook，以及可续接、带 lease 的 session；
- 隐私安全、幂等的 task-to-project 同步；
- 防碰撞的 Codex 与人工批准独立项目身份，以及可审计 supersession；
- PostgreSQL Ontology、实时 Codebase Memory，以及对 OpenWiki 和已确认项目根目录的有界实时
  Markdown 检索；
- candidate/confirmed 关系边界和人工 correction 请求；
- Context Meter、结构化上下文质量、接入健康度与来源真实性审计；
- 带认证的本地 Inspector、配对式只读 Quest 3 局域网 WebXR 投影和可选的 macOS 原生菜单栏 Meter；
- macOS 与 Linux CI。

`1.0` 前接口可能变化。Linux service 打包、签名二进制安装器、setup UX 与可配置推断/确认规则仍在
roadmap 中。

## 文档导航

| 目标                              | 从这里开始                                                                                                   |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| 审阅本地记忆快照（Portable Beta） | [中文快速指南](docs/portable-beta.zh-CN.md) · [English](docs/portable-beta.md)                               |
| 安装、升级或恢复                  | [运营手册](docs/operating-manual.zh-CN.md) · [English](docs/operating-manual.md)                             |
| 理解系统架构                      | [System design](docs/architecture/system-design.md)                                                          |
| 查询 API、配置与 plugin tools     | [Reference](docs/reference.md)                                                                               |
| 理解上下文工程方法                | [方法论](docs/context-engineering-methodology.zh-CN.md) · [English](docs/context-engineering-methodology.md) |
| 审阅 task-to-project 归属         | [Codex task context](docs/codex-thread-project-reconciliation.md)                                            |
| 安全修复项目身份                  | [Project identity repair](docs/project-identity-repair.md)                                                   |
| 运行 held-out continuity 评测     | [Evaluation contract](docs/continuity-evaluation.md)                                                         |
| 审查 release-candidate 门禁       | [Release checklist](docs/release-checklist.md)                                                               |
| 查看 v0.9.0 变化                  | [Release notes](docs/releases/v0.9.0.md) · [Changelog](CHANGELOG.md)                                         |
| 查看产品方向                      | [Roadmap](docs/architecture/product-roadmap.md)                                                              |
| 参与贡献                          | [Contributing guide](CONTRIBUTING.md)                                                                        |

## 开发验证

```bash
npm run check
npm run eval:continuity
npm run eval:production-shaped
npm run format:check
npm audit --omit=dev --audit-level=high
```

PostgreSQL 集成测试和原生菜单栏验证见
[运营手册](docs/operating-manual.zh-CN.md#10-升级后的验证)。欢迎贡献；请始终明确来源、隐私
边界和 candidate/confirmed 语义。

## License

[MIT](LICENSE)
