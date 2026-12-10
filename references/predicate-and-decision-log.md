# 谓词纪律与决策台账

来源：pstack hillclimb / autonomous-run / show-me-your-work（裁决见 pstack-provenance.md）。适用于长时自主审计、夜间运行与指标持续改进。

## 1. 退出谓词（先写后冻结）

- Phase 2 写下本轮审计的退出谓词：可检查的完成定义（如"P0/P1 用例全部有状态且证据可追溯；所有 FAIL 已分类；核心旅程双证据或 BLOCKED 披露"）。
- Phase 9 冻结对照：**绝不放松谓词宣布 PASS**。范围变化只能由用户决定，记录新谓词与理由，旧谓词结果保留。
- 谓词不满足 → INCOMPLETE/FAIL，不是"差不多就行"。

## 2. 长时自主审计循环

每迭代：
1. 做证据支持的最小变更（执行一批用例/维护一个资产/复现一个缺陷）；
2. 验证（prove-it-works）；
3. 前进则记录（decision log + 报告增量），否则丢弃该尝试；
4. "可能有用"的保险带改动一律回滚；
5. 平台期不是终点：换方法类别（换测试层级/换观测面/attack-the-premise），不放松谓词；
6. 只上报不可逆动作请求与真死路；其余按 §3 授权门禁暂停受影响项继续其他。

夜间/无人值守运行：定时触发能力按 capability-negotiation §2.8；不可用时 `Skipped: 定时唤醒`，给出手动重跑命令与续跑笔记位置，单会话内自主推进照常。中断前按 pause-safely 停在原子边界（project-modes-and-resume.md）。

## 3. hillclimb 模式（选用：单指标持续改进）

适用：把某个测试指标（通过率/覆盖/性能）持续爬向目标值。
1. 先接地工作负载：repro 测不出症状就先修 repro；
2. harness 证明对改动敏感后**冻结**；测量取 N 次中位数；
3. 停止谓词 = 目标值 + 最少迭代数（防侥幸早赢）；
4. 每次尝试一行 decision log；**一改一测一保留或全回滚**；回归门必须绿；
5. 平台期换类别，不许放松谓词；数字先过 performance-audit.md 七问。

## 4. decision.tsv（append-only 决策台账）

路径 `test-artifacts/decision.tsv`，模板见 `templates/DECISION_LOG.template.tsv`。列：ts / phase / decision / why / evidence / result。

- 每个非平凡决策一行：路由选择、降级、Skipped、谓词变更、缺陷归属、修复取舍、丢弃的尝试；
- **范围**：所有 playbook（含 adversarial-review / reproduction-standard / performance-audit 等独立叶）的每次非平凡运行都必须写台账；快速只读审查最少两行（路由 + 降级/Skipped）。唯一豁免：无任何裁量决策的纯问答，且须在报告中声明豁免理由；
- **append-only**：写错用新行 supersede（引用旧行 ts），不改不删历史行；
- run 结束对账：对照会话日志（能力允许时）或证据文件逐行审计真实性；虚构/漏记行补记并标注；
- 对账结果进 TEST_SELF_CHECK §19；无会话日志能力时降级为自查并声明。

## 5. 与其他纪律的关系

- 每单元"已知良好→单改动→检查→前进"= sequence-verifiable-units（principles.md §4）；
- 台账是 minimize-reader-load 的产物：报告引用 ts 指针，不重复叙述决策过程；
- 教训固化（lessons-hardening.md）从台账挖重复错误，不从记忆。