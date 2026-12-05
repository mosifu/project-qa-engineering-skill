# 经验收集规范

## 采集内容

采集与质量和工作流改进有关、且对后续有价值的最小事实：
- 未覆盖的风险、需求歧义、测试设计遗漏；
- 失败/误报/漏报、复现条件、测试数据问题；
- 工具安装、版本、兼容性、执行能力和环境限制；
- 重复劳动、阶段等待、返工、断点恢复失败；
- 有效的测试模式、自动化策略、证据组织方式；
- 人工纠正、用户反馈及其对应的原始问题。

不要为了“收集更多”记录无关对话、敏感数据或大段原始日志。证据用相对路径、用例 ID、日志片段定位符或脱敏摘要引用。

## 每条经验记录字段

```yaml
id: EXP-YYYYMMDD-XXXX
project_id: stable-project-id
run_id: unique-run-id
skill_version: 1.3.0
commit: git-sha-or-unknown
category: skill_gap | workflow_gap | tool_gap | environment | project_specific | requirement_ambiguity | execution_error | successful_pattern
statement: concise-observation
observation: observed-facts
inference: reasoned-explanation-or-unknown
recommendation: proposed-action
scope: project | technology | cross-project
evidence: [relative-path-or-case-id]
confidence: low | medium | high
status: observed-once | reproduced | validated | rejected | expired
first_seen: YYYY-MM-DD
last_verified: YYYY-MM-DD
limitations: []
```

## 归因原则

一次测试失败不自动意味着 Skill 有缺陷。先检查需求、测试代码、测试数据、环境、依赖、权限、构建版本和执行步骤。只有当 Skill 的指令/流程确实导致遗漏、误判、重复劳动或不安全行为，才归类为 Skill Gap。

## 证据原则

- 事实与推断分开；
- 失败必须关联实际命令/用例/日志或可复现步骤；
- 成功模式要记录适用条件；
- 没有证据的主张标记为假设；
- 不把计划、建议、模拟结果写成已执行事实。
