# Feature: <特性名>

> 每特性一文件，放 test-artifacts/feature-map/；README 索引登记。缺前置记 Gotchas，绝不弱化 journey。

## Sub-features
- <子特性 1>
- <子特性 2>

## How to get to it (user POV)
- 入口：<页面/命令/URL>
- 导航路径：<用户实际操作序列>
- 所需账号/角色/数据状态：

## Driving it with harness
- 驱动配方（精确命令/选择器，可照抄重跑）：
- 观测点（证据类型与取证命令）：
- 副作用核验（数据库/文件/消息最终状态的只读查询）：
- 对应 harness 节：VERIFICATION_HARNESS §Drive/<条目>

## Gotchas
- 前置条件：<必须先建立的状态>
- 已知坑：<时序/权限/环境限制>
- 无法驱动时的 BLOCKED 条件：