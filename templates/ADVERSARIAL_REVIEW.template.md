# 对抗审查报告 — <范围/分支/PR>

## Intent（意图复述）
- 这次改动要达成：
- 依据（用户消息/commit/PR 描述）：

## 审查配置
- 范围（merge-base SHA → head SHA / 工作区）：
- 对抗者数量与来源（跨厂商 / 同模型多视角降级声明）：
- 隔离方式（worktree / 临时副本 / 串行降级）：

## Findings（仅运行证明存活者）

### F-01 <标题>
- 精确命令：
- 实际输出（原样粘贴）：
- 意图要求的输出：
- 如何破坏意图：
- 发现者：
- 主代理重跑确认：是 / 否（否=应移入 Dropped）
- 根因合并组（如适用）：

（无存活发现时写：**no verified findings**）

## Dropped（丢弃审计）

| 对抗者 | 丢弃数 | 原因分类（跑不出/输出不符/不破坏意图/未运行） |
|---|---|---|

## 独立验证者 verdict（修复/交付适用）
- 验证者（非作者）：
- 实跑路径与证据：
- verdict：PASS / PASS WITH NOTES / FAIL / inconclusive
- patch-id 覆盖确认（rebase 后）：

## 处置
- 本报告只报告不修改；修复建议路由 fix-and-tdd.md（需授权）
- 弱断言发现 → 缺陷清单（测试设计错误类）

## 决策台账
- decision.tsv：test-artifacts/decision.tsv（至少记录：路由选择、降级/Skipped、意图与范围裁定、过滤策略）
- 对账结论：