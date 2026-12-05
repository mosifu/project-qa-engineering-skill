# Changelog

## 1.1.0 — Native WeChat Mini Program + CloudBase extension

- 保留原有通用 QA 生命周期、Audit Mode / Fix & Verify Mode 和缺陷/证据规范。
- 新增原生微信小程序测试分层、生命周期、页面路由、分包、缓存、设备兼容性和隐私测试策略。
- 新增微信云开发云函数、数据库权限、身份上下文、云存储、幂等和数据一致性专项。
- 新增自动化与真机职责边界、开发者工具 E2E、CI 和设备矩阵建议。
- 新增云环境 allowlist、生产环境 fail-closed、测试数据隔离与清理门禁。
- 新增小程序兼容性、发布检查和 CloudBase 测试数据模板。

## 1.2.0 — Autonomous phased execution

- 新增强制自主分阶段推进协议，Skill 加载并识别测试意图后自动编排全流程。
- 定义通用十阶段工作流，以及原生微信小程序 + CloudBase 的 A–E 执行阶段。
- 阶段入口条件满足时自动继续，不再要求用户逐轮提示“继续”。
- 增加生产/云环境、破坏性数据、真实支付/消息、代码修改和发布等强制授权门禁。
- 增加阶段产物、进度状态、Resume State 与中断恢复要求。
- 明确模拟器自动化、云端集成和 iOS/Android 真机测试的证据边界。
