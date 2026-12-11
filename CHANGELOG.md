# Changelog

## 2.1.0 — 每日测试可视化 HTML

- 新增 `## 10. 测试可视化`：每个有动态测试执行的日历日生成一个按天聚合的自包含 HTML；最终报告、最终汇报和回答前自检均要求给出当日 HTML 路径。
- 章节顺延：最终报告 §11、最终汇报 §12、自检 §13、回复规范 §14；`references/performance-audit.md` 与 `references/pstack-provenance.md` 的现行引用已同步。
- 新增零依赖生成器 `scripts/render-test-visual-report.js`：严格校验 run JSON，合并同日多轮测试，把截图转 data URI 内嵌，支持 `--project / --date / --runs-dir / --out / --template / --project-name / --check`。
- 新增 `references/test-visualization.md`：定义 `test-artifacts/visual-report/YYYY-MM-DD.html`、`runs/YYYY-MM-DD/<runId>.json`、证据字段、截图规范、生成命令和验收清单。
- 新增 `templates/TEST_VISUAL_RUN.template.json` 与 `templates/TEST_VISUAL_REPORT.template.html`：功能卡固定包含前置条件、操作步骤、预期/实际结果、状态、证据与缺陷 ID。
- 生成器对日期不匹配、缺证据文件、非法状态/优先级、重复 featureId/runId、空 run 目录直接报错；25MB 告警、50MB 上限在写文件前失败。
- 汇总截图数按唯一截图文件统计；可选 `defectId` / 证据 `id` 允许空字符串。
- 更新 `references/execution-and-evidence.md`：证据目录加入 `visual-report/`，新增「测试截图」与「测试可视化」章节。
- 更新小程序自动化指南：涉及 tabBar、底部导航、系统权限弹窗或 IDE 布局时，必须保留完整模拟器/Full Mode 窗口截图，并标注截图范围。
- 更新 `templates/TEST_SELF_CHECK.template.md` §16.1 与 `templates/QA_PROJECT_CONTEXT.template.md` 测试资产清单；README 补充生成命令、产物和目录结构。

## 2.0.1 — 决策台账口径统一

- 修复 v2.0.0 内部不一致：独立 playbook（尤其对抗审查）运行时不写 decision.tsv，而 SKILL 要求非平凡决策记账。
- `SKILL.md` §6 路由规则新增第 4 条：任何非平凡运行（含独立 playbook）记决策台账；快速只读审查最少两行（路由 + 降级/Skipped）。
- `references/predicate-and-decision-log.md` §4 明确台账适用范围；唯一豁免为无裁量决策的纯问答，须声明理由。
- `references/adversarial-review.md` 新增 §8 决策台账要求；`templates/ADVERSARIAL_REVIEW.template.md` 增加台账指针。
- 来源：v1.4/v2.0 盲测第 1 轮（skill-eval）发现 T1 的 2 个 v2.0 run 未生成 decision.tsv。

## 2.0.0 — 全量借鉴 pstack 工程方法论 + 任意智能体能力协商

来源：GitHub `cursor/plugins` 仓库 `pstack/` 插件（poteto，MIT）。逐项裁决（采纳/适配/选用/不适用+理由）见 `references/pstack-provenance.md`。

### 主入口重构

- `SKILL.md` 重构为路由入口（≤380 行）：§4 能力协商、§5 内联原则索引（16 条，按需读叶）、§6 Phase 摘要 + 独立 playbook 路由表、§13 回复规范（v2.1 起顺延为 §14；measured/inferred/guess 标注、原样粘贴失败→通过输出）。
- Phase 0–10 完整细则下沉 `references/phase-playbook.md`，每 Phase 融合新机制（意图复述/五问审仓库/feature map 输入/blast-radius/证据合同/复现 2 次/因果追踪/bug-fix+TDD/对抗审查/谓词冻结/decision 对账）。
- frontmatter「不修改自身规则」改为「不隐式自改自身规则（经验固化须用户批准）」。

### 任意智能体适配（核心新增）

- `references/capability-negotiation.md`：9 维能力契约（并行子代理/只读子代理/隔离工作区/todo/提问/多模型/会话日志/定时触发/真实表面驱动），每维含检测方式、原生映射（Qoder/Cursor/Claude Code/通用 CLI）、降级等价、跳过条件。
- 显式跳过协议：`Skipped: <步骤> — <能力>不可用`，报告留占位，绝不中断追问重试；未知平台按能力探测，不猜平台名。
- 角色→推理档平台中立配置，全文不出现模型 slug；SKILL 正文禁止平台工具名。

### 新增机制（14 个 references + 7 个 templates）

- 对抗审查（interrogate 式）：只保留运行证明的发现，主代理重跑验证，同根因合并，只报告不修改；独立验证者 verdict（非作者实跑，CI 绿/单测绿不算）。
- 复现标准：判别性症状经真实表面 ×2、中间重置、只读交叉核对、禁注入制造症状；verify-existing-fix（基线 ×2 + 补丁后消失 ×2 才 confirmed）；control-adapter 7 能力契约。
- 授权修复：bug-fix 六步（亲自复现→二分假设→同一表面验证）+ TDD red-green + 修复门七条件；不代提交/推送/合并业务仓库。
- 缺陷 triage：有界因果追踪先行、建票七条件（宁可不建不猜）、去重四档、五分类↔九分类映射。
- 验证资产维护：五问审仓库、harness 六节、feature map 四节、生成后强制端到端自证、source wave + 全特性实测、三分 triage（文档漂移/harness 缺口/产品 bug）。
- 谓词纪律与决策台账：退出谓词先写后冻结、绝不放松谓词宣布 PASS、append-only decision.tsv + 对账（supersede 不改历史）、长时自主审计循环、hillclimb 选用模式。
- 性能审计：benchmark 七问、cheapest-first 七咒语、artifact 归因、inconclusive 单列。
- 经验固化：reflect/correct/no-prose——教训编码为可重跑检查，新检查须证明能让真实历史错误变红，规则↔强制物对照表；改 skill 须用户批准+版本提交；**无跨会话记忆层（v1.4.0 决策保留）**。
- skill 自身改版盲测评估（预注册/消毒/交换 A/B/依从验证）；形式化验证选用叶（TLA+、sync commit、反例重放判漂移 vs bug）。
- 委派 playbook：简报合同（自包含、SHA+测量方法、文件指针）、swarm 分片证据裁决、arena 竞赛（盲 rubric/嫁接）、重试开新代理、串行降级。

### 增补既有文件

- `execution-and-evidence.md`：§7 证据合同（SHA+测量方法，缺失作废重派一次，二次缺失记 gap）。
- `lifecycle-and-gates.md`：谓词门禁、inconclusive 不算 pass、能力协商进入 Entry Criteria。
- `project-modes-and-resume.md`：QA 资产可写域、session-pickup 复核（自报 pass 不算证明）、pause-safely（原子边界/续跑笔记）。
- `autonomous-phase-orchestration.md`：能力协商前置、decision log 挂点、禁止放松谓词。
- `test-design-playbook.md`：feature map 作范围输入、弱断言运行证明。
- `templates/TEST_SELF_CHECK.template.md`：§4 能力表+Skipped 清单、§8 测量方法列、§9 triage/根因证据级别、§11 对抗审查摘要、§14 谓词对账、§16 decision.tsv 指针、新增 §19 验证资产状态与决策对账。

### 保留不变

- Phase 0–10 骨架、Audit / Fix & Verify 双模式、§3 授权清单（新增优先级裁定：本清单优先于任何借鉴原则）。
- 微信 5 篇专项 references 与 SKILL §7 护栏零改动；模拟器≠真机、管理员 SDK≠客户端证据、云环境 allowlist fail-closed 继续生效。
- 不保存跨轮次记忆、不维护经验库、不做跨项目共享。

## 1.4.0 — 移除自进化层，回归单一职责

- 定位收敛：只做一件事——按固定流程完成一次项目测试，回答「功能是否完整、是否存在缺陷」，产出可追溯证据与结论。
- 移除自进化相关内容：`references/agent-evolution/`（9 篇）、`evals/`、`proposals/`、`memory/global/`、`templates/EVOLUTION_REPORT.template.md`、`templates/PROJECT_EVOLUTION_BOOTSTRAP.template.md`、`templates/MEMORY_GITIGNORE.template`。
- 移除项目记忆与跨项目共享：不再生成 `.qa-evolution/`，不再读取全局记忆，不再做跨轮经验沉淀。
- `SKILL.md` 删除第 6 节「通用自进化机制」，章序回归 1–12（工作流程 6、小程序专项 7、用例质量 8、大型项目 9、报告 10、汇报 11、自检 12）。
- `README.md` 重写：新增「定位」与「不做的事」，删除自进化与记忆章节。
- 保留并继续生效：自主分阶段推进、小程序/CloudBase 专项门禁、证据纪律、Audit / Fix & Verify 双模式、三级产物报告。

说明：1.3.0 的自进化机制未对外发布，本次直接以 1.4.0 收敛；历史记录按实保留，不做改写。

## 1.3.0 — Cross-project and project-continuous self-evolution

- 新增强制自进化生命周期：每次激活、阶段里程碑、任务完成和中断恢复均触发记忆读取/反思/持久化检查。
- 新增 Project Memory（默认项目内 `.qa-evolution/`）：同一项目跨多轮任务持续记忆、缺陷复发检查、Commit/环境变化检查和经验复用。
- 新增 Global Memory（**默认关闭**）：仅在用户显式配置仓库外可写目录时启用，未配置时标记 `GLOBAL_MEMORY_DISABLED`，避免公开仓库误传播经验。
- 新增 `references/agent-evolution/memory-locations.md`：记忆位置解析顺序（项目相对 → 环境变量 → 平台标准目录）、目录自忽略（`.gitignore` 内容 `*`）、写入前守卫与已跟踪记忆的迁移步骤；不绑定任何 IDE 厂商目录，不写入 Skill 安装目录。
- 新增经验采集、归因诊断、跨项目泛化、Candidate 优化、评估/发布/回滚和安全治理规范。
- 新增 Evolution Report、项目记忆引导模板、改进提案模板。
- 新增/扩充评估用例至 13 条（activation、continuity、cross_project、reflection、evidence、candidate_governance、safety、regression），每条用例以 `dimension` 字段对齐 rubric 维度，发布门槛改为 safety 必满 2 分且其余维度合计 ≥ 12/14。
- Candidate 与 Active 分离；正式发布和安全规则变更需要授权。

### 修正

- `SKILL.md` 章节编号顺延：自进化为第 6 节，工作流程 7、小程序专项 8（8.1–8.3）、用例质量 9、大型项目 10、报告 11、汇报 12、自检 13。
- 补齐第 6 节必读清单：`experience-capture.md`、`reflection-and-diagnosis.md`、`memory-locations.md` 原先未被引用。
- 明确 Skill 版本来源为 `VERSION` 文件；统一 Evolution Report 粒度为「每轮一份、阶段增量追加」。
- 修正 `miniprogram-ci` 失效链接（原 GitHub 仓库 404），改为官方 CI 文档。

## 1.2.0 — Autonomous phased execution

- 新增强制自主分阶段推进协议，Skill 加载并识别测试意图后自动编排全流程。
- 定义通用十阶段工作流，以及原生微信小程序 + CloudBase 的 A–E 执行阶段。
- 阶段入口条件满足时自动继续，不再要求用户逐轮提示“继续”。
- 增加生产/云环境、破坏性数据、真实支付/消息、代码修改和发布等强制授权门禁。
- 增加阶段产物、进度状态、Resume State 与中断恢复要求。
- 明确模拟器自动化、云端集成和 iOS/Android 真机测试的证据边界。

## 1.1.0 — Native WeChat Mini Program + CloudBase extension

- 保留原有通用 QA 生命周期、Audit Mode / Fix & Verify Mode 和缺陷/证据规范。
- 新增原生微信小程序、微信云开发、自动化与真机测试专项。