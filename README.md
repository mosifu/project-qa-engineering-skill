# Project QA Engineering Skill

一个用于**测试系统功能是否完善、是否存在缺陷**的可复用 Agent Skill。

通用项目 QA 流程 + 原生微信小程序 / 微信云开发专项测试 + 任意智能体能力协商。

> 当前版本 **v2.1.0** ｜ [变更记录](CHANGELOG.md) ｜ [pstack 借鉴来源映射](references/pstack-provenance.md)

它把「跑几条测试命令、看代码有没有明显问题」升级为一条完整的测试生命周期闭环：

```
项目理解 → 测试范围 → 风险评估 → 测试设计 → 环境准备
        → 测试执行 → 证据收集 → 缺陷分析 → 回归验证 → 质量门禁 → 报告交付 → 测试可视化
```

## 定位

单一职责：**按固定流程完成一次项目测试，回答"功能是否完整、有没有缺陷"**，并产出可追溯的证据与结论。

不做的事（刻意不做）：

- 不保存跨轮次的项目记忆，不维护经验库，不做跨项目知识共享；
- 不隐式自改自身规则：经验固化（把教训编码成可重跑检查）须用户批准并按版本提交；
- 未经授权不修改业务代码、不触碰生产环境；不代提交、代推送、代合并业务仓库。

每次运行都是独立的一轮测试：读取当前代码与文档 → 设计并执行测试 → 输出报告。历史结论以报告本身（`TEST_SELF_CHECK.md`）与版本库为载体，而不是由 Skill 隐式积累。

## v2.0 方法论来源

全量借鉴 [cursor/plugins](https://github.com/cursor/plugins) 仓库 `pstack/` 插件（poteto，MIT）的工程方法论：运行证明过滤、复现证据标准、谓词纪律、经验编码为检查等。逐项裁决（采纳/适配/选用/不适用+理由）见 [references/pstack-provenance.md](references/pstack-provenance.md)。只借鉴流程与标准，不绑定 Cursor/Claude Code 的任何专有功能。

## 核心能力

- **通用软件 QA**：需求追踪、风险驱动测试、测试设计与执行、缺陷、回归和质量报告。
- **微信小程序 / CloudBase**：云函数、数据库权限、身份上下文、自动化、模拟器与真机专项。
- **任意智能体适配**：9 维能力协商（并行/只读子代理、隔离工作区、todo、提问、多模型、会话日志、定时触发、真实表面驱动），每维有降级等价与显式跳过协议；未知平台按能力探测，不猜平台名。
- **对抗审查**：多对抗者攻破改动，**只保留能被运行证明的发现**；修复 verdict 由非作者独立验证者实跑得出。
- **复现证据标准**：判别性症状经真实表面 ×2、只读交叉核对、before/after 成对证据；验证既有修复须基线 ×2 + 补丁后消失 ×2。
- **验证资产**：feature map（用户视角特性清单）+ harness 六节；维护轮 source wave 后强制全特性实测；三分 triage（文档漂移/harness 缺口/产品 bug）。
- **谓词纪律与决策台账**：退出谓词先写后冻结、绝不放松谓词宣布 PASS；append-only decision.tsv 并对账。
- **自主分阶段推进**：满足入口条件自动进入下一阶段，不要求用户逐轮提示「继续」。
- **证据纪律**：未执行不得标 PASS；静态审查、测试设计、动态执行、通过结果严格区分。
- **测试可视化**：按天聚合 run JSON，把功能、操作步骤、结果与截图生成一个单文件自包含 HTML。

## 解决的问题

| 常见问题 | 本 Skill 的约束 |
|---|---|
| 未执行却声称「测试通过」 | 只有实际执行且符合预期才可标 PASS；未执行只能标 NOT RUN / BLOCKED |
| 用当前代码行为当作「正确行为」 | 预期来源优先是需求、验收标准、接口契约；从实现推断的预期必须标注「待确认」 |
| 通过率好看就下 PASS 结论 | 结论须结合关键功能覆盖、P0/P1 执行情况、严重缺陷、回归结果、证据完整性、冻结的退出谓词 |
| 一边测试一边改业务代码 | 默认 Audit Mode 只测不改；修改代码需用户显式授权并进入 Fix & Verify Mode |
| AI 审查满嘴跑火车 | 对抗审查只保留运行证明的发现，主代理重跑验证，跑不出的丢弃 |
| 「单测绿了」当成 bug 修好了 | after 证据必须是同一真实表面上症状消失 ×2；编译/单测/diff 合理都不算 |
| 平台功能缺失就卡死或静默跳过 | 能力协商：降级等价照常覆盖；无等价物显式 Skipped 留占位，绝不中断 |
| 长任务越跑标准越松 | 退出谓词冻结，绝不放松谓词宣布胜利；decision.tsv 对账 |

## 适用范围

- **通用软件项目**：需求追踪、风险驱动测试、测试执行、缺陷、回归和质量报告。
- **原生微信小程序**：WXML/WXSS/JS/TS、页面生命周期、路由、微信 API、设备兼容性。
- **微信云开发**：云函数、云数据库、云存储、身份上下文、权限规则和数据一致性。
- **自动化与真机结合**：逻辑单测、云端集成、开发者工具模拟器 E2E、iOS/Android 真机验证。

适用于：全面测试整个项目、制定测试计划与用例、检查功能与接口覆盖、生成 `TEST_SELF_CHECK.md`、分析失败与登记缺陷、执行回归、验证某次变更、对抗式审查改动、复现缺陷、性能审计、维护验证资产。
不适用于普通功能开发、代码生成、与测试无关的代码解释或一般问答。

## 两种执行模式

**Audit Mode（默认）** — 只做调研、静态审查、测试设计与执行、缺陷记录、报告生成，以及 QA 资产可写域（test-artifacts/、feature map、验证 harness、报告）内的维护。不修改业务代码、不删除用户数据、不触碰生产环境。

**Fix & Verify Mode（需授权）** — 用户明确授权修复后才进入。要求：先说明改动文件与风险 → 亲自复现 → 二分假设定位根因（运行时证据）→ 最小修改 → 补齐回归测试（便宜路径 TDD 失败先行）→ 同一表面验证 ×2 → 记录前后对比。修复报告待用户裁决。

**授权清单优先于任何借鉴原则**：不可逆操作必停；"不阻塞于人"只覆盖可逆 QA 资产操作。

## 自主分阶段推进

识别到测试意图后，Skill 自行编排并推进全流程，**不需要用户逐轮说「继续」**：

```
项目调研 → 范围与风险 → 测试设计 → 环境准备 → 单元/云端测试
        → 模拟器自动化 → 真机测试 → 缺陷与回归 → 质量评估 → 交付
```

- 每个阶段结束检查下一阶段 Entry Criteria，满足即自动继续，并更新阶段产物与进度。
- 仅部分用例受阻时标记 BLOCKED 后继续其他独立用例；工具/设备缺失记录能力缺口，不得用替代测试冒充原测试。
- **授权门禁不因自动推进而放宽**：生产云环境写入、环境 ID 不明、破坏性数据操作、真实支付/消息、代码修改、正式部署与发布，均暂停受影响操作，其余独立工作继续。
- 中断时由 `QA_PROJECT_CONTEXT.md` 与 `TEST_SELF_CHECK.md` 记录进度；恢复前先核对 Commit 与环境是否变化，继承结论须真实产物复核。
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
其他支持 `SKILL.md` 的 Agent/IDE 同理，装入其 skills/rules 目录并按平台方式激活。v2.0 的能力协商层会自动探测所在平台能力并选择原生实现或降级路径，无需按平台改装。

### 方式二：手动下载

下载仓库 ZIP，解压后将整个目录放入 skills 目录，确保 `SKILL.md` 位于该目录根部。

## 使用

安装后在对话中直接提出测试意图即可触发。Skill 默认自主推进到流程结束，只在授权门禁处暂停：

```
全面测试一下当前项目，生成测试报告
帮我为这个模块设计测试用例，按风险排优先级
验证刚才的修复，并跑一下相关回归
对抗审查这次改动，只报能运行证明的问题
复现这个 bug 并验证既有修复
```

生成某天的测试可视化：

```bash
node <skill>/scripts/render-test-visual-report.js --project . --date 2026-12-11
```

小程序项目建议这样开场（首次使用走 Audit Mode）：

> 使用 project-qa-engineering 对当前项目执行 Audit Mode。项目是原生微信小程序，后端使用微信云开发。请先识别项目结构、云环境、测试能力和风险，不要修改业务代码，不要连接或写入生产环境。制定自动化与真机结合的测试计划，并生成 QA_PROJECT_CONTEXT.md、TEST_SELF_CHECK.md 和专项模板。

## 产物

| 产物 | 作用 |
|---|---|
| `TEST_SELF_CHECK.md` | 本次测试主报告（通用章节 + 小程序/云开发专项 + §19 验证资产与决策对账） |
| `QA_PROJECT_CONTEXT.md` | 项目 QA 上下文：技术栈、环境、能力表、测试命令、范围与风险，支持中断恢复 |
| `test-artifacts/` | 用例、日志、证据、覆盖率产物、feature-map/、decision.tsv |
| `test-artifacts/visual-report/YYYY-MM-DD.html` | 当日测试可视化：功能、操作步骤、预期/实际结果与内嵌截图 |
| `MINIPROGRAM_COMPATIBILITY.md` / `CLOUDBASE_TEST_DATA.md` / `MINIPROGRAM_RELEASE_CHECKLIST.md` | 小程序专项台账（按需） |

三个根目录产物均为测试交付物，按项目约定决定是否入库；建议加入 `.gitignore` 的只有 `test-artifacts/`。

## 目录结构

```
.
├── SKILL.md                                  # 路由入口：角色、双模式、授权、能力协商、原则索引、playbook 路由
├── VERSION                                   # Skill 版本号
├── CHANGELOG.md
├── LICENSE
├── references/
│   ├── pstack-provenance.md                  # pstack 全量借鉴裁决表（采纳/适配/选用/不适用）
│   ├── capability-negotiation.md             # 9 维能力契约：探测/原生映射/降级等价/跳过协议
│   ├── principles.md                         # 16 条原则展开（按需读叶）
│   ├── phase-playbook.md                     # Phase 0–10 权威细则（含融合机制）
│   ├── autonomous-phase-orchestration.md     # 自主推进协议：阶段顺序、门禁、断点
│   ├── lifecycle-and-gates.md                # 生命周期、Entry/Exit Criteria、谓词门禁、结论判定
│   ├── test-design-playbook.md               # 测试设计检查清单
│   ├── execution-and-evidence.md             # 执行规范、状态定义、证据编号、证据合同
│   ├── test-visualization.md                 # 按天 HTML、run JSON、截图与验收规范
│   ├── defect-and-regression.md              # 因果追踪、九分类、建票七条件、回归策略
│   ├── project-modes-and-resume.md           # 双模式、QA 资产可写域、pickup/pause、多 Agent
│   ├── delegation-playbook.md                # 简报合同、swarm 分片、arena 竞赛、串行降级
│   ├── reproduction-standard.md              # 复现 ×2、verify-existing-fix、control-adapter
│   ├── fix-and-tdd.md                        # 授权修复六步、TDD red-green、修复门七条件
│   ├── adversarial-review.md                 # 对抗审查（运行证明过滤）、独立验证者
│   ├── verification-maintenance.md           # 五问、harness 六节、feature map、source wave、三分 triage
│   ├── predicate-and-decision-log.md         # 退出谓词冻结、自主审计循环、decision.tsv 对账
│   ├── performance-audit.md                  # benchmark 七问、perf 诊断、cheapest-first
│   ├── lessons-hardening.md                  # reflect/correct/no-prose（须用户批准，无记忆层）
│   ├── skill-eval.md                         # skill 自身改版盲测评估
│   ├── formal-verification.md                # 形式化验证（选用叶，默认不加载）
│   └── wechat-miniprogram/                   # 小程序与云开发专项（5 篇）
├── scripts/
│   └── render-test-visual-report.js          # 零依赖日报生成器
└── templates/
    ├── TEST_SELF_CHECK.template.md           # 测试报告模板（19 章）
    ├── QA_PROJECT_CONTEXT.template.md        # QA 上下文模板
    ├── TEST_CASES.template.md                # 测试用例集模板
    ├── FEATURE_MAP.template.md               # 特性地图（四节）
    ├── VERIFICATION_HARNESS.template.md      # 验证 harness（六节）
    ├── SUBAGENT_BRIEF.template.md            # 子代理简报合同
    ├── REPRO_EVIDENCE_PAIR.template.md       # before/after 复现证据对
    ├── ADVERSARIAL_REVIEW.template.md        # 对抗审查报告
    ├── DECISION_LOG.template.tsv             # 决策台账（append-only）
    ├── RULE_ENFORCER_MAP.template.md         # 规则↔强制物对照表
    ├── TEST_VISUAL_RUN.template.json         # 单轮 run JSON 模板
    ├── TEST_VISUAL_REPORT.template.html      # 自包含日报 HTML 模板
    └── wechat-miniprogram/                   # 兼容性矩阵、云开发测试数据、发布检查清单
```

## 设计原则

1. **以证据说话** —— 结论必须有可复现的执行证据支撑，不允许虚构日志、截图、覆盖率或根因。
2. **只保留运行证明的发现** —— 审查发现必须附可重跑命令与输出，跑不出的丢弃。
3. **区分证据层级** —— 静态审查、测试设计、动态执行、通过结果四者严格分开，不互相冒充。
4. **风险驱动** —— 认证授权、资金交易、数据增删改、状态迁移、并发幂等等高价值区域优先。
5. **最小权限** —— 破坏性操作、真实业务服务调用、生产环境测试均需显式授权；授权清单优先于任何借鉴原则。
6. **不掩盖未完成** —— 阻塞项、未执行用例、遗留风险、Skipped 与降级必须显式披露。
7. **谓词不放松** —— 退出谓词先写后冻结，绝不为了宣布完成而降低标准。
8. **教训编码进结构** —— 重复错误固化为可重跑检查而非文字；改自身须用户批准；不记忆、不跨项目共享。
9. **截图可核验** —— 每日 HTML 只呈现当前 run 的真实截图；缺失证据必须明示，不得用占位图或旧图补足。

## 许可证

[MIT](LICENSE)