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

Boron 把你选定的项目决策、进度和工具执行结果保存在本机。换工具时，你可以挑出要交给下一个 Agent 的记录。

导出文件时连接超时，文件可能已经写好了。Boron 可以把这次导出的结果记为「待核实」，提醒接手的 Agent 先查日志。拿到交接记录并不意味着有权重新执行。

## 试一次任务交接

**[便携版 Beta](docs/portable-beta.md) · 安装 Node.js 22 后运行下面一行。** 示例包来自 [GitHub Releases](https://github.com/kforris/boron-context/releases/tag/v0.10.0-beta.1)，无需模型密钥。

```sh
npx --yes https://github.com/kforris/boron-context/releases/download/v0.10.0-beta.1/boron-context-0.10.0-beta.1.tgz demo
```

从源码运行需要 Node.js 22 和 npm。装好依赖后，演示可以离线运行，无需模型密钥、PostgreSQL 或后台服务。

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

**从源码试用** · [核对回执，恢复暂停任务](docs/receipt-recovery.md)。例如导出已经成功，
但第一个 Agent 没收到响应。核对日志后，可以让接手的 Agent 直接复核成果，避免重复导出。
这组命令需要从 main 构建，已发布的 Beta 1 下载包尚未包含。

[接入 OpenCode](docs/memory-cli.md#opencode-and-other-agents) ·
[安装完整 Codex 服务](#快速开始) · [查看演示源码](scripts/memory-demo.mjs)

如果接手的 Agent 还要追问你已经保存过的信息，请[提交一条脱敏后的交接反馈](https://github.com/kforris/boron-context/issues/new?template=handoff.yml)。

[快速开始](#快速开始) · [工作原理](#工作原理) · [Codex 自动接入](#codex-自动接入) ·
[Spatial Inspector](#spatial-inspector) · [文档导航](#文档导航) · [安全说明](SECURITY.md)

## 为什么需要 Boron

我们希望 Agent 每次接手都能多了解一点项目。新会话未必能读到上次的对话摘要。[项目记录示例](examples/first-use-project/PROJECT-CONTEXT.md)中的团队决定先发布 JSON。一周后，接手的 Agent 得知道当初为什么这样选，还要查明到底发布了什么。

Boron 从你管理的数据库里查找项目，整理出一份带出处的摘要（**Context Capsule**）。它不保存原始对话，也不改动 Codex 的私有状态。遇到同名项目，先确认是哪一个再继续。拿不准的记录留待审核。

你可以查看来源、请求纠正错误，或[备份数据库](docs/operating-manual.zh-CN.md)。Boron 检索资料
无需调用大模型。接入云端 Agent 时，交给它的上下文仍可能离开你的电脑，请先核对分享范围。

## 快速开始

安装完整服务需要搭载 Apple Silicon 的 Mac、Node.js 20.19 或更新版本，以及 PostgreSQL 15 或更新版本。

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

接着安装仓库自带的 Codex 插件。

```bash
codex plugin marketplace add .
codex plugin add boron-context@boron-context
```

在支持 hook 审查的 Codex 入口中检查一次 Boron 的两个生命周期命令（CLI 使用 `/hooks`），
然后新建任务。确认任务中出现 `Boron automatic project context`。

### 可选：加载到 macOS 菜单栏

用以下命令安装只读的原生 Context Meter。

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

本地服务先在 PostgreSQL 的 Ontology 中匹配项目和相关实体，再按固定规则选择代码和知识来源。Boron 将检索结果排序、去重，按篇幅限制整理成摘要。

检索过程无需调用大模型。客户端 Agent 负责判断，只把核实过的决策和结果写回数据库。

### 三类上下文来源

| 来源         | 记录的内容                                         |
| ------------ | -------------------------------------------------- |
| **Ontology** | 项目、实体、关系及其类型、约束、规则、活动和出处。 |
| **Codebase** | 仓库、代码符号、依赖、路由和相关代码。             |
| **Wiki**     | 决策、操作手册、常见问题、例外和经验。             |

每条结果都标明来源。`live` 表示实时查询，`snapshot` 表示已保存的快照，`ontology` 表示项目图谱中的记录。

## Codex 自动接入

你审查并信任钩子后，插件会在任务开始和结束时自动运行。

- `SessionStart` 同步任务归属，加载当前项目的摘要。
- 工作中，Agent 可以通过 MCP 查找更多依据，记录已核实的决策和结果。
- 如果会话结束前没有明确标记任务完成，`SessionEnd` 会把会话标为 `partial`。
- 下次接手时，Agent 可以从最近一次确认的状态继续。

Boron 把历史任务归属保存在单独的检索索引中，不写入项目图谱或 Codex 侧边栏。同步内容仅限 ID、分类、权威级别、置信度和证据摘要，不含任务标题、提示词、预览、对话记录或工作目录。

其他客户端可接入本地 MCP 服务或需要身份验证的 HTTP API。要自动接续任务，客户端还需在任务开始和结束时调用 Boron。

## Spatial Inspector

你可以在桌面 3D 界面或 Quest 3 透视模式下查看项目关系图，逐层查到一次函数调用。

- **L0** 按项目和架构分组。
- **L1** 展示所选分组中有代表性的代码符号。
- **L2** 另行查询直接调用方和被调用方，限制返回数量。

视图只显示名称、来源、确认状态和推导出的关系，不含源文件或仓库正文。可选的局域网网关是独立的只读 HTTPS 进程，需要先配对。高权限守护进程仍只监听本机回环地址。详见[Quest 操作说明](docs/operating-manual.zh-CN.md#quest-3-lan-spatial-inspector)。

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

| 目标                          | 从这里开始                                                                                                   |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------ |
| 安装、升级或恢复              | [运营手册](docs/operating-manual.zh-CN.md) · [English](docs/operating-manual.md)                             |
| 理解系统架构                  | [System design](docs/architecture/system-design.md)                                                          |
| 查询 API、配置与 plugin tools | [Reference](docs/reference.md)                                                                               |
| 理解上下文工程方法            | [方法论](docs/context-engineering-methodology.zh-CN.md) · [English](docs/context-engineering-methodology.md) |
| 审阅 task-to-project 归属     | [Codex task context](docs/codex-thread-project-reconciliation.md)                                            |
| 安全修复项目身份              | [Project identity repair](docs/project-identity-repair.md)                                                   |
| 运行 held-out continuity 评测 | [Evaluation contract](docs/continuity-evaluation.md)                                                         |
| 审查 release-candidate 门禁   | [Release checklist](docs/release-checklist.md)                                                               |
| 查看 v0.9.0 变化              | [Release notes](docs/releases/v0.9.0.md) · [Changelog](CHANGELOG.md)                                         |
| 查看产品方向                  | [Roadmap](docs/architecture/product-roadmap.md)                                                              |
| 参与贡献                      | [Contributing guide](CONTRIBUTING.md)                                                                        |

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
