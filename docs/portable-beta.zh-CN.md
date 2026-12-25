# 本地记忆快照审阅快速指南（Portable Beta）

本指南基于 [Portable Beta 英文说明](portable-beta.md) 与离线合成演示，介绍如何从干净的源码检出出发，创建一个临时项目、保存一条带有 `unknown` 动作的已审阅任务、生成本地只读 HTML 快照，并理解回执与安全边界。全程无需真实项目、模型账号、PostgreSQL 或在线存储。

## 1. 准备环境与构建

请使用 Node.js 22。从干净的仓库检出目录运行：

```sh
npm ci --ignore-scripts
npm run build
```

也可以先运行内置离线演示查看端到端交接输出：

```sh
npm run demo:memory
```

## 2. 选择临时项目并保存已审阅任务

使用临时目录作为 `BORON_MEMORY_HOME` 和输出目录，避免影响本机真实记忆存储：

```sh
DEMO_DIR=$(mktemp -d)
export BORON_MEMORY_HOME="$DEMO_DIR/store"

cat << 'EOF' > "$DEMO_DIR/task.json"
{
  "kind": "task",
  "goal": "Compare CSV",
  "progress": "JSON ships first",
  "next": "Check the export log",
  "questions": ["What happened to the last export?"],
  "actions": [{ "id": "export1", "tool": "export", "result": "unknown" }]
}
EOF

node dist/cli.js memory --project demo-snap add --file "$DEMO_DIR/task.json" --id work
```

`add` 命令会返回当前存储的 `revision`（64 位十六进制哈希）以及包含 `"reviewed": true`、`"shared": false` 的条目。记下该 `revision` 后可执行显式审阅确认，并在生成快照前检查待审与已审状态：

```sh
node dist/cli.js memory --project demo-snap review --id work --revision "<REVISION>"
node dist/cli.js memory --project demo-snap inspect
node dist/cli.js memory --project demo-snap resume
```

在 `resume` 输出中可以看到以下预期字段：

- `"executionAuthorized": false`：历史快照本身不授予任何自动执行权限。
- `"sourceAvailability": "unverified"`：导入或离线记录的外部来源仍需宿主核验。
- `"checks": [{ "id": "export1", "repeat": false, "reason": "reconcile-before-proceeding" }]`：遇到 `unknown` 动作时禁止自动重放，必须先核对导出日志。

## 3. 使用 `memory view` 生成本地 HTML 快照

选择一个私密目录和**尚不存在**的新文件名运行 `memory view`：

```sh
node dist/cli.js memory --project demo-snap view --file "$DEMO_DIR/snapshot.html"
```

预期输出：

```json
{
  "path": ".../snapshot.html",
  "private": true,
  "executionAuthorized": false
}
```

用浏览器在本地打开生成的 `snapshot.html` 即可查看已审阅的任务内容。使用完毕后清理临时目录：

```sh
rm -rf "$DEMO_DIR"
```

## 4. 关键边界说明

- **为什么演示会清理自己的存储**：离线演示和临时练习只使用 `mkdtemp` 创建的一次性目录并在结束时删除，防止测试数据混入用户默认的 `BORON_MEMORY_HOME`，也避免把临时状态带入后续真实会话。
- **为什么 `unknown` 需要核查**：工具超时或确认回执丢失时，系统无法证明副作用是否已经发生。因此 `checks` 会给出 `repeat: false` 与 `reconcile-before-proceeding`，要求宿主先查证日志，再由操作者决定是否重新授权。
- **为什么快照必须保持私密**：`memory view` 会以纯文本形式把已审阅内容写入本地 HTML（无脚本、无外部资源请求，且不会覆盖已有文件），返回值明确标注 `"private": true`。不要将存储目录、快照 HTML 或导出的项目包提交到 Git 仓库或上传到公开存储。
