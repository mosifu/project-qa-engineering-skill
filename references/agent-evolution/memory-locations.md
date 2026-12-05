# 记忆位置解析、自忽略与防泄露守卫

本文件是记忆存储位置的唯一权威定义。其它文档提到记忆路径时，以本文件为准。

## 1. 设计目标

1. **记忆只在本地产生，不进入任何公开仓库。** 经验可能含项目内部信息，默认不得被提交或推送。
2. **不绑定任何 IDE / 平台专有路径。** 换 Agent、换编辑器、换操作系统都能找到同一份记忆。
3. **不写在 Skill 安装目录里。** Skill 安装目录视为只读，避免运行时写入造成 `git pull` 冲突或污染公开仓库。
4. **跨项目共享默认关闭。** 只有用户显式配置可写的仓库外目录时才启用，开源场景下默认不跨项目传播。

## 2. 三类记忆与默认位置

| 记忆类型 | 内容 | 默认位置 | 是否进版本库 |
|---|---|---|---|
| Project Memory | 单项目的上下文、经验台账、已知问题、改进待办、Resume State、报告 | `<项目根>/.qa-evolution/` | **否**（自忽略） |
| Global Memory | 脱敏的跨项目通用经验 | 无默认值，**默认关闭** | 否 |
| Skill 自身 | Skill 代码与文档、Candidate、Proposal | Skill 仓库 | 是（仅 Skill 内容） |

Skill 仓库内的 `memory/global/` 仅作为**初始结构示例**保留，不得作为运行期共享位置的默认值。

## 3. 项目记忆位置解析顺序

按顺序取第一个可用项，不得跳级猜测：

1. 环境变量 `QA_MEMORY_PROJECT_DIR`（用户显式指定，跨项目需自行区分 project_id）。
2. 当前项目根目录 `.qa-evolution/`（默认）。
3. 项目根不可写（只读挂载、沙箱、临时工作区）时，标记 `PERSISTENCE_BLOCKED`，把本轮报告内容输出给用户，不静默改写到别处。

禁止的候选位置：

- Skill 安装目录及其子目录；
- 任何公开仓库内的路径；
- `.workbuddy/`、`.claude/`、`.cursor/` 等单一厂商专有目录作为**唯一**位置。

## 4. Global Memory 位置解析顺序（显式启用才生效）

未配置时 Global Memory 状态为 `GLOBAL_MEMORY_DISABLED`，通用经验只留在本轮报告与项目记忆的候选区。

启用后的解析顺序：

1. 环境变量 `QA_MEMORY_GLOBAL_DIR`；
2. `AGENT_KNOWLEDGE_HOME/qa-evolution/global`（若该变量由用户或组织设置）；
3. 平台标准数据目录：
   - Linux / macOS：`$XDG_DATA_HOME/qa-evolution/global`，未设置时 `~/.local/share/qa-evolution/global`；
   - Windows：`%LOCALAPPDATA%\qa-evolution\global`。

`AGENT_KNOWLEDGE_HOME` 是本 Skill 约定，不是平台标准变量；使用时应说明这一点。

## 5. 项目记忆目录布局与自忽略

```text
.qa-evolution/
├── .gitignore              # 内容一行：*
├── README.md
├── project-context.md
├── experience-ledger.md
├── known-issues.md
├── improvement-backlog.md
├── resume-state.md
└── reports/
    └── <run-id>-EVOLUTION_REPORT.md
```

首次创建时，必须同时写入 `.qa-evolution/.gitignore`（内容仅 `*`）。目录内的 `.gitignore` 作用于该目录及其子目录，因此无论宿主项目根 `.gitignore` 如何配置、是否初始化 git，整个记忆目录都不会被 `git add` 收入。复制项目、打包分发时也应排除该目录。

参考模板：`templates/MEMORY_GITIGNORE.template`。

## 6. 写入前守卫（必须执行）

写入任何记忆文件前，在项目根依次检查：

1. `git ls-files .qa-evolution` —— **必须为空**；有输出说明历史上已被提交，停止写入并报告。
2. `git check-ignore -q --no-index .qa-evolution/probe.md` —— **必须返回 0**，表示目录内文件被自忽略规则命中。
3. 若项目不是 git 仓库：跳过上述两条，但仍需保证记忆目录不在 Skill 安装目录内。

切勿使用 `git check-ignore -q .qa-evolution` 判断目录本身：忽略规则写在目录**内部**的 `.gitignore`，git 不会把该目录本身报告为已忽略，该命令会返回非 0，造成误判。

任一项不通过时：不写入、不静默降级，在 Evolution Report 中记录 `MEMORY_GUARD_FAILED` 与具体原因。

## 7. 已提交记忆的迁移

若发现记忆目录已被跟踪（常见于早期版本或用户手工提交），按以下步骤处理，且**必须先征得用户同意**：

```bash
printf '*\n' > .qa-evolution/.gitignore   # 1. 先建立自忽略
git rm -r --cached .qa-evolution          # 2. 仅从索引移除，保留本地文件
git commit -m "chore: untrack agent memory"   # 3. 提交（需用户授权）
```

注意：

- `.qa-evolution/.gitignore` 自身也会被 `*` 命中，因此**不能也不需要** `git add` 它；它只存在于本地，新克隆项目首次创建记忆时需重新写入（见第 5 节）。
- 不要对该目录使用 `git add -f`，否则会绕开自忽略。
- 历史提交里仍留有记忆内容；若含敏感信息，需用户决定是否重写历史（`git filter-repo` 等）——本 Skill 不自行执行历史重写。

## 8. 记忆模式

| 模式 | 行为 | 适用 |
|---|---|---|
| `project`（默认） | 写 `.qa-evolution/`，Global 关闭 | 常规使用、开源分发 |
| `project+global` | 额外写已配置的 Global 目录 | 用户显式配置共享知识库 |
| `off` | 不落盘，只输出本轮报告内容 | 一次性测试、涉密项目、只读环境 |

用户要求 `off` 或明确不需要记忆时，按 `off` 执行，并在报告 `Persistence status` 中记录 `DISABLED_BY_USER`，不得声称已保存。

## 9. 隐私规则

- 记忆、报告一律不写密码、Token、私钥、Cookie、完整 openid、手机号、真实用户数据或可复用访问凭据；环境变量只记变量名与是否配置。
- `project_id` 优先用 remote 规范化标识（如 `github.com/owner/repo`）；无 remote 时使用项目目录名加哈希，**不得**写入本机绝对路径或用户名。
- 跨项目经验只保留抽象模式与脱敏来源标识（项目代号 / run-id），不带客户名、域名、内部编号。
- 用户要求删除某条经验时，停止在后续输出中使用，并按用户授权处理本地副本；不自动 push、不自动同步到远端。

## 10. 跨智能体可用性说明

记忆位置按「项目相对 → 环境变量 → 平台标准目录」三级解析，因此：

- 任意 Agent 只要在项目根启动，即可读到 `.qa-evolution/`，无需认识某个厂商目录；
- 需要跨项目共享时，由用户设置 `QA_MEMORY_GLOBAL_DIR` 一处配置，所有 Agent 共用；
- 不承诺不同机器、不同副本之间自动同步；同步由用户自建的私有仓库或同步工具完成，本 Skill 不执行 push。
