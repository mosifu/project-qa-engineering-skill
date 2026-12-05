# 通用 Agent 自进化生命周期

## 目标与范围

本机制是跨项目、跨任务的通用持续改进协议。它不依赖某个特定技术栈，也不把模型参数训练称为 Skill 学习。它通过可持久化的项目记忆、共享通用记忆、改进提案、评估集和版本治理，让同一个 Skill 在同一项目内持续改进，并让不同项目复用已验证的通用知识。

## 触发时机（强制）

- **Activation**：每次 Skill 被激活且开始项目任务时，加载版本、Global Memory、Project Memory、历史报告和评估集。
- **Milestone**：每个重要阶段结束、发现高影响问题、发生返工/阻塞或用户改变范围时，增量记录经验。
- **Completion**：每个任务/阶段/项目交付前，生成 Evolution Report，更新可写记忆，提出或否决改进提案。
- **Resume**：中断后恢复时，先核对项目身份、Commit、工作区、环境和 Skill 版本，再读取上次 Resume State。

不得只在“整个项目全部结束”时才反思；长任务必须阶段性增量持久化。

## 生命周期

1. **Load**：读取 Active Skill 版本、Global Memory、当前项目记忆、适用 evals。
2. **Observe**：记录真实执行事实、证据、异常、人工干预、耗时/返工（若可测量）。
3. **Diagnose**：分类根因：需求/预期歧义、项目特性、Skill 流程缺陷、工具能力、环境/权限、测试资产缺陷、执行错误、外部依赖。
4. **Reflect**：比较预期流程与实际执行，识别有效模式、缺口、重复问题和可能的改进。
5. **Persist**：更新 Project Memory；筛选可泛化经验并在可写共享目录更新 Global Memory。
6. **Propose**：达到证据门槛时生成 Skill Improvement Proposal；否则建立观察项。
7. **Evaluate**：对 Candidate 运行能力、回归和安全评估。
8. **Promote**：只有用户/组织授权后，才把 Candidate 发布为 Active；保留版本和回滚点。
9. **Verify**：在后续项目/任务中验证改进是否有效，必要时撤销或修订经验。

## 每次运行的最小产物

- 项目内：`.qa-evolution/reports/<run-id>-EVOLUTION_REPORT.md`（每轮一份，阶段内容增量追加）、`.qa-evolution/experience-ledger.md`、`.qa-evolution/project-context.md`、`.qa-evolution/resume-state.md`。
- 共享：符合条件的通用经验写入已显式配置的 Global Memory；Candidate 和提案进入 Skill 仓库的 `proposals/` 或独立版本分支。
- 记忆位置、目录自忽略、写入前守卫与迁移步骤见 `references/agent-evolution/memory-locations.md`；不得写入 Skill 安装目录或公开仓库路径。
- 若环境不支持持久化，必须输出报告内容并标记 `PERSISTENCE_BLOCKED`，不得声称已保存。

## 不要把反思变成无依据的自我表扬

每个结论要有执行证据或标记为假设。区分：事实（Observed）、推断（Inferred）、建议（Proposed）。没有真实测试结果时不能声称测试通过；没有复现证据时不能声称已确认根因。
