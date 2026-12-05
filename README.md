# Project QA Engineering Skill

一个用于**项目级系统化测试与质量审计**的可复用 Agent Skill。

通用项目 QA 流程 + 原生微信小程序 / 微信云开发专项测试 + 受控的项目内/跨项目自进化机制。

> 当前版本 **v1.3.0** ｜ [变更记录](CHANGELOG.md)

它把「跑几条测试命令、看代码有没有明显问题」升级为一条完整的测试生命周期闭环：

```
项目理解 → 测试范围 → 风险评估 → 测试设计 → 环境准备
        → 测试执行 → 证据收集 → 缺陷分析 → 回归验证 → 质量门禁 → 报告交付
```

## 核心能力

- **通用软件 QA**：需求追踪、风险驱动测试、测试设计与执行、缺陷、回归和质量报告。
- **微信小程序 / CloudBase**：云函数、数据库权限、身份上下文、自动化、模拟器与真机专项。
- **自主分阶段推进**：满足入口条件自动进入下一阶段，不要求用户逐轮提示「继续」。
- **项目内持续迭代**：同一项目再次使用时读取历史记忆、缺陷、报告与 Resume State，检查旧问题复发与环境变化。
- **跨项目通用知识共享（默认关闭）**：仅当用户显式配置仓库外可写目录时启用。
- **受控 Skill 进化**：生成改进提案与 Candidate，运行能力/回归/安全评估；正式升级 Active 需要授权。

## 解决的问题

| 常见问题 | 本 Skill 的约束 |
|---|---|
| 未执行却声称「测试通过」 | 只有实际执行且符合预期才可标 PASS；未执行只能标 NOT RUN / BLOCKED |
| 用当前代码行为当作「正确行为」 | 预期来源优先是需求、验收标准、接口契约；从实现推断的预期必须标注「待确认」 |
| 通过率好看就下 PASS 结论 | 结论须结合关键功能覆盖、P0/P1 执行情况、严重缺陷、回归结果、证据完整性 |
| 一边测试一边改业务代码 | 默认 Audit Mode 只测不改；修改代码需用户显式授权并进入 Fix & Verify Mode |

## 适用范围

- **通用软件项目**：需求追踪、风险驱动测试、测试执行、缺陷、回归和质量报告。
- **原生微信小程序**：WXML/WXSS/JS/TS、页面生命周期、路由、微信 API、设备兼容性。
- **微信云开发**：云函数、云数据库、云存储、身份上下文、权限规则和数据一致性。
- **自动化与真机结合**：逻辑单测、云端集成、开发者工具模拟器 E2E、iOS/Android 真机验证。

适用于：全面测试整个项目、制定测试计划与用例、检查功能与接口覆盖、生成 `TEST_SELF_CHECK.md`、分析失败与登记缺陷、执行回归、验证某次变更。
不适用于普通功能开发、代码生成、与测试无关的代码解释或一般问答。

## 两种执行模式

**Audit Mode（默认）** — 只做调研、静态审查、测试设计与执行、缺陷记录、报告生成。不修改业务代码、不删除用户数据、不触碰生产环境。

**Fix & Verify Mode（需授权）** — 用户明确授权修复后才进入。要求：先说明改动文件与风险 → 保留修复前失败证据 → 最小修改 → 补齐回归测试 → 重跑原失败用例与关联用例 → 记录前后对比。

## 自主分阶段推进

识别到测试意图后，Skill 自行编排并推进全流程，**不需要用户逐轮说「继续」**：

```
项目调研 → 范围与风险 → 测试设计 → 环境准备 → 单元/云端测试
        → 模拟器自动化 → 真机测试 → 缺陷与回归 → 质量评估 → 交付
```

- 每个阶段结束检查下一阶段 Entry Criteria，满足即自动继续，并更新阶段产物与进度。
- 仅部分用例受阻时标记 BLOCKED 后继续其他独立用例；工具/设备缺失记录能力缺口，不得用替代测试冒充原测试。
- **授权门禁不因自动推进而放宽**：生产云环境写入、环境 ID 不明、破坏性数据操作、真实支付/消息、代码修改、正式部署与发布，均暂停受影响操作，其余独立工作继续。
- 中断时保存 Resume State；恢复前先核对 Commit 与环境是否变化。
- 需要逐阶段确认时，用户明确要求「每阶段确认」即可切换。

## 微信小程序 / 云开发专项

识别为原生微信小程序后，自动路由到 `references/wechat-miniprogram/`，按六层测试模型组织工作：

| 层级 | 测试对象 | 推荐方式 |
|---|---|---|
| L0 静态检查 | WXML/WXSS/JS/TS、配置、依赖 | lint、类型检查、配置审查 |
| L1 纯逻辑单元 | 校验、格式化、状态转换、数据映射 | 现有 Jest/Vitest/Mocha |
| L2 云函数单元 | 云函数业务逻辑 | 抽离纯函数，Mock 外部 SDK 边界 |
| L3 云开发集成 | 云函数、数据库、存储、身份上下文 | 专用测试云环境 + 真实云资源 |
| L4 小程序 E2E | 页面、组件、路由、云调用 | `miniprogram-automator` + Jest/Mocha |
| L5 真机验证 | 微信客户端 + iOS/Android | 真机预览/调试 + 设备矩阵 |
| L6 发布后冒烟 | 体验版/正式版 | 人工检查 + 受控监控 |

执行顺序由阶段 A–E 固定编排：**A** 调研与测试设计 → **B** 单元 / 云函数 / 云开发集成 → **C** 开发者工具模拟器自动化 → **D** iOS/Android 真机 → **E** 缺陷、回归与结论。无可用真机时生成按优先级排序的执行清单并标记 BLOCKED，不静默跳过。

配套强制门禁：

- 动态测试前必须记录云环境 ID、AppID、构建配置与测试账号类别，并配置**允许测试的云环境 allowlist**；命中生产环境或无法确认时，停止一切写操作（fail-closed）。
- 不得把 `wx.cloud.init` 默认环境或开发者工具当前选中环境当作安全证明。
- 不得用管理员 SDK 的查询结果冒充客户端数据库权限规则通过的证据。
- 客户端提交的 openid、用户 ID、角色、价格、业务状态一律视为不可信输入。
- `miniprogram-automator` 只算模拟器 E2E，**不得称为真机测试**；`miniprogram-ci` 上传成功不代表功能通过。
- 真实支付、真实消息、生产数据写入、生产云函数部署与正式发布均需显式授权，默认禁止。

## 自进化与记忆（v1.3.0）

三类记忆，默认互不越界：

| 记忆 | 内容 | 默认位置 | 进版本库 |
|---|---|---|---|
| Project Memory | 单项目上下文、经验台账、已知问题、Resume State、报告 | `<项目根>/.qa-evolution/` | **否**（目录内自带 `.gitignore`，内容 `*`） |
| Global Memory | 脱敏的跨项目通用经验 | **默认关闭**，需显式配置仓库外目录 | 否 |
| Skill 自身 | Skill 文档、Candidate、Proposal | Skill 仓库 | 是 |

位置解析遵循「项目相对 → 环境变量 → 平台标准目录」，**不绑定任何 IDE 厂商路径**：

1. 项目记忆：`QA_MEMORY_PROJECT_DIR` → `<项目根>/.qa-evolution/` → 不可写则 `PERSISTENCE_BLOCKED`。
2. 全局记忆（仅显式启用）：`QA_MEMORY_GLOBAL_DIR` → `AGENT_KNOWLEDGE_HOME/qa-evolution/global` → `$XDG_DATA_HOME` / `%LOCALAPPDATA%` 下的 `qa-evolution/global`。

安全约束：

- 记忆**不写入 Skill 安装目录**，也不写入任何公开仓库路径；跨机器同步由用户自建私有仓库完成，本 Skill 不执行 push。
- 写入前守卫：`git check-ignore -q .qa-evolution` 通过且 `git ls-files .qa-evolution` 为空才写入；否则标记 `MEMORY_GUARD_FAILED` 并停止。
- 记忆、报告不写密钥、Token、完整 openid、手机号或真实用户数据；`project_id` 用 `github.com/owner/repo` 之类标识，不用本机绝对路径。
- 公共仓库场景 `memory/global/` 仅为结构示例，运行期不得写入。
- 支持 `off` 模式：只输出本轮报告，不落盘（`DISABLED_BY_USER`）。

## 安装

### 方式一：克隆到 skills 目录（推荐）

```bash
# 用户级：所有项目可用
git clone https://github.com/mosifu/project-qa-engineering-skill.git \
  ~/.workbuddy/skills/project-qa-engineering
```

```powershell
# Windows 用户级
git clone https://github.com/mosifu/project-qa-engineering-skill.git `
  "$env:USERPROFILE\.workbuddy\skills\project-qa-engineering"
```

项目级则克隆到 `<项目根>/.workbuddy/skills/project-qa-engineering`，便于随仓库分发给团队。
其他支持 `SKILL.md` 的 Agent/IDE 同理，装入其 skills/rules 目录并按平台方式激活。

### 方式二：手动下载

下载仓库 ZIP，解压后将整个目录放入 skills 目录，确保 `SKILL.md` 位于该目录根部。

## 使用

安装后在对话中直接提出测试意图即可触发。Skill 默认自主推进到流程结束，只在授权门禁处暂停：

```
全面测试一下当前项目，生成测试报告
帮我为这个模块设计测试用例，按风险排优先级
验证刚才的修复，并跑一下相关回归
```

小程序项目建议这样开场（首次使用走 Audit Mode）：

> 使用 project-qa-engineering 对当前项目执行 Audit Mode。项目是原生微信小程序，后端使用微信云开发。请先识别项目结构、云环境、测试能力和风险，不要修改业务代码，不要连接或写入生产环境。制定自动化与真机结合的测试计划，并生成 QA_PROJECT_CONTEXT.md、TEST_SELF_CHECK.md 和专项模板。

只要一次结果、不需要记忆时，明确说「本轮记忆模式 off」。

## 产物

| 产物 | 作用 |
|---|---|
| `TEST_SELF_CHECK.md` | 本次测试主报告（通用章节 + 小程序/云开发专项） |
| `QA_PROJECT_CONTEXT.md` | 项目 QA 上下文，支持中断后恢复 |
| `test-artifacts/` | 用例、日志、证据、覆盖率产物 |
| `.qa-evolution/reports/<run-id>-EVOLUTION_REPORT.md` | 本轮自进化报告（每轮一份，阶段增量追加） |
| `.qa-evolution/{project-context,experience-ledger,known-issues,improvement-backlog,resume-state}.md` | 项目记忆（默认不入库） |
| `MINIPROGRAM_COMPATIBILITY.md` / `CLOUDBASE_TEST_DATA.md` / `MINIPROGRAM_RELEASE_CHECKLIST.md` | 小程序专项台账（按需） |

## 目录结构

```
.
├── SKILL.md                                  # 主入口：角色、边界、13 节工作流与专项路由
├── VERSION                                   # Skill 版本号
├── CHANGELOG.md
├── references/
│   ├── agent-evolution/                       # 自进化：生命周期、记忆位置、连续性、跨项目、评估治理
│   │   ├── memory-locations.md               # 记忆位置解析、自忽略与防泄露守卫
│   │   ├── evolution-lifecycle.md
│   │   ├── project-continuity.md
│   │   ├── experience-capture.md
│   │   ├── reflection-and-diagnosis.md
│   │   ├── cross-project-learning.md
│   │   ├── skill-optimization.md
│   │   ├── evaluation-and-promotion.md
│   │   └── safety-and-governance.md
│   ├── autonomous-phase-orchestration.md     # 自主推进协议：阶段顺序、自动继续、门禁、Resume State
│   ├── lifecycle-and-gates.md                # 生命周期、Entry/Exit Criteria、结论判定
│   ├── test-design-playbook.md               # 按层次的测试设计检查清单
│   ├── execution-and-evidence.md             # 执行规范、状态定义、证据编号 EV-xxx
│   ├── defect-and-regression.md              # 失败分类、缺陷字段、严重程度、回归策略
│   ├── project-modes-and-resume.md           # 执行模式、分批、中断恢复、多 Agent 协作
│   └── wechat-miniprogram/                   # 小程序与云开发专项（5 篇）
├── templates/
│   ├── TEST_SELF_CHECK.template.md
│   ├── QA_PROJECT_CONTEXT.template.md
│   ├── TEST_CASES.template.md
│   ├── EVOLUTION_REPORT.template.md
│   ├── PROJECT_EVOLUTION_BOOTSTRAP.template.md
│   ├── MEMORY_GITIGNORE.template             # 记忆目录自忽略模板（内容 *）
│   └── wechat-miniprogram/                   # 兼容性矩阵、云开发测试数据、发布检查清单
├── evals/                                    # 13 条评估用例 + 评分 rubric
├── proposals/                                # 改进提案模板
└── memory/global/                            # Global Memory 结构示例（不在运行期写入）
```

## 设计原则

1. **以证据说话** —— 结论必须有可复现的执行证据支撑，不允许虚构日志、截图、覆盖率或根因。
2. **区分证据层级** —— 静态审查、测试设计、动态执行、通过结果四者严格分开，不互相冒充。
3. **风险驱动** —— 认证授权、资金交易、数据增删改、状态迁移、并发幂等等高价值区域优先。
4. **最小权限** —— 破坏性操作、真实业务服务调用、生产环境测试均需显式授权。
5. **不掩盖未完成** —— 阻塞项、未执行用例、遗留风险必须在报告中显式披露。
6. **记忆不离开本地** —— 经验默认只写项目内自忽略目录；跨项目共享默认关闭；绝不写入公开仓库或 Skill 安装目录。

## 许可证

[MIT](LICENSE)
