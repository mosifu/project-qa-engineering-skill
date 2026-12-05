# 项目内持续记忆与迭代

## 项目记忆位置

默认在被测项目根目录创建 `.qa-evolution/`（隐藏目录），并同时写入内容为 `*` 的 `.gitignore`，使记忆默认不进版本库：

```text
.qa-evolution/
├── .gitignore          # 内容一行：*
├── README.md
├── project-context.md
├── experience-ledger.md
├── known-issues.md
├── improvement-backlog.md
├── resume-state.md
└── reports/
```

位置解析顺序、守卫检查与迁移步骤见 `references/agent-evolution/memory-locations.md`。用户指定其他项目级持久化目录时使用用户指定位置（如环境变量 `QA_MEMORY_PROJECT_DIR`）。不得把项目记忆写入 Skill 安装目录、公开仓库路径或单一 IDE 厂商目录。

## 首次使用项目

1. 生成稳定 `project_id`：优先采用组织/用户提供的 ID；其次使用仓库 remote 的规范化标识（如 `github.com/owner/repo`）；没有 remote 时使用「项目目录名 + 短哈希」。**不得**把本机绝对路径或用户名写入 `project_id` 或任何记忆文件，并说明无 remote 时该 ID 仅在本机稳定。
2. 建立 `project-context.md`：技术栈、架构模块、测试环境标识（不含秘密）、测试命令、质量风险、约束和来源。
3. 建立空的经验台账、问题清单、改进待办和 Resume State。
4. 将当前 Git Commit、分支、工作区状态、Skill 版本和运行 ID 写入本轮报告。

## 后续使用同一项目

每次必须：
- 读取上一轮报告、项目上下文、经验台账、已知问题、改进待办和 Resume State；
- 检查 Commit、分支、依赖锁文件、配置与环境是否变化；变化时判断哪些历史结果失效；
- 复用仍适用的测试用例和数据策略，不盲目重复；
- 检查历史缺陷是否复发、修复是否回归、上轮 BLOCKED 项是否解除；
- 更新趋势：新增/关闭缺陷、重复失败、 flaky、覆盖缺口、返工点和质量门禁；
- 为每条经验维护状态：观察中、已复现、已验证、已过期、已否定。

## 项目专属边界

项目特有的业务规则、内部架构、环境拓扑、数据结构和专有流程留在 Project Memory。不得因一个项目的特定实现就改变 Global Memory 或通用 Skill。

项目记忆中禁止保存密码、Token、私钥、真实个人信息、原始生产数据或可用于访问系统的秘密。必要时只记录变量名/密钥引用名，不记录值。

## 项目内改进

项目级改进可以包括测试策略、测试数据工厂、项目专属测试脚本、测试命令和项目 QA 上下文。修改业务代码仍遵循 Audit Mode / Fix & Verify 授权。对项目配置或测试资产的修改也要检查是否在用户授权范围内，不能把“更新项目记忆”扩大解释为“任意修改仓库”。
