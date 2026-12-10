# 验证资产维护（feature map + harness）

来源：pstack create-verification-skill / maintain-verification-skill（裁决见 pstack-provenance.md）。验证资产属 QA 资产可写域，Audit Mode 内可维护；**产品代码永远只报告不修改**。

## 1. 五问审仓库（建立资产前，审仓库不问人）

1. **Surface**：用户实际接触面是什么（页面/CLI/API/小程序页面）？
2. **Run**：如何启动到可用状态？
3. **Drive**：如何可编程驱动？优先复用项目现有 harness/测试框架，不另造。
4. **Observe**：能取到什么证据（DOM/截图/日志/数据库只读查询/响应）？
5. **Isolate**：能否起并行实例（独立端口/账号/数据标记/worktree）？

答案写入 QA_PROJECT_CONTEXT.md；答不出的项就是能力缺口，按 capability-negotiation 处置。

## 2. harness 六节

验证 harness（脚本/命令集/自动化入口）按六节组织，模板见 `templates/VERIFICATION_HARNESS.template.md`：

1. **Launch**：启动到**可用**（就绪=能完成一次真实操作，不是进程存活）；
2. **Doctor**：只读健康检查（依赖、端口、数据、登录态），异常后先 doctor 再驱动；
3. **Drive**：真实选择器/真实命令驱动，不用内部捷径绕过用户路径；
4. **Evidence**：走真实用户路径取证、验副作用（数据库/文件/消息的最终状态），不信 dry-run 名义；
5. **Cleanup**：只杀自己启动的进程/数据；**证据必须幸存每次清理**；残留不过夜；
6. **Helpers**：可重跑的小工具（build-the-lever：工具作为文件留在 test-artifacts/）。

## 3. feature map

目录 `test-artifacts/feature-map/`：README 索引 + 每特性一文件，模板见 `templates/FEATURE_MAP.template.md`。每文件四个 H2：

- **Sub-features**：子特性清单；
- **How to get to it (user POV)**：用户视角到达路径（入口→导航→操作）；
- **Driving it with harness**：对应的 harness 驱动配方（精确命令/选择器）；
- **Gotchas**：前置条件、账号/数据要求、已知坑。

规则：
- 缺前置条件记 Gotchas，**绝不弱化 journey 使其通过**；
- 核心旅程无 map 对应节 → 该旅程复现/执行 BLOCKED，不发明路径；
- map 是 Phase 1 范围输入与复现前置（reproduction-standard.md）。

## 4. 生成后自证（没跑过=草稿）

新建/大改 harness 或 map 后必须端到端自跑一次：launch → doctor → 驱动一个特性 → 取证 → 清理 → 确认证据仍在。没跑过的资产标"草稿"，不得作为 PASS 依据。

## 5. 维护轮（source wave + 强制实测）

1. **source wave**：每特性派一个只读子代理并行读源码（delegation-playbook 简报合同），返回：摘要 / 入口（file:line）/ 疑似漂移（带引用）/ 一条实测配方。无并行能力时串行降级。
2. **合并与实测**：协调者合并配方后**必须实测每个特性**——source 看起来干净也要跑。
3. **三不变量**：异常后先 doctor 再驱动；证据幸存每次清理；残留不过夜。
4. **三分 triage**：
   - 文档漂移（map 与代码不符，产品行为正确）→ 改 map；
   - harness 缺口（驱动/观测能力不足）→ 改 harness，改后重测；
   - 产品 bug → **只报告不掩盖**，进缺陷清单（defect-and-regression.md）。
5. **边界**：只许改验证资产目录，禁改产品代码；结果三态 clean / changed / blocked，汇总进 TEST_SELF_CHECK §19。
6. 维护改动本身可被对抗审查（adversarial-review.md §7）。

## 6. 与微信专项的关系

小程序项目的 Surface/Drive 对应开发者工具自动化与真机（references/wechat-miniprogram/）；云环境 allowlist、管理员 SDK≠客户端证据等门禁（SKILL §7.1）优先于本文件一切便利做法。