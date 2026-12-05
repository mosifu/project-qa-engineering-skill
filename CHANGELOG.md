# Changelog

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
- 新增 Evolution Report、项目记忆引导模板、记忆自忽略模板、改进提案模板。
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
