# 执行模式、分批测试与中断恢复

## Audit Mode

默认模式，只进行：
- 调研；
- 静态审查；
- 测试计划；
- 测试设计；
- 安全范围内的构建和动态测试；
- 缺陷记录；
- 证据收集；
- 报告生成；
- QA 资产可写域维护（见下）。

不修改业务源代码，不执行破坏性操作。

### QA 资产可写域

Audit Mode 内可创建/维护：`test-artifacts/`（含 feature-map/、decision.tsv）、验证 harness、TEST_SELF_CHECK.md、QA_PROJECT_CONTEXT.md、测试用例文件。验证资产维护的三分 triage 中"改 map/改 harness"属本域；"产品 bug"只报告（verification-maintenance.md）。修改本 skill 自身规则须用户批准（lessons-hardening.md）。

## Fix & Verify Mode

只有用户明确授权才启用。修复前说明文件、原因、风险和影响；保存原始失败证据；最小化修改；执行原失败用例和关联回归；记录差异。执行细则见 fix-and-tdd.md；修复报告待用户裁决，不代提交/推送/合并业务仓库。

## 分阶段执行

建议：
- Phase 0：项目调研；
- Phase 1：范围与需求追踪；
- Phase 2：风险评估和测试计划；
- Phase 3：核心模块测试；
- Phase 4：关联模块和集成测试；
- Phase 5：端到端测试；
- Phase 6：非功能测试；
- Phase 7：回归与质量审计；
- Phase 8：报告和结论。

每阶段完成后更新报告、待测清单和证据索引。（与 SKILL §6 的 Phase 0–10 对应关系以 phase-playbook.md 为准。）

## 中断恢复（session-pickup）

恢复时先读取：
- `QA_PROJECT_CONTEXT.md`
- `TEST_SELF_CHECK.md`
- 当前待测清单
- 最近一次执行记录与 decision.tsv

先前记录是权威输入，**不从头重做**：重建状态 → diff 已完成/待办 → 定续点。但继承的结论必须在真实产物上复核——自报 pass 不算证明；抽查关键 PASS 的证据仍可读取、SHA 未变。

重新核对 Git Commit、工作区、构建产物、环境和依赖状态。若测试对象或环境变化，判断哪些旧结果失效、哪些需要重跑。不要盲目重复，也不要把旧版本测试结果当作当前版本结果。

## 安全暂停（pause-safely）

即将因运行限制/用户离开而停止时：
1. 停在原子边界（一个用例/一个资产/一个缺陷处理完），不留半条记录；
2. 有 git 时可用 wip commit 保持可恢复（业务仓库须授权；QA 资产仓库可直接做）；
3. 写续跑笔记（off-context，落 QA_PROJECT_CONTEXT.md）：意图 / 进度 / 已验证结论+证据指针 / 下一步 / gotchas；
4. 清理只杀自己启动的进程，证据幸存；残留不过夜。

## 多 Agent 协作

按 delegation-playbook.md 简报合同执行。只有在平台确实支持多 Agent 时才并行（否则串行降级并声明）。按互不重叠的模块划分任务，统一：
- 用例 ID；
- 缺陷 ID；
- 证据编号；
- 测试状态；
- 报告字段。

避免共享测试数据冲突和同时修改同一文件。主 QA Agent 必须审查各分支证据、去重、核对统计口径并负责最终结论。多 Agent 并行不代表测试天然完整；证据合同（SHA+测量方法）强制适用。